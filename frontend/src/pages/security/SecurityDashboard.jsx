import { useCallback, useMemo, useState } from 'react'
import './SecurityDashboard.css'
import {
  ShieldCheck,
  LayoutDashboard,
  UserPlus,
  Users,
  History,
  Bell,
  Search,
  LogOut,
  UserCheck,
  ClipboardList,
  CheckCircle2,
  Clock3,
  Phone,
  X,
  Filter,
  RefreshCw,
  XCircle
} from 'lucide-react'
import { apiGet, apiPost, apiPut } from '../../api/resources'
import { useApiData } from '../../api/useApiData'
import {
  flatLabel,
  formatDate,
  formatTime,
  indexBy,
  initialOf
} from '../../utils/format'

const PAGE_SIZE = 100

const PURPOSES = ['Personal Visit', 'Delivery', 'Maintenance Work', 'Guest', 'Other']

const FILTERS = ['All', 'Pending', 'Inside', 'Exited', 'Denied']

// visitor_logs has an approval status and an exit time; the gate desk thinks
// in terms of where the visitor is now.
function visitStatus(visitor) {
  if (visitor.approval_status === 'Denied') return 'Denied'
  if (visitor.approval_status === 'Pending') return 'Pending'
  return visitor.exit_time ? 'Exited' : 'Inside'
}

const STATUS_CLASS = {
  Inside: 'security-status-inside',
  Exited: 'security-status-exited',
  Pending: 'security-status-pending',
  Denied: 'security-status-denied'
}

const loadDashboard = () => apiGet('/dashboards/security')
const loadDirectory = () => apiGet('/visitors/resident-directory')

