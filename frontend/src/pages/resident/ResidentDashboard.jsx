import './ResidentDashboard.css'
import {
  LayoutDashboard,
  Wallet,
  Megaphone,
  CalendarDays,
  ChartNoAxesCombined,
  Bell,
  Search,
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  CreditCard,
  ClipboardList,
  LogOut,
  Building2,
  PartyPopper,
  IndianRupee
} from 'lucide-react'

import Maintenance from './Maintenance'
import Complaints from './Complaints'
import FacilityBooking from './FacilityBooking'
import ResidentNotices from './ResidentNotices'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { apiGet, fetchAll } from '../../api/resources'
import { useApiData } from '../../api/useApiData'
import { PATHS, toSlug } from '../../routes/paths'
import {
  flatLabel,
  formatCompactCurrency,
  formatCurrency,
  formatDateTime,
  formatMonth,
  formatShortMonth,
  indexBy,
  initialOf,
  lastMonths,
  niceMax
} from '../../utils/format'

// Sub-pages with their own URL: /resident/<slug>, e.g. /resident/payments.
const SECTION_LABELS = ['Payments', 'Complaints', 'Facility Booking', 'Notices']

const CHART_MONTHS = 6

// Same colours as the .rd-donut gradient and its legend dots.
const DONUT_COLORS = ['#285C3A', '#D97706', '#A85B18', '#DFD0B8']
const LEGEND_CLASSES = ['facility-one', 'facility-two', 'facility-three', 'facility-four']

async function loadResidentOverview() {
  const [overview, bills, facilities, complaints, bookings] = await Promise.all([
    apiGet('/dashboards/resident'),
    fetchAll('/maintenance-bills'),
    fetchAll('/facilities'),
    apiGet('/complaints?limit=3'),
    fetchAll('/facility-bookings')
  ])
  return { overview, bills, facilities, complaints, bookings }
}

// Bookings per facility, largest first; anything past the top three is "Other".
function facilityUsage(bookings, facilitiesById) {
  const counts = {}
  for (const booking of bookings) {
    if (['Cancelled', 'Rejected'].includes(booking.booking_status)) continue
    const name = facilitiesById[booking.facility_id]?.facility_name || 'Other'
    counts[name] = (counts[name] || 0) + 1
  }

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1])
  const top = sorted.slice(0, 3)
  const otherCount = sorted.slice(3).reduce((total, [, count]) => total + count, 0)
  if (otherCount) top.push(['Other', otherCount])

  const total = top.reduce((sum, [, count]) => sum + count, 0)
  return { total, slices: top.map(([name, count]) => ({ name, count, share: count / total })) }
}

function ResidentDashboard({ onLogout }) {
  // The open page lives in the URL, so refresh and the browser back button
  // keep the resident on the same page.
  const { section } = useParams()
  const navigate = useNavigate()
  const activePage = section
    ? SECTION_LABELS.find(label => toSlug(label) === section)
    : 'Dashboard'
  const setActivePage = (label) =>
    navigate(label === 'Dashboard' ? PATHS.RESIDENT : `${PATHS.RESIDENT}/${toSlug(label)}`)
  const [jumpTo, setJumpTo] = useState('')

  // Unknown section in the URL (e.g. /resident/typo): back to the dashboard.
  if (!activePage) return <Navigate to={PATHS.RESIDENT} replace />

  if (activePage === 'Payments') {
    return <Maintenance onBack={() => setActivePage('Dashboard')} />
  }

  if (activePage === 'Complaints') {
    return <Complaints onBack={() => setActivePage('Dashboard')} />
  }

  if (activePage === 'Facility Booking') {
    return <FacilityBooking onBack={() => setActivePage('Dashboard')} />
  }

  if (activePage === 'Notices') {
    return <ResidentNotices onBack={() => setActivePage('Dashboard')} />
  }

  const handleJump = (e) => {
    e.preventDefault()
    const query = jumpTo.trim().toLowerCase()
    const match = SECTION_LABELS.find(label => label.toLowerCase().includes(query))
    if (query && match) setActivePage(match)
  }

  return (
    <ResidentOverview
      onLogout={onLogout}
      onNavigate={setActivePage}
      jumpTo={jumpTo}
      setJumpTo={setJumpTo}
      onJump={handleJump}
    />
  )
}

