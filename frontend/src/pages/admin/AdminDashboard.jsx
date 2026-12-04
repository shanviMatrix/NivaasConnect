import { Fragment, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { apiGet, fetchAll } from '../../api/resources'
import { useApiData } from '../../api/useApiData'
import { useAuth } from '../../auth/useAuth'
import { PATHS, toSlug } from '../../routes/paths'
import {
  flatLabel,
  formatCompactCurrency,
  formatCurrency,
  formatDateTime,
  formatShortMonth,
  greeting,
  indexBy,
  initialOf,
  lastMonths,
  niceMax
} from '../../utils/format'
import AdminPages from './AdminPages.jsx'
import { pageData } from './adminPageData.js'
import RegistrationRequests from './RegistrationRequests.jsx'
import './AdminDashboard.css'
import {
  LayoutDashboard,
  Users,
  Building2,
  Store,
  ShieldCheck,
  MessageSquare,
  Car,
  Wallet,
  Megaphone,
  Settings,
  Bell,
  Search,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  CircleAlert,
  LogOut,
  MoreHorizontal,
  IndianRupee,
  CalendarDays,
  Activity
} from 'lucide-react'

// Every sidebar page. Each one has a URL: /admin or /admin/<slug>.
const SECTION_LABELS = ['Dashboard', ...Object.keys(pageData), 'Registration Requests']

const CHART_MONTHS = 6

const COMPLAINT_STATUS_CLASS = {
  Open: 'pending',
  Assigned: 'pending',
  'In Progress': 'in-progress',
  Resolved: 'resolved',
  Closed: 'resolved'
}

async function loadOverview() {
  const [stats, collections, complaints, payments, visitors, residents, requests] =
    await Promise.all([
      apiGet('/dashboards/admin'),
      apiGet(`/reports/monthly-collections?months=${CHART_MONTHS}`),
      apiGet('/complaints?limit=5'),
      apiGet('/payments?limit=3'),
      apiGet('/visitors?limit=3'),
      fetchAll('/residents'),
      apiGet('/registration/requests')
    ])

  return {
    stats,
    collections,
    complaints,
    payments,
    visitors,
    residentsById: indexBy(residents, 'resident_id'),
    pendingRequests: requests.filter(r => r.status === 'Pending').length
  }
}

function AdminOverview({ onNavigate, username }) {
  const { data, error, loading } = useApiData(loadOverview)
  const stats = data?.stats
  const now = new Date()

  const num = value => (loading ? '…' : Number(value ?? 0).toLocaleString('en-IN'))

  const totalFlats = Number(stats?.total_apartments ?? 0)
  const occupiedFlats = Number(stats?.occupied_apartments ?? 0)
  const occupancyRate = totalFlats > 0 ? Math.round((occupiedFlats / totalFlats) * 100) : 0
  const vacancyRate = totalFlats > 0 ? 100 - occupancyRate : 0

  // The report only lists months that have bills or payments; fill the gaps.
  const collectedByMonth = Object.fromEntries(
    (data?.collections || []).map(row => [
      String(row.month).slice(0, 7),
      Number(row.collected_amount)
    ])
  )
  const chartMonths = lastMonths(CHART_MONTHS, now)
  const collection = chartMonths.map(key => ({
    key,
    label: formatShortMonth(`${key}-01`),
    amount: collectedByMonth[key] || 0
  }))
  const chartMax = niceMax(Math.max(1000, ...collection.map(item => item.amount)))

  const residentName = id => {
    const resident = data?.residentsById[id]
    return resident ? `${resident.full_name} · ${flatLabel(resident)}` : `Resident #${id}`
  }

  const activities = [
    ...(data?.payments || []).map(payment => ({
      icon: Wallet,
      title:
        payment.payment_status === 'Completed'
          ? 'Maintenance payment received'
          : `Payment ${payment.payment_status.toLowerCase()}`,
      detail: `${formatCurrency(payment.amount)} · ${payment.payment_method}`,
      at: payment.payment_date,
      color: 'green'
    })),
    ...(data?.complaints || []).slice(0, 3).map(complaint => ({
      icon: MessageSquare,
      title: 'Complaint submitted',
      detail: `${residentName(complaint.resident_id)} · ${complaint.category}`,
      at: complaint.created_at,
      color: 'amber'
    })),
    ...(data?.visitors || []).map(visitor => ({
      icon: Car,
      title: 'Visitor entry recorded',
      detail: `${visitor.visitor_name} · ${residentName(visitor.resident_id)}`,
      at: visitor.entry_time,
      color: 'brown'
    }))
  ]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 8)

  return (
    <>
      {/* WELCOME */}
      <section className="admin-welcome">
        <div>
          <span className="admin-welcome-label">ADMIN CONTROL PANEL</span>
          <h1>{greeting(now)}, {username}!</h1>
          <p>Here's what's happening in your community today.</p>
        </div>

        <div className="admin-welcome-date">
          <CalendarDays size={17} />
          <span>
            {now.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </section>

      {error && (
        <div className="admin-section-alert error" role="alert">
          <CircleAlert size={17} />
          <span>{error}</span>
        </div>
      )}

      {/* STATISTICS */}
      <section className="admin-stats">

        <div className="admin-stat-card residents-card">
          <div className="admin-stat-top">
            <span>Total Residents</span>
            <div className="admin-stat-icon"><Users size={20} /></div>
          </div>
          <h2>{num(stats?.total_residents)}</h2>
          <div className="admin-stat-bottom">
            <span className="admin-trend positive"><ShieldCheck size={14} /> {num(stats?.active_guards)}</span>
            <span>Active security guards</span>
          </div>
        </div>

        <div className="admin-stat-card flats-card">
          <div className="admin-stat-top">
            <span>Total Flats</span>
            <div className="admin-stat-icon"><Building2 size={20} /></div>
          </div>
          <h2>{num(stats?.total_apartments)}</h2>
          <div className="admin-stat-bottom">
            <span className="admin-trend positive"><ArrowUpRight size={15} /> {occupancyRate}%</span>
            <span>Occupancy rate</span>
          </div>
        </div>

        <div className="admin-stat-card complaints-card">
          <div className="admin-stat-top">
            <span>Active Complaints</span>
            <div className="admin-stat-icon"><CircleAlert size={20} /></div>
          </div>
          <h2>{num(stats?.active_complaints)}</h2>
          <div className="admin-stat-bottom">
            <span className="admin-trend warning"><Clock3 size={14} /> Attention</span>
            <span>{num(stats?.resolved_complaints)} resolved so far</span>
          </div>
        </div>

        <div className="admin-stat-card visitors-card">
          <div className="admin-stat-top">
            <span>Visitors Inside</span>
            <div className="admin-stat-icon"><Car size={20} /></div>
          </div>
          <h2>{num(stats?.visitors_inside)}</h2>
          <div className="admin-stat-bottom">
            <span className="admin-trend positive"><Activity size={14} /> {num(stats?.visitors_today)}</span>
            <span>Visitor entries today</span>
          </div>
        </div>

      </section>

      {/* ANALYTICS */}
      <section className="admin-analytics-grid">

        <div className="admin-panel admin-collection-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Maintenance Collection</h3>
              <p>Completed payments by month · Last {CHART_MONTHS} months</p>
            </div>
            <span className="admin-year-tag">{now.getFullYear()}</span>
          </div>

          <div className="admin-chart">
            <div className="admin-chart-y-axis">
              {[1, 2 / 3, 1 / 3, 0].map(step => (
                <span key={step}>{formatCompactCurrency(chartMax * step)}</span>
              ))}
            </div>

            <div className="admin-chart-content">
              <div className="admin-chart-gridlines">
                <span></span><span></span><span></span><span></span>
              </div>

              <div className="admin-bars">
                {collection.map((item, index) => (
                  <div className="admin-bar-column" key={item.key}>
                    <span className="admin-bar-value">{formatCompactCurrency(item.amount)}</span>
                    <div
                      className={`admin-bar ${index === collection.length - 1 ? 'highlight' : ''}`}
                      style={{ height: `${(item.amount / chartMax) * 100}%` }}
                      title={`${item.label}: ${formatCurrency(item.amount)}`}
                    ></div>
                    <span className="admin-bar-month">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="admin-chart-footer">
            <span><i></i> Maintenance collection</span>
            <span>Values in ₹</span>
          </div>
        </div>

        <div className="admin-panel admin-occupancy-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Flat Occupancy</h3>
              <p>Flats with at least one registered resident</p>
            </div>
            <MoreHorizontal size={20} />
          </div>

          <div className="admin-donut-wrap">
            <div
              className="admin-donut"
              style={{ '--occupancy-rate': `${occupancyRate}%` }}
            >
              <div className="admin-donut-center">
                <strong>{num(totalFlats)}</strong>
                <span>Total Flats</span>
              </div>
            </div>
          </div>

          <div className="admin-occupancy-legend">
            <div>
              <span className="legend-dot occupied"></span>
              Occupied <strong>{occupancyRate}%</strong>
            </div>
            <div>
              <span className="legend-dot vacant"></span>
              Vacant <strong>{vacancyRate}%</strong>
            </div>
          </div>
        </div>

      </section>

      {/* LOWER CONTENT */}
      <section className="admin-lower-grid">

        <div className="admin-panel admin-complaints-panel" id="complaints">
          <div className="admin-panel-heading">
            <div>
              <h3>Recent Complaints</h3>
              <p>Latest resident requests and updates</p>
            </div>
            <a
              href="#complaints"
              onClick={e => {
                e.preventDefault()
                onNavigate('Complaints')
              }}
            >
              View all <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>COMPLAINT</th>
                  <th>RESIDENT</th>
                  <th>CATEGORY</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {(data?.complaints || []).map(item => (
                  <tr key={item.complaint_id}>
                    <td>
                      <strong>{item.title}</strong>
                      <span className="admin-complaint-id">#{item.complaint_id}</span>
                    </td>
                    <td>{residentName(item.resident_id)}</td>
                    <td>{item.category}</td>
                    <td>
                      <span className={`admin-status ${COMPLAINT_STATUS_CLASS[item.complaint_status] || ''}`}>
                        {item.complaint_status}
                      </span>
                    </td>
                  </tr>
                ))}
                {!loading && (data?.complaints || []).length === 0 && (
                  <tr>
                    <td colSpan="4">No complaints yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="admin-panel admin-activity-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Recent Activity</h3>
              <p>Latest payments, complaints and visitors</p>
            </div>
            <MoreHorizontal size={20} />
          </div>

          <div className="admin-activity-list">
            {activities.map((item, index) => {
              const Icon = item.icon

              return (
                <div className="admin-activity-item" key={index}>
                  <div className={`admin-activity-icon ${item.color}`}>
                    <Icon size={17} />
                  </div>
                  <div className="admin-activity-details">
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                    <span>{formatDateTime(item.at)}</span>
                  </div>
                </div>
              )
            })}
            {!loading && activities.length === 0 && <p>No activity yet.</p>}
          </div>
        </div>

      </section>

      {/* QUICK OVERVIEW */}
      <section className="admin-quick-overview">
        <div className="admin-quick-card">
          <div className="admin-quick-icon green"><IndianRupee size={20} /></div>
          <div>
            <span>Total Collected</span>
            <strong>{loading ? '…' : formatCurrency(stats?.total_collected)}</strong>
            <small><CheckCircle2 size={13} /> of {formatCurrency(stats?.total_billed)} billed</small>
          </div>
        </div>

        <div className="admin-quick-card">
          <div className="admin-quick-icon amber"><Clock3 size={20} /></div>
          <div>
            <span>Outstanding Dues</span>
            <strong>{loading ? '…' : formatCurrency(stats?.total_outstanding)}</strong>
            <small><CircleAlert size={13} /> {num(stats?.overdue_bills)} overdue bills</small>
          </div>
        </div>

        <div className="admin-quick-card">
          <div className="admin-quick-icon blue"><CalendarDays size={20} /></div>
          <div>
            <span>Pending Requests</span>
            <strong>{num(Number(stats?.pending_bookings ?? 0) + Number(stats?.pending_visitors ?? 0))}</strong>
            <small>
              <Activity size={13} /> {num(stats?.pending_bookings)} bookings · {num(stats?.pending_visitors)} visitors
            </small>
          </div>
        </div>
      </section>

      <footer className="admin-footer">
        <span>NivaasConnect · Community • Care • Together</span>
        <span>Society Administration Dashboard</span>
      </footer>
    </>
  )
}

const loadPendingRequests = () =>
  apiGet('/registration/requests').then(
    requests => requests.filter(r => r.status === 'Pending').length
  )

function AdminDashboard({ onLogout }) {
  const { user } = useAuth()
  // The open page lives in the URL (e.g. /admin/residents), so refresh and
  // the browser back button keep the admin on the same page.
  const { section } = useParams()
  const navigate = useNavigate()
  const activePage = section
    ? SECTION_LABELS.find(label => toSlug(label) === section)
    : 'Dashboard'
  const setActivePage = (label) =>
    navigate(label === 'Dashboard' ? PATHS.ADMIN : `${PATHS.ADMIN}/${toSlug(label)}`)
  const [jumpTo, setJumpTo] = useState('')
  const pendingRequests = useApiData(loadPendingRequests)

  const username = user?.username || 'Administrator'

  const menuItems = [
    { label: 'Dashboard', icon: LayoutDashboard },
    { label: 'Apartments', icon: Building2 },
    { label: 'Residents', icon: Users },
    { label: 'Vendors', icon: Store },
    { label: 'Security Guards', icon: ShieldCheck },
    { label: 'Maintenance Bills', icon: Wallet },
    { label: 'Payments', icon: IndianRupee },
    { label: 'Complaints', icon: MessageSquare },
    { label: 'Visitor Logs', icon: Car },
    { label: 'Facilities', icon: Activity },
    { label: 'Facility Bookings', icon: CalendarDays },
    { label: 'Society Events', icon: Megaphone },
    { label: 'Registration Requests', icon: Users }
  ]

  const menuGroups = [
    ['OVERVIEW', menuItems.slice(0, 1)],
    ['SOCIETY MANAGEMENT', menuItems.slice(1, 5)],
    ['OPERATIONS', menuItems.slice(5, 9)],
    ['COMMUNITY', menuItems.slice(9)]
  ]

  // The top search jumps to the first section whose name matches.
  const handleJump = (e) => {
    e.preventDefault()
    const query = jumpTo.trim().toLowerCase()
    const match = SECTION_LABELS.find(label => label.toLowerCase().includes(query))
    if (query && match) {
      setActivePage(match)
      setJumpTo('')
    }
  }

  // Unknown section in the URL (e.g. /admin/typo): go back to the overview.
  if (!activePage) return <Navigate to={PATHS.ADMIN} replace />

  const pendingCount = pendingRequests.data ?? 0

  return (
    <div className="admin-dashboard">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <Building2 size={23} />
          </div>
          <div>
            <h2>Nivaas<span>Connect</span></h2>
            <p>ADMINISTRATION</p>
          </div>
        </div>

        <nav className="admin-menu">
          {menuGroups.map(([groupLabel, items]) => (
            <Fragment key={groupLabel}>
              <div className="admin-menu-label">{groupLabel}</div>

              {items.map((item) => {
                const Icon = item.icon

                return (
                  <a
                    key={item.label}
                    href={item.label === 'Dashboard' ? PATHS.ADMIN : `${PATHS.ADMIN}/${toSlug(item.label)}`}
                    className={activePage === item.label ? 'active' : ''}
                    onClick={(e) => {
                      e.preventDefault()
                      setActivePage(item.label)
                    }}
                  >
                    <Icon size={19} />
                    {item.label}
                  </a>
                )
              })}
            </Fragment>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <a href="#settings" onClick={(e) => e.preventDefault()} title="Settings are not available yet">
            <Settings size={19} /> Settings
          </a>

          <div className="admin-sidebar-profile">
            <div className="admin-avatar">{initialOf(username)}</div>
            <div className="admin-profile-info">
              <strong>{username}</strong>
              <span>Administrator</span>
            </div>
            <button onClick={onLogout} title="Logout" className="admin-logout-icon">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main" id="overview">

        {/* TOPBAR */}
        <header className="admin-topbar">
          <div className="admin-page-heading">
            <p>SOCIETY MANAGEMENT</p>
            <h2>{activePage === 'Dashboard' ? 'Administration Overview' : activePage}</h2>
          </div>

          <div className="admin-topbar-actions">
            <form className="admin-search" onSubmit={handleJump}>
              <Search size={17} />
              <input
                type="text"
                list="admin-sections"
                placeholder="Go to section..."
                value={jumpTo}
                onChange={(e) => setJumpTo(e.target.value)}
                aria-label="Go to section"
              />
              <datalist id="admin-sections">
                {SECTION_LABELS.map(label => <option key={label} value={label} />)}
              </datalist>
            </form>

            <button
              className="admin-notification"
              aria-label={`${pendingCount} pending registration requests`}
              title={`${pendingCount} pending registration requests`}
              onClick={() => setActivePage('Registration Requests')}
            >
              <Bell size={19} />
              {pendingCount > 0 && <span></span>}
            </button>

            <div className="admin-top-profile">
              <div className="admin-avatar">{initialOf(username)}</div>
            </div>
          </div>
        </header>

        {activePage === 'Registration Requests' ? (
          <RegistrationRequests onReviewed={pendingRequests.reload} />
        ) : activePage === 'Dashboard' ? (
          <AdminOverview onNavigate={setActivePage} username={username} />
        ) : (
          <AdminPages key={activePage} activePage={activePage} />
        )}

      </main>
    </div>
  )
}

export default AdminDashboard