function SecurityDashboard({ onLogout }) {
  const dashboard = useApiData(loadDashboard)
  const directory = useApiData(loadDirectory)

  // Newest first. Older pages are added on request.
  const loadFirstPage = useCallback(
    () => apiGet(`/visitors?limit=${PAGE_SIZE}&offset=0`),
    []
  )
  const firstPage = useApiData(loadFirstPage)
  const [olderVisitors, setOlderVisitors] = useState([])
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  const [residentId, setResidentId] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [purpose, setPurpose] = useState(PURPOSES[0])
  const [message, setMessage] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [busyVisitorId, setBusyVisitorId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [activeSection, setActiveSection] = useState('Dashboard')

  // Edits made on this page (new entries, approvals, exits) are applied
  // straight to the list so the guard sees them without a reload.
  const [updates, setUpdates] = useState({})
  const [added, setAdded] = useState([])

  const guard = dashboard.data?.guard
  const stats = dashboard.data?.statistics
  const residentsById = useMemo(
    () => indexBy(directory.data, 'resident_id'),
    [directory.data]
  )

  const visitors = useMemo(() => {
    // New entries shift the server's pages down, so an older page can repeat
    // rows already shown: keep the first copy of each visitor.
    const seen = new Set()
    return [...added, ...(firstPage.data || []), ...olderVisitors]
      .filter(v => !seen.has(v.visitor_id) && seen.add(v.visitor_id))
      .map(v => updates[v.visitor_id] || v)
  }, [firstPage.data, olderVisitors, added, updates])

  const pageHasMore = hasMore && (firstPage.data?.length ?? 0) >= PAGE_SIZE

  const filteredVisitors = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()

    return visitors.filter(visitor => {
      const resident = residentsById[visitor.resident_id]
      const haystack = [
        visitor.visitor_name,
        visitor.visitor_phone,
        visitor.purpose,
        resident?.full_name,
        resident ? flatLabel(resident) : ''
      ]
        .join(' ')
        .toLowerCase()

      const matchesFilter =
        activeFilter === 'All' || visitStatus(visitor) === activeFilter

      return haystack.includes(query) && matchesFilter
    })
  }, [visitors, residentsById, searchQuery, activeFilter])

  const showMessage = (type, text) => setMessage({ type, text })

  const handleEntry = async (e) => {
    e.preventDefault()
    if (isSaving) return

    if (!name.trim() || !phone.trim() || !residentId) {
      showMessage('error', 'Please fill in all required fields.')
      return
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      showMessage('error', 'Please enter a valid 10-digit Indian mobile number.')
      return
    }

    setIsSaving(true)
    try {
      const visitor = await apiPost('/visitors', {
        resident_id: Number(residentId),
        visitor_name: name.trim(),
        visitor_phone: phone.trim(),
        purpose
      })
      setAdded(previous => [visitor, ...previous])
      setName('')
      setPhone('')
      setResidentId('')
      setPurpose(PURPOSES[0])
      setSearchQuery('')
      setActiveFilter('All')
      showMessage(
        'success',
        'Visitor registered. Confirm with the resident, then approve or deny entry.'
      )
      dashboard.reload()
    } catch (error) {
      showMessage('error', error.message)
    } finally {
      setIsSaving(false)
    }
  }

  const runVisitorAction = async (visitorId, request, successText) => {
    if (busyVisitorId) return
    setBusyVisitorId(visitorId)
    try {
      const visitor = await request()
      setUpdates(previous => ({ ...previous, [visitor.visitor_id]: visitor }))
      showMessage('success', successText)
      dashboard.reload()
    } catch (error) {
      showMessage('error', error.message)
    } finally {
      setBusyVisitorId(null)
    }
  }

  const setApproval = (visitorId, approvalStatus) =>
    runVisitorAction(
      visitorId,
      () => apiPut(`/visitors/${visitorId}/approval`, { approval_status: approvalStatus }),
      approvalStatus === 'Approved' ? 'Entry approved.' : 'Entry denied.'
    )

  const handleExit = (visitorId) =>
    runVisitorAction(
      visitorId,
      () => apiPost(`/visitors/${visitorId}/checkout`),
      'Visitor exit recorded.'
    )

  const loadMore = async () => {
    setLoadingMore(true)
    try {
      // Entries added on this page sit above the rows already loaded.
      const offset =
        (firstPage.data?.length ?? 0) + olderVisitors.length + added.length
      const page = await apiGet(`/visitors?limit=${PAGE_SIZE}&offset=${offset}`)
      setOlderVisitors(previous => [...previous, ...page])
      if (page.length < PAGE_SIZE) setHasMore(false)
    } catch (error) {
      showMessage('error', error.message)
    } finally {
      setLoadingMore(false)
    }
  }

  const refreshAll = () => {
    setAdded([])
    setUpdates({})
    setOlderVisitors([])
    setHasMore(true)
    dashboard.reload()
    directory.reload()
    firstPage.reload()
  }

  const showSection = (section) => {
    setActiveSection(section)

    if (section === 'Visitor Entry') {
      document.getElementById('visitor-entry')?.scrollIntoView({
        behavior: 'smooth'
      })
    } else if (section === 'Visitors Inside') {
      setActiveFilter('Inside')
      document.getElementById('visitor-records')?.scrollIntoView({
        behavior: 'smooth'
      })
    } else if (section === 'Visitor History') {
      setActiveFilter('All')
      document.getElementById('visitor-records')?.scrollIntoView({
        behavior: 'smooth'
      })
    } else {
      setActiveFilter('All')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const showPending = () => {
    setActiveFilter('Pending')
    document.getElementById('visitor-records')?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  const guardName = guard?.full_name || 'Security Guard'
  const pendingCount = stats?.pending_approvals ?? 0
  const loadError = dashboard.error || firstPage.error || directory.error

  const statValue = (value) => (dashboard.loading ? '…' : value ?? 0)

  return (
    <div className="security-dashboard">

      <aside className="security-sidebar">
        <div className="security-brand">
          <div className="security-brand-icon">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h2>Nivaas<span>Connect</span></h2>
            <p>SECURITY MANAGEMENT</p>
          </div>
        </div>

        <span className="security-menu-label">GATE MANAGEMENT</span>

        <nav className="security-menu">
          {[
            { label: 'Dashboard', icon: LayoutDashboard },
            { label: 'Visitor Entry', icon: UserPlus },
            { label: 'Visitors Inside', icon: Users },
            { label: 'Visitor History', icon: History }
          ].map(item => {
            const Icon = item.icon

            return (
              <a
                href="#"
                key={item.label}
                className={activeSection === item.label ? 'active' : ''}
                onClick={e => {
                  e.preventDefault()
                  showSection(item.label)
                }}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </a>
            )
          })}
        </nav>

        <div className="security-sidebar-bottom">
          <div className="security-guard-profile">
            <div className="security-avatar">{initialOf(guardName)}</div>
            <div>
              <strong>{guardName}</strong>
              <span>{guard ? `${guard.shift_name} shift` : 'Gate Management'}</span>
            </div>
          </div>

          <button className="security-logout" onClick={onLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="security-main" id="security-overview">

        <header className="security-topbar">
          <div className="security-page-title">
            <p className="security-eyebrow">SECURITY CONTROL PANEL</p>
            <h1>Security Dashboard</h1>
            <p className="security-page-subtitle">
              Manage visitor entries and monitor gate activity.
            </p>
          </div>

          <div className="security-top-actions">
            <div className="security-search">
              <Search size={19} />
              <input
                type="search"
                placeholder="Search name, phone, flat..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                aria-label="Search visitor records"
              />
            </div>

            <button
              className="security-notification"
              type="button"
              onClick={showPending}
              aria-label={`${pendingCount} visitors waiting for approval`}
              title={`${pendingCount} waiting for approval`}
            >
              <Bell size={21} />
              {pendingCount > 0 && <span></span>}
            </button>

            <div className="security-top-avatar">{initialOf(guardName)}</div>
          </div>
        </header>

        <section className="security-welcome">
          <div className="security-welcome-content">
            <span className="security-welcome-label">
              <span className="security-welcome-dot"></span>
              GATE OPERATIONS
            </span>

            <h2>Welcome, {guard ? guard.full_name.split(' ')[0] : 'Security Team'}!</h2>
            <p>
              Monitor visitor movement and help maintain a safe,
              secure and connected community.
            </p>
          </div>

          <div className="security-welcome-badge">
            <div className="security-welcome-shield">
              <ShieldCheck size={27} />
            </div>
            <div>
              <strong>{guard ? `${guard.shift_name} Shift` : 'Security Desk'}</strong>
              <span>Security Desk</span>
            </div>
            <span className="security-gate-status">
              {guard && !guard.is_active ? 'Inactive' : 'On Duty'}
            </span>
          </div>
        </section>

        {loadError && (
          <p className="security-message error" role="alert">
            {loadError}
          </p>
        )}

        <section className="security-stats">

          <div className="security-stat-card inside-card">
            <div className="security-stat-heading">
              <span>Currently Inside</span>
              <div className="security-stat-icon">
                <Users size={23} />
              </div>
            </div>
            <h2>{statValue(stats?.visitors_inside)}</h2>
            <p>
              <span className="security-stat-indicator green"></span>
              Approved and not yet exited
            </p>
          </div>

          <div className="security-stat-card total-card">
            <div className="security-stat-heading">
              <span>Awaiting Approval</span>
              <div className="security-stat-icon">
                <ClipboardList size={23} />
              </div>
            </div>
            <h2>{statValue(stats?.pending_approvals)}</h2>
            <p>
              <Clock3 size={16} />
              Confirm with the resident
            </p>
          </div>

          <div className="security-stat-card exited-card">
            <div className="security-stat-heading">
              <span>Visitors Today</span>
              <div className="security-stat-icon">
                <UserCheck size={23} />
              </div>
            </div>
            <h2>{statValue(stats?.visitors_today)}</h2>
            <p>
              <CheckCircle2 size={16} />
              {statValue(stats?.denied_today)} denied today
            </p>
          </div>

        </section>

        <section className="security-entry-panel" id="visitor-entry">
          <div className="security-section-heading">
            <div>
              <span className="security-section-eyebrow">GATE REGISTER</span>
              <h2>Register New Visitor</h2>
              <p>
                Enter visitor information before allowing entry into the society.
              </p>
            </div>
            <div className="security-entry-heading-icon">
              <UserPlus size={25} />
            </div>
          </div>

          <form className="security-entry-form" onSubmit={handleEntry}>

            <div className="security-form-field">
              <label htmlFor="visitor-name">Visitor Name *</label>
              <input
                id="visitor-name"
                type="text"
                maxLength={100}
                placeholder="Enter visitor's full name"
                value={name}
                onChange={e => {
                  setName(e.target.value)
                  setMessage(null)
                }}
              />
            </div>

            <div className="security-form-field">
              <label htmlFor="visitor-phone">Mobile Number *</label>
              <input
                id="visitor-phone"
                type="tel"
                maxLength={10}
                placeholder="10-digit mobile number"
                value={phone}
                onChange={e => {
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                  setMessage(null)
                }}
              />
            </div>

            <div className="security-form-field">
              <label htmlFor="visitor-flat">Visiting Flat *</label>
              <select
                id="visitor-flat"
                value={residentId}
                onChange={e => {
                  setResidentId(e.target.value)
                  setMessage(null)
                }}
                disabled={directory.loading}
              >
                <option value="">
                  {directory.loading ? 'Loading flats…' : 'Select flat / resident'}
                </option>
                {(directory.data || []).map(resident => (
                  <option key={resident.resident_id} value={resident.resident_id}>
                    {flatLabel(resident)} — {resident.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="security-form-field">
              <label htmlFor="visitor-purpose">Purpose of Visit</label>
              <select
                id="visitor-purpose"
                value={purpose}
                onChange={e => setPurpose(e.target.value)}
              >
                {PURPOSES.map(item => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="security-register-btn"
              disabled={isSaving}
            >
              <UserPlus size={19} />
              {isSaving ? 'Registering…' : 'Register Visitor Entry'}
            </button>
          </form>

          {message && (
            <p
              className={`security-message ${message.type}`}
              role="status"
            >
              {message.text}
            </p>
          )}
        </section>

        <section
          className="security-visitors-panel"
          id="visitor-records"
        >
          <div className="security-section-heading">
            <div>
              <span className="security-section-eyebrow">
                VISITOR MANAGEMENT
              </span>
              <h2>Visitor Records</h2>
              <p>
                Approve entries, record exits and review completed visits.
              </p>
            </div>

            <button
              type="button"
              className="security-live-label"
              onClick={refreshAll}
              title="Reload from the server"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          <div className="security-filter-bar">
            <div className="security-filter-title">
              <Filter size={17} />
              Filter records
            </div>

            {FILTERS.map(filter => (
              <button
                key={filter}
                type="button"
                className={activeFilter === filter ? 'active' : ''}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="security-record-summary">
            <div>
              <span className="security-record-summary-dot"></span>
              Showing <strong>{filteredVisitors.length}</strong> of{' '}
              <strong>{visitors.length}</strong> loaded records
            </div>

            {(searchQuery || activeFilter !== 'All') && (
              <button
                type="button"
                className="security-clear-search"
                onClick={() => {
                  setSearchQuery('')
                  setActiveFilter('All')
                }}
              >
                <X size={14} /> Clear filters
              </button>
            )}
          </div>

          <div className="security-table-wrap">
            <table className="security-table">
              <thead>
                <tr>
                  <th>VISITOR DETAILS</th>
                  <th>CONTACT</th>
                  <th>FLAT / RESIDENT</th>
                  <th>PURPOSE</th>
                  <th>ENTRY TIME</th>
                  <th>EXIT TIME</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {firstPage.loading ? (
                  <tr>
                    <td colSpan="8" className="security-empty-state">
                      <Clock3 size={25} />
                      <strong>Loading visitor records…</strong>
                    </td>
                  </tr>
                ) : filteredVisitors.length > 0 ? (
                  filteredVisitors.map(visitor => {
                    const status = visitStatus(visitor)
                    const resident = residentsById[visitor.resident_id]
                    const isBusy = busyVisitorId === visitor.visitor_id

                    return (
                      <tr key={visitor.visitor_id}>
                        <td>
                          <div className="security-visitor-name">
                            <div className="security-visitor-avatar">
                              {initialOf(visitor.visitor_name)}
                            </div>
                            <div className="security-visitor-details">
                              <strong>{visitor.visitor_name}</strong>
                              <span>Visitor ID: #{visitor.visitor_id}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="security-entry-time">
                            <Phone size={14} />
                            {visitor.visitor_phone || '—'}
                          </span>
                        </td>

                        <td>
                          <strong>{resident ? flatLabel(resident) : `Resident #${visitor.resident_id}`}</strong>
                          <div className="security-table-subtext">
                            {resident?.full_name || ''}
                          </div>
                        </td>

                        <td>{visitor.purpose}</td>

                        <td>
                          <span className="security-entry-time">
                            <Clock3 size={14} />
                            {formatTime(visitor.entry_time)}
                          </span>
                          <div className="security-table-subtext">
                            {formatDate(visitor.entry_time)}
                          </div>
                        </td>

                        <td>
                          {visitor.exit_time ? (
                            <>
                              <span className="security-entry-time">
                                <Clock3 size={14} />
                                {formatTime(visitor.exit_time)}
                              </span>
                              <div className="security-table-subtext">
                                {formatDate(visitor.exit_time)}
                              </div>
                            </>
                          ) : '—'}
                        </td>

                        <td>
                          <span className={STATUS_CLASS[status]}>
                            <span></span>
                            {status}
                          </span>
                        </td>

                        <td>
                          {status === 'Pending' && (
                            <div className="security-row-actions">
                              <button
                                type="button"
                                className="security-exit-btn"
                                disabled={isBusy}
                                onClick={() => setApproval(visitor.visitor_id, 'Approved')}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                className="security-exit-btn security-deny-btn"
                                disabled={isBusy}
                                onClick={() => setApproval(visitor.visitor_id, 'Denied')}
                              >
                                Deny
                              </button>
                            </div>
                          )}

                          {status === 'Inside' && (
                            <button
                              type="button"
                              className="security-exit-btn"
                              disabled={isBusy}
                              onClick={() => handleExit(visitor.visitor_id)}
                            >
                              {isBusy ? 'Saving…' : 'Mark Exit'}
                            </button>
                          )}

                          {status === 'Exited' && (
                            <span className="security-completed">
                              <CheckCircle2 size={15} />
                              Completed
                            </span>
                          )}

                          {status === 'Denied' && (
                            <span className="security-completed">
                              <XCircle size={15} />
                              Not allowed
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="security-empty-state">
                      <Search size={25} />
                      <strong>No matching visitor records</strong>
                      <span>
                        {visitors.length === 0
                          ? 'Visitors you register will appear here.'
                          : 'Try another search or change the selected filter.'}
                      </span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {pageHasMore && (
            <div className="security-load-more">
              <button
                type="button"
                className="security-exit-btn"
                onClick={loadMore}
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading…' : 'Load older records'}
              </button>
            </div>
          )}
        </section>

        <footer className="security-footer">
          <span>NivaasConnect · Community • Care • Together</span>
          <span>Security Management Dashboard</span>
        </footer>

      </main>
    </div>
  )
}

export default SecurityDashboard
