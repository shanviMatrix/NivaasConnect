import { useCallback, useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Download,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  CircleAlert,
  CheckCircle2
} from 'lucide-react'

import { apiDelete, apiPost, apiPut, fetchAll } from '../../api/resources'
import { useApiData } from '../../api/useApiData'
import { indexBy } from '../../utils/format'
import { LOOKUPS, formValues, pageData, payloadFrom } from './adminPageData'
import './AdminPages.css'

const STATUS_CLASSES = {
  success: ['paid', 'completed', 'active', 'occupied', 'resolved', 'closed', 'approved', 'exited'],
  warning: ['pending', 'unpaid', 'partially paid', 'planned', 'open', 'inside'],
  danger: ['overdue', 'inactive', 'cancelled', 'vacant', 'denied', 'rejected', 'failed', 'refunded'],
  progress: ['in progress', 'ongoing', 'assigned']
}

const statusClass = status => {
  const value = String(status).toLowerCase()
  return Object.keys(STATUS_CLASSES).find(key => STATUS_CLASSES[key].includes(value)) || ''
}

function FormField({ field, value, onChange, ctx }) {
  const common = {
    value,
    required: field.required,
    onChange: e => onChange(field.name, e.target.value)
  }

  if (field.type === 'select') {
    return (
      <select {...common}>
        <option value="">{field.required ? 'Select…' : 'None'}</option>
        {field.options(ctx).map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    )
  }

  if (field.type === 'boolean') {
    return (
      <select {...common}>
        <option value="true">{field.labels[0]}</option>
        <option value="false">{field.labels[1]}</option>
      </select>
    )
  }

  if (field.type === 'textarea') {
    return <textarea {...common} rows={4} placeholder={`Enter ${field.label.toLowerCase()}`} />
  }

  return (
    <input
      {...common}
      type={field.type || 'text'}
      min={field.min}
      step={field.step}
      maxLength={field.maxLength}
      placeholder={`Enter ${field.label.toLowerCase()}`}
    />
  )
}

function AdminPages({ activePage }) {
  const page = pageData[activePage]

  const load = useCallback(async () => {
    const lookupNames = page.lookups || []
    const [rows, ...lookupRows] = await Promise.all([
      fetchAll(page.path),
      ...lookupNames.map(name => fetchAll(LOOKUPS[name].path))
    ])

    const ctx = Object.fromEntries(
      Object.keys(LOOKUPS).map(name => [name, { list: [], byId: {} }])
    )
    lookupNames.forEach((name, index) => {
      ctx[name] = {
        list: lookupRows[index],
        byId: indexBy(lookupRows[index], LOOKUPS[name].idKey)
      }
    })

    return { rows, ctx, loadedAt: new Date() }
  }, [page])

  const { data, error: loadError, loading, reload } = useApiData(load)
  const rows = useMemo(() => data?.rows ?? [], [data])
  const ctx = data?.ctx

  const [search, setSearch] = useState('')
  const [form, setForm] = useState(null) // { mode: 'create' | 'edit', row, values }
  const [loginFor, setLoginFor] = useState(null) // { row, role, username, password, confirm }
  const [selectedRow, setSelectedRow] = useState(null)
  const [notice, setNotice] = useState(null) // { type, text }
  const [isSaving, setIsSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const Icon = page.icon
  const idOf = row => row[page.idKey]

  const cellText = useCallback(
    (column, row) => String(column.value(row, ctx) ?? '—'),
    [ctx]
  )

  const filteredRows = useMemo(() => {
    const query = search.toLowerCase().trim()
    if (!query || !ctx) return rows
    return rows.filter(row =>
      [
        ...page.columns.map(column => cellText(column, row)),
        page.status ? page.status.value(row, ctx) : ''
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
  }, [rows, search, page, ctx, cellText])

  // Runs an API call, shows its outcome, and reloads the table on success.
  const run = async (id, action, successText) => {
    setBusyId(id)
    setNotice(null)
    try {
      await action()
      setNotice({ type: 'success', text: successText })
      await reload()
      return true
    } catch (error) {
      setNotice({ type: 'error', text: error.message })
      return false
    } finally {
      setBusyId(null)
    }
  }

  const openCreate = () =>
    setForm({ mode: 'create', row: null, values: formValues(page, null, 'create') })

  const openEdit = row =>
    setForm({ mode: 'edit', row, values: formValues(page, row, 'edit') })

  const setFormValue = (name, value) =>
    setForm(previous => ({ ...previous, values: { ...previous.values, [name]: value } }))

  const handleSave = async e => {
    e.preventDefault()
    if (isSaving) return

    setIsSaving(true)
    const body = payloadFrom(page, form.values, form.mode)
    const saved = await run(
      'form',
      () =>
        form.mode === 'edit'
          ? apiPut(`${page.path}/${idOf(form.row)}`, body)
          : apiPost(page.path, body),
      form.mode === 'edit' ? `${page.entity} updated.` : `${page.entity} added.`
    )
    setIsSaving(false)
    if (saved) {
      setForm(null)
      setSearch('')
    }
  }

  const handleDelete = row => {
    const confirmed = window.confirm(
      `Are you sure you want to delete this ${page.entity.toLowerCase()}? This action cannot be undone.`
    )
    if (!confirmed) return

    setSelectedRow(null)
    run(idOf(row), () => apiDelete(`${page.path}/${idOf(row)}`), `${page.entity} deleted.`)
  }

  const handleStatusChange = (row, value) =>
    run(idOf(row), () => page.status.update(page, row, value), `Status changed to ${value}.`)

  const handleAction = (row, action) => {
    if (action.login) {
      setLoginFor({ row, role: action.login, username: '', password: '', confirm: '' })
      return
    }
    run(idOf(row), () => action.run(row), `${action.title} — done.`)
  }

  const handleCreateLogin = async e => {
    e.preventDefault()
    if (isSaving) return

    if (loginFor.password.length < 12) {
      setNotice({ type: 'error', text: 'Password must be at least 12 characters long.' })
      return
    }
    if (loginFor.password !== loginFor.confirm) {
      setNotice({ type: 'error', text: 'Passwords do not match.' })
      return
    }

    setIsSaving(true)
    const linkKey = loginFor.role === 'Resident' ? 'resident_id' : 'guard_id'
    const username = loginFor.username.trim()
    const created = await run(
      'login',
      () =>
        apiPost('/auth/accounts', {
          username,
          password: loginFor.password,
          role: loginFor.role,
          [linkKey]: idOf(loginFor.row)
        }),
      `Login created. They can now sign in as "${username}" using the ${
        loginFor.role === 'Resident' ? 'Resident' : 'Security Guard'
      } option.`
    )
    setIsSaving(false)
    if (created) setLoginFor(null)
  }

  const renderStatus = row => {
    const value = page.status.value(row, ctx)

    if (!page.status.update) {
      return <span className={`admin-section-status ${statusClass(value)}`}>{value}</span>
    }

    return (
      <select
        className={`admin-status-select ${statusClass(value)}`}
        value={value}
        disabled={busyId === idOf(row)}
        onChange={e => handleStatusChange(row, e.target.value)}
        aria-label={`Change status for ${page.entity.toLowerCase()} #${idOf(row)}`}
      >
        {page.status.options.map(status => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
    )
  }

  const columnCount = page.columns.length + (page.status ? 1 : 0) + 1
  const formFields = form ? page.fields.filter(f => !f.only || f.only === form.mode) : []

  return (
    <div className="admin-section-page">

      <div className="admin-section-header">
        <div>
          <span className="admin-section-eyebrow">
            NIVAASCONNECT / ADMINISTRATION
          </span>

          <div className="admin-section-title">
            <div className="admin-section-title-icon">
              <Icon size={25} />
            </div>

            <div>
              <h1>{activePage}</h1>
              <p>{page.subtitle}</p>
            </div>
          </div>
        </div>

        <button
          className="admin-section-export"
          onClick={() => window.print()}
        >
          <Download size={17} />
          Export / Print
        </button>
      </div>

      <div className="admin-section-stats">
        {(ctx ? page.stats(rows, ctx) : [['Loading…', '…', '']]).map((stat, index) => (
          <div className="admin-section-stat" key={index}>
            <span>{stat[0]}</span>
            <strong>{stat[1]}</strong>
            <small>{stat[2]}</small>
          </div>
        ))}
      </div>

      {(notice || loadError) && (
        <div
          className={`admin-section-alert ${notice?.type || 'error'}`}
          role={notice?.type === 'success' ? 'status' : 'alert'}
        >
          {notice?.type === 'success' ? <CheckCircle2 size={17} /> : <CircleAlert size={17} />}
          <span>{notice?.text || loadError}</span>
          {notice && (
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss">
              ×
            </button>
          )}
        </div>
      )}

      <div className="admin-section-table-card">

        {/* VIEW RECORD DETAILS MODAL */}
        {selectedRow && ctx && (
          <div
            className="admin-add-overlay"
            onClick={() => setSelectedRow(null)}
          >
            <div
              className="admin-add-modal admin-view-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-add-header">
                <div>
                  <span>NIVAASCONNECT / ADMINISTRATION</span>
                  <h2>{page.entity} Details</h2>
                  <p>Complete information for this record.</p>
                </div>

                <button
                  type="button"
                  className="admin-add-close"
                  onClick={() => setSelectedRow(null)}
                >
                  ×
                </button>
              </div>

              <div className="admin-view-details">
                {[...page.columns, ...(page.details || [])].map(column => (
                  <div className="admin-view-detail-item" key={column.label}>
                    <span>{column.label}</span>
                    <strong>{cellText(column, selectedRow)}</strong>
                  </div>
                ))}

                {page.status && (
                  <div className="admin-view-detail-item">
                    <span>Status</span>
                    <strong className={`admin-section-status ${statusClass(page.status.value(selectedRow, ctx))}`}>
                      {page.status.value(selectedRow, ctx)}
                    </strong>
                  </div>
                )}
              </div>

              <div className="admin-add-actions">
                <button type="button" onClick={() => setSelectedRow(null)}>
                  Close
                </button>

                {page.canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      const row = selectedRow
                      setSelectedRow(null)
                      openEdit(row)
                    }}
                  >
                    <Pencil size={17} />
                    Edit Record
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ADD / EDIT RECORD MODAL */}
        {form && ctx && (
          <div className="admin-add-overlay">
            <div className="admin-add-modal">

              <div className="admin-add-header">
                <div>
                  <span>NIVAASCONNECT / ADMINISTRATION</span>
                  <h2>
                    {form.mode === 'edit' ? `Edit ${page.entity}` : `Add New ${page.entity}`}
                  </h2>
                  <p>
                    {form.mode === 'edit'
                      ? 'Update the information below and save your changes.'
                      : 'Enter the details below to create a new record.'}
                  </p>
                </div>

                <button type="button" className="admin-add-close" onClick={() => setForm(null)}>
                  ×
                </button>
              </div>

              <form onSubmit={handleSave} className="admin-add-form">
                <div className="admin-add-fields">
                  {formFields.map(field => (
                    <label key={field.name} className={field.wide ? 'admin-add-wide' : ''}>
                      {field.label}{field.required ? ' *' : ''}
                      <FormField
                        field={field}
                        value={form.values[field.name] ?? ''}
                        onChange={setFormValue}
                        ctx={ctx}
                      />
                    </label>
                  ))}
                </div>

                {notice?.type === 'error' && (
                  <p className="admin-add-error" role="alert">{notice.text}</p>
                )}

                <div className="admin-add-actions">
                  <button type="button" onClick={() => setForm(null)}>
                    Cancel
                  </button>

                  <button type="submit" disabled={isSaving}>
                    {form.mode === 'edit' ? <Pencil size={17} /> : <Plus size={17} />}
                    {isSaving ? 'Saving…' : form.mode === 'edit' ? 'Update Record' : 'Save Record'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* CREATE LOGIN MODAL */}
        {loginFor && (
          <div className="admin-add-overlay">
            <div className="admin-add-modal">
              <div className="admin-add-header">
                <div>
                  <span>NIVAASCONNECT / ACCOUNT ACCESS</span>
                  <h2>Create Login</h2>
                  <p>
                    Sign-in details for{' '}
                    <strong>{loginFor.row.full_name}</strong>
                    {' '}({loginFor.role === 'Resident' ? 'Resident' : 'Security Guard'}).
                    Share the password with them privately.
                  </p>
                </div>

                <button type="button" className="admin-add-close" onClick={() => setLoginFor(null)}>
                  ×
                </button>
              </div>

              <form onSubmit={handleCreateLogin} className="admin-add-form">
                <div className="admin-add-fields">
                  <label className="admin-add-wide">
                    Username *
                    <input
                      type="text"
                      required
                      minLength={3}
                      maxLength={80}
                      autoComplete="off"
                      placeholder="e.g. guard.rajesh"
                      value={loginFor.username}
                      onChange={e => setLoginFor(prev => ({ ...prev, username: e.target.value }))}
                    />
                  </label>
                  <label>
                    Password * (min 12 characters)
                    <input
                      type="password"
                      required
                      minLength={12}
                      maxLength={128}
                      autoComplete="new-password"
                      value={loginFor.password}
                      onChange={e => setLoginFor(prev => ({ ...prev, password: e.target.value }))}
                    />
                  </label>
                  <label>
                    Confirm Password *
                    <input
                      type="password"
                      required
                      autoComplete="new-password"
                      value={loginFor.confirm}
                      onChange={e => setLoginFor(prev => ({ ...prev, confirm: e.target.value }))}
                    />
                  </label>
                </div>

                {notice?.type === 'error' && (
                  <p className="admin-add-error" role="alert">{notice.text}</p>
                )}

                <div className="admin-add-actions">
                  <button type="button" onClick={() => setLoginFor(null)}>
                    Cancel
                  </button>
                  <button type="submit" disabled={isSaving}>
                    {isSaving ? 'Creating…' : 'Create Login'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="admin-section-table-heading">
          <div>
            <h2>{activePage} Records</h2>
            <p>Live records from the society database.</p>
          </div>

          {page.canCreate && (
            <button className="admin-section-add" onClick={openCreate} disabled={!ctx}>
              <Plus size={17} />
              Add New
            </button>
          )}

          <div className="admin-section-search">
            <Search size={17} />

            <input
              type="text"
              placeholder={`Search ${activePage.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="admin-section-table-wrap">
          <table className="admin-section-table">

            <thead>
              <tr>
                {page.columns.map(column => (
                  <th key={column.label}>{column.label}</th>
                ))}
                {page.status && <th>Status</th>}
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={columnCount}>
                    <div className="admin-section-empty">Loading records…</div>
                  </td>
                </tr>
              ) : (
                filteredRows.map(row => (
                  <tr key={idOf(row)}>
                    {page.columns.map(column => (
                      <td key={column.label}>{cellText(column, row)}</td>
                    ))}

                    {page.status && <td>{renderStatus(row)}</td>}

                    <td className="admin-section-actions-cell">
                      {(page.actions || [])
                        .filter(action => !action.show || action.show(row))
                        .map(action => {
                          const ActionIcon = action.icon
                          return (
                            <button
                              key={action.title}
                              className="admin-section-action"
                              title={action.title}
                              aria-label={action.title}
                              disabled={busyId === idOf(row)}
                              onClick={() => handleAction(row, action)}
                            >
                              <ActionIcon size={17} />
                            </button>
                          )
                        })}

                      {page.canEdit && (
                        <button
                          className="admin-section-action"
                          title="Edit record"
                          aria-label="Edit record"
                          onClick={() => openEdit(row)}
                        >
                          <Pencil size={17} />
                        </button>
                      )}

                      {page.canDelete && (
                        <button
                          className="admin-section-action admin-section-delete"
                          title="Delete record"
                          aria-label="Delete record"
                          disabled={busyId === idOf(row)}
                          onClick={() => handleDelete(row)}
                        >
                          <Trash2 size={17} />
                        </button>
                      )}

                      <button
                        className="admin-section-action"
                        title="View record"
                        aria-label="View record"
                        onClick={() => setSelectedRow(row)}
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              )}

              {!loading && filteredRows.length === 0 && (
                <tr>
                  <td colSpan={columnCount}>
                    <div className="admin-section-empty">
                      {rows.length === 0 ? 'No records yet.' : 'No matching records found.'}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        <div className="admin-section-table-footer">
          Showing {filteredRows.length} of {rows.length} records
          {data?.loadedAt && ` · Updated ${data.loadedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`}
          <button type="button" className="admin-section-refresh" onClick={reload}>
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

      </div>

    </div>
  )
}

export default AdminPages