function ResidentOverview({ onLogout, onNavigate, jumpTo, setJumpTo, onJump }) {
  const { data, error, loading } = useApiData(loadResidentOverview)

  const overview = data?.overview
  const resident = overview?.resident
  const financials = overview?.financials
  const complaintStats = overview?.complaints
  const firstName = resident?.full_name.split(' ')[0] || 'Resident'
  const facilitiesById = indexBy(data?.facilities, 'facility_id')
  const activeFacilities = (data?.facilities || []).filter(f => f.is_active).length

  const num = value => (loading ? '…' : Number(value ?? 0).toLocaleString('en-IN'))
  const money = value => (loading ? '…' : formatCurrency(value))

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, link: '#dashboard' },
    { name: 'Payments', icon: Wallet, action: 'Payments' },
    { name: 'Complaints', icon: ClipboardList, action: 'Complaints' },
    { name: 'Notices', icon: Megaphone, action: 'Notices' },
    { name: 'Facility Booking', icon: CalendarDays, action: 'Facility Booking' },
    { name: 'Reports', icon: ChartNoAxesCombined, link: '#reports' }
  ]

  // Amount paid against each month's bill, for the last six months.
  const paidByMonth = Object.fromEntries(
    (data?.bills || []).map(bill => [String(bill.billing_month).slice(0, 7), Number(bill.paid_amount)])
  )
  const maintenanceData = lastMonths(CHART_MONTHS).map(key => ({
    key,
    month: formatShortMonth(`${key}-01`),
    amount: paidByMonth[key] || 0
  }))
  const chartMax = niceMax(Math.max(1000, ...maintenanceData.map(item => item.amount)))

  const usage = facilityUsage(data?.bookings || [], facilitiesById)
  let start = 0
  const donutBackground = usage.total
    ? `conic-gradient(${usage.slices
        .map((slice, index) => {
          const from = start
          start += slice.share * 100
          return `${DONUT_COLORS[index]} ${from}% ${start}%`
        })
        .join(', ')})`
    : `conic-gradient(${DONUT_COLORS[3]} 0% 100%)`

  const activities = [
    ...(overview?.recent_payments || []).map(payment => ({
      icon: CreditCard,
      title: `Maintenance payment ${payment.payment_status.toLowerCase()}`,
      description: `${formatCurrency(payment.amount)} · ${formatMonth(payment.billing_month)} bill`,
      at: payment.payment_date,
      color: 'green',
      done: payment.payment_status === 'Completed'
    })),
    ...(data?.bookings || []).slice(0, 3).map(booking => ({
      icon: CalendarDays,
      title: `Facility booking ${booking.booking_status.toLowerCase()}`,
      description: facilitiesById[booking.facility_id]?.facility_name || 'Facility',
      at: booking.created_at,
      color: 'blue',
      done: booking.booking_status === 'Approved'
    })),
    ...(data?.complaints || []).map(complaint => ({
      icon: ClipboardList,
      title: `Complaint ${complaint.complaint_status.toLowerCase()}`,
      description: complaint.title,
      at: complaint.created_at,
      color: 'amber',
      done: ['Resolved', 'Closed'].includes(complaint.complaint_status)
    }))
  ]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 5)

  const upcomingEvents = overview?.upcoming_events || []
  const nextEvent = upcomingEvents[0]
  const hasDues = Number(financials?.total_outstanding ?? 0) > 0

  return (
    <div className="resident-dashboard" id="dashboard">

      {/* SIDEBAR */}
      <aside className="rd-sidebar">

        <div className="rd-brand">
          <div className="rd-brand-icon">
            <Building2 size={25} />
          </div>
          <h2>Nivaas<span>Connect</span></h2>
        </div>

        <div className="rd-menu-label">MAIN MENU</div>

        <nav className="rd-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon

            if (item.action) {
              return (
                <button
                  key={item.name}
                  className="rd-nav-item"
                  onClick={() => onNavigate(item.action)}
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </button>
              )
            }

            return (
              <a
                key={item.name}
                href={item.link}
                className={`rd-nav-item ${
                  item.name === 'Dashboard' ? 'active' : ''
                }`}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </a>
            )
          })}
        </nav>

        <div className="rd-sidebar-spacer" />

        <div className="rd-sidebar-profile">
          <div className="rd-avatar">{initialOf(firstName)}</div>
          <div>
            <h4>{firstName}</h4>
            <p>Resident · {resident ? flatLabel(resident) : '…'}</p>
          </div>
          <button
            className="rd-logout-button"
            onClick={onLogout}
            title="Logout"
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="rd-main">

        {/* TOP HEADER */}
        <header className="rd-topbar">
          <div className="rd-page-title">
            <h1>Welcome, {firstName}! <span>| NivaasConnect</span></h1>
            <p>Here's your community activity at a glance.</p>
          </div>

          <div className="rd-top-actions">
            <form className="rd-search" onSubmit={onJump}>
              <Search size={17} />
              <input
                type="text"
                list="resident-sections"
                placeholder="Go to..."
                value={jumpTo}
                onChange={(e) => setJumpTo(e.target.value)}
                aria-label="Go to section"
              />
              <datalist id="resident-sections">
                {SECTION_LABELS.map(label => <option key={label} value={label} />)}
              </datalist>
            </form>

            <button
              className="rd-icon-button"
              aria-label={hasDues ? 'You have dues outstanding' : 'No dues outstanding'}
              title={hasDues ? 'You have dues outstanding' : 'No dues outstanding'}
              onClick={() => onNavigate('Payments')}
            >
              <Bell size={19} />
              {hasDues && <span className="rd-notification-dot" />}
            </button>

            <div className="rd-top-avatar">{initialOf(firstName)}</div>
          </div>
        </header>

        <div className="rd-content">

          {error && (
            <div className="rd-error" role="alert">
              <CircleAlert size={17} /> {error}
            </div>
          )}

          {/* STAT CARDS */}
          <section className="rd-stats-grid">

            <div className="rd-stat-card">
              <div className="rd-stat-heading">
                <span>Outstanding Dues</span>
                <div className="rd-stat-icon amber">
                  <IndianRupee size={18} />
                </div>
              </div>
              <h2>{money(financials?.total_outstanding)}</h2>
              <div className="rd-stat-footer">
                {Number(financials?.overdue_bills ?? 0) > 0 ? (
                  <span className="rd-warning">{num(financials?.overdue_bills)} overdue</span>
                ) : (
                  <span className="rd-positive"><CheckCircle2 size={14} /> On time</span>
                )}
                <span>{num(financials?.total_bills)} bills issued</span>
              </div>
            </div>

            <div className="rd-stat-card">
              <div className="rd-stat-heading">
                <span>Maintenance Paid</span>
                <div className="rd-stat-icon blue">
                  <Wallet size={18} />
                </div>
              </div>
              <h2>{money(financials?.total_paid)}</h2>
              <div className="rd-stat-footer">
                <span className="rd-positive"><CheckCircle2 size={14} /> Paid</span>
                <span>of {money(financials?.total_billed)} billed</span>
              </div>
            </div>

            <div className="rd-stat-card">
              <div className="rd-stat-heading">
                <span>Available Facilities</span>
                <div className="rd-stat-icon green">
                  <Building2 size={18} />
                </div>
              </div>
              <h2>{num(activeFacilities)}</h2>
              <div className="rd-stat-footer">
                <span className="rd-positive"><CheckCircle2 size={14} /> Active</span>
                <span>Open for booking</span>
              </div>
            </div>

            <div className="rd-stat-card">
              <div className="rd-stat-heading">
                <span>My Complaints</span>
                <div className="rd-stat-icon amber">
                  <CircleAlert size={18} />
                </div>
              </div>
              <h2>{loading ? '…' : String(complaintStats?.active_complaints ?? 0).padStart(2, '0')}</h2>
              <div className="rd-stat-footer">
                <span className="rd-warning">Active</span>
                <span>{num(complaintStats?.resolved_complaints)} resolved</span>
              </div>
            </div>

          </section>

          {/* CHARTS */}
          <section className="rd-charts-grid" id="reports">

            <div className="rd-panel rd-maintenance-panel">
              <div className="rd-panel-heading">
                <div>
                  <h3>My Maintenance Payments</h3>
                  <p>Paid against each month's bill · Last {CHART_MONTHS} months</p>
                </div>
                <span className="rd-panel-tag">{new Date().getFullYear()}</span>
              </div>

              <div className="rd-bar-chart">
                <div className="rd-y-axis">
                  {[1, 2 / 3, 1 / 3, 0].map(step => (
                    <span key={step}>{formatCompactCurrency(chartMax * step)}</span>
                  ))}
                </div>

                <div className="rd-bars-area">
                  <div className="rd-grid-lines">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>

                  {maintenanceData.map((item, index) => (
                    <div className="rd-bar-column" key={item.key}>
                      <span className="rd-bar-value">
                        {formatCompactCurrency(item.amount)}
                      </span>
                      <div className="rd-bar-holder">
                        <div
                          className={`rd-bar ${
                            index === maintenanceData.length - 1 ? 'current' : ''
                          }`}
                          style={{ height: `${(item.amount / chartMax) * 100}%` }}
                        />
                      </div>
                      <span className="rd-bar-month">{item.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rd-chart-note">
                <span><i className="rd-dot green-dot" /> Amount paid</span>
                <span>Values in ₹</span>
              </div>
            </div>

            {/* FACILITY DONUT */}
            <div className="rd-panel rd-facility-panel" id="facilities">
              <div className="rd-panel-heading">
                <div>
                  <h3>My Facility Usage</h3>
                  <p>Your bookings by facility</p>
                </div>
                <span className="rd-small-menu">•••</span>
              </div>

              <div className="rd-donut-wrap">
                <div className="rd-donut" style={{ background: donutBackground }}>
                  <div className="rd-donut-inner">
                    <strong>{num(usage.total)}</strong>
                    <span>Bookings</span>
                  </div>
                </div>
              </div>

              <div className="rd-facility-legend">
                {usage.slices.map((slice, index) => (
                  <div key={slice.name}>
                    <i className={LEGEND_CLASSES[index]} />
                    <span>{slice.name}</span>
                    <strong>{Math.round(slice.share * 100)}%</strong>
                  </div>
                ))}
                {!loading && usage.total === 0 && (
                  <div><span>No bookings yet</span></div>
                )}
              </div>
            </div>

          </section>

          {/* LOWER PANELS */}
          <section className="rd-bottom-grid">

            <div className="rd-panel rd-activity-panel">
              <div className="rd-panel-heading">
                <div>
                  <h3>Recent Activities</h3>
                  <p>Your latest payments, bookings and complaints</p>
                </div>
                <span className="rd-small-menu">•••</span>
              </div>

              <div className="rd-activity-list">
                {activities.map((activity, index) => {
                  const Icon = activity.icon

                  return (
                    <div className="rd-activity-item" key={index}>
                      <div className={`rd-activity-icon ${activity.color}`}>
                        <Icon size={18} />
                      </div>
                      <div className="rd-activity-details">
                        <h4>{activity.title}</h4>
                        <p>{activity.description}</p>
                        <span>{formatDateTime(activity.at)}</span>
                      </div>
                      {activity.done && (
                        <CheckCircle2 className="rd-activity-check" size={17} />
                      )}
                    </div>
                  )
                })}
                {!loading && activities.length === 0 && <p>No activity yet.</p>}
              </div>
            </div>

            {/* UPCOMING EVENTS */}
            <div className="rd-panel rd-activity-panel">
              <div className="rd-panel-heading">
                <div>
                  <h3>Upcoming Events</h3>
                  <p>What's planned in your society</p>
                </div>
                <span className="rd-small-menu">•••</span>
              </div>

              <div className="rd-activity-list">
                {upcomingEvents.map(event => (
                  <div className="rd-activity-item" key={event.event_id}>
                    <div className="rd-activity-icon amber">
                      <PartyPopper size={18} />
                    </div>
                    <div className="rd-activity-details">
                      <h4>{event.event_title}</h4>
                      <p>{event.venue}</p>
                      <span>{formatDateTime(event.start_time)}</span>
                    </div>
                  </div>
                ))}
                {!loading && upcomingEvents.length === 0 && <p>No upcoming events.</p>}
              </div>
            </div>

          </section>

          {/* NOTICE */}
          <section
            className="rd-notice-panel"
            id="notices"
            role="button"
            tabIndex={0}
            onClick={() => onNavigate('Notices')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onNavigate('Notices')
            }}
          >
            <div className="rd-notice-icon">
              <Megaphone size={21} />
            </div>
            <div className="rd-notice-content">
              <span>COMMUNITY NOTICE</span>
              <h3>{nextEvent ? nextEvent.event_title : 'No upcoming events'}</h3>
              <p>
                {nextEvent
                  ? `${formatDateTime(nextEvent.start_time)} · ${nextEvent.venue}`
                  : 'Society events and announcements will appear here.'}
              </p>
            </div>
            <ArrowUpRight size={20} className="rd-notice-arrow" />
          </section>

          <footer className="rd-footer">
            <span>© {new Date().getFullYear()} NivaasConnect</span>
            <span>Community · Care · Together</span>
          </footer>

        </div>
      </main>
    </div>
  )
}

export default ResidentDashboard
