
import './ResidentDashboard.css'
import {
  LayoutDashboard,
  Users,
  Wallet,
  Megaphone,
  CalendarDays,
  ChartNoAxesCombined,
  Settings,
  Bell,
  Search,
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  CreditCard,
  ClipboardList,
  LogOut,
  Building2,
  Dumbbell,
  Waves,
  PartyPopper
} from 'lucide-react'

import Maintenance from './Maintenance'
import Complaints from './Complaints'
import FacilityBooking from './FacilityBooking'
import ResidentNotices from './ResidentNotices'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { PATHS, toSlug } from '../../routes/paths'

// Sub-pages with their own URL: /resident/<slug>, e.g. /resident/payments.
const SECTION_LABELS = ['Payments', 'Complaints', 'Facility Booking', 'Notices']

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
  const [search, setSearch] = useState('')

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

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, link: '#dashboard' },
    { name: 'Payments', icon: Wallet, action: 'Payments' },
    { name: 'Complaints', icon: ClipboardList, action: 'Complaints' },
    { name: 'Notices', icon: Megaphone, action: 'Notices' },
    { name: 'Facility Booking', icon: CalendarDays, action: 'Facility Booking' },
    { name: 'Reports', icon: ChartNoAxesCombined, link: '#reports' }
  ]

  const maintenanceData = [
    { month: 'Jun', amount: 1736 },
    { month: 'Jul', amount: 2192 },
    { month: 'Aug', amount: 1439 },
    { month: 'Sep', amount: 1898 },
    { month: 'Oct', amount: 2853 },
    { month: 'Nov', amount: 1337 }
  ]

  const activities = [
    {
      icon: CreditCard,
      title: 'Maintenance payment recorded',
      description: 'Monthly maintenance payment',
      time: 'Today · 10:30 AM',
      color: 'green'
    },
    {
      icon: CalendarDays,
      title: 'Facility booking confirmed',
      description: 'Community hall reservation',
      time: 'Yesterday · 4:15 PM',
      color: 'blue'
    },
    {
      icon: Megaphone,
      title: 'New community announcement',
      description: 'Monthly society meeting update',
      time: 'Yesterday · 12:20 PM',
      color: 'amber'
    }
  ]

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
                  className={`rd-nav-item ${
                    activePage === item.action ? 'active' : ''
                  }`}
                  onClick={() => setActivePage(item.action)}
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
          <div className="rd-avatar">P</div>
          <div>
            <h4>Preksha</h4>
            <p>Resident · A-204</p>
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
            <h1>Welcome, Preksha! <span>| NivaasConnect</span></h1>
            <p>Here's your community activity at a glance.</p>
          </div>

          <div className="rd-top-actions">
            <div className="rd-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button className="rd-icon-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="rd-notification-dot" />
            </button>

            <div className="rd-top-avatar">P</div>
          </div>
        </header>

        <div className="rd-content">

          {/* STAT CARDS */}
          <section className="rd-stats-grid">

            <div className="rd-stat-card">
              <div className="rd-stat-heading">
                <span>Society Members</span>
                <div className="rd-stat-icon green">
                  <Users size={18} />
                </div>
              </div>
              <h2>1,450</h2>
              <div className="rd-stat-footer">
                <span className="rd-positive"><ArrowUpRight size={14} /> 8%</span>
                <span>Community members</span>
              </div>
              <div className="rd-mini-chart">
                <svg viewBox="0 0 100 35" preserveAspectRatio="none">
                  <path d="M0 29 L15 23 L30 26 L45 15 L60 20 L75 8 L88 12 L100 2" />
                </svg>
              </div>
            </div>

            <div className="rd-stat-card">
              <div className="rd-stat-heading">
                <span>Maintenance Paid</span>
                <div className="rd-stat-icon blue">
                  <Wallet size={18} />
                </div>
              </div>
              <h2>₹2,500</h2>
              <div className="rd-stat-footer">
                <span className="rd-positive"><CheckCircle2 size={14} /> Paid</span>
                <span>November 2026</span>
              </div>
              <div className="rd-mini-chart">
                <svg viewBox="0 0 100 35" preserveAspectRatio="none">
                  <path d="M0 30 L15 24 L30 27 L45 18 L60 20 L75 9 L88 13 L100 3" />
                </svg>
              </div>
            </div>

            <div className="rd-stat-card">
              <div className="rd-stat-heading">
                <span>Available Facilities</span>
                <div className="rd-stat-icon green">
                  <Building2 size={18} />
                </div>
              </div>
              <h2>15</h2>
              <div className="rd-stat-footer">
                <span className="rd-positive"><CheckCircle2 size={14} /> Active</span>
                <span>Society facilities</span>
              </div>
              <div className="rd-mini-chart">
                <svg viewBox="0 0 100 35" preserveAspectRatio="none">
                  <path d="M0 28 L15 20 L30 24 L45 11 L60 17 L75 5 L88 12 L100 3" />
                </svg>
              </div>
            </div>

            <div className="rd-stat-card">
              <div className="rd-stat-heading">
                <span>My Complaints</span>
                <div className="rd-stat-icon amber">
                  <CircleAlert size={18} />
                </div>
              </div>
              <h2>02</h2>
              <div className="rd-stat-footer">
                <span className="rd-warning">In progress</span>
                <span>2 active requests</span>
              </div>
              <div className="rd-mini-chart amber-chart">
                <svg viewBox="0 0 100 35" preserveAspectRatio="none">
                  <path d="M0 27 L15 24 L30 15 L45 20 L60 8 L75 13 L88 6 L100 10" />
                </svg>
              </div>
            </div>

          </section>

          {/* CHARTS */}
          <section className="rd-charts-grid" id="reports">

            <div className="rd-panel rd-maintenance-panel">
              <div className="rd-panel-heading">
                <div>
                  <h3>Maintenance Collection</h3>
                  <p>Monthly payment activity · Last 6 months</p>
                </div>
                <span className="rd-panel-tag">2026</span>
              </div>

              <div className="rd-bar-chart">
                <div className="rd-y-axis">
                  <span>3,000</span>
                  <span>2,000</span>
                  <span>1,000</span>
                  <span>0</span>
                </div>

                <div className="rd-bars-area">
                  <div className="rd-grid-lines">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>

                  {maintenanceData.map((item) => (
                    <div className="rd-bar-column" key={item.month}>
                      <span className="rd-bar-value">
                        {item.amount.toLocaleString('en-IN')}
                      </span>
                      <div className="rd-bar-holder">
                        <div
                          className={`rd-bar ${
                            item.month === 'Nov' ? 'current' : ''
                          }`}
                          style={{ height: `${(item.amount / 3000) * 100}%` }}
                        />
                      </div>
                      <span className="rd-bar-month">{item.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rd-chart-note">
                <span><i className="rd-dot green-dot" /> Maintenance collection</span>
                <span>Values in ₹</span>
              </div>
            </div>

            {/* FACILITY DONUT */}
            <div className="rd-panel rd-facility-panel" id="facilities">
              <div className="rd-panel-heading">
                <div>
                  <h3>Facility Usage</h3>
                  <p>Community facility distribution</p>
                </div>
                <span className="rd-small-menu">•••</span>
              </div>

              <div className="rd-donut-wrap">
                <div className="rd-donut">
                  <div className="rd-donut-inner">
                    <strong>15</strong>
                    <span>Facilities</span>
                  </div>
                </div>
              </div>

              <div className="rd-facility-legend">
                <div><i className="facility-one" /><span>Gym</span><strong>40%</strong></div>
                <div><i className="facility-two" /><span>Pool</span><strong>25%</strong></div>
                <div><i className="facility-three" /><span>Club</span><strong>20%</strong></div>
                <div><i className="facility-four" /><span>Hall</span><strong>15%</strong></div>
              </div>
            </div>

          </section>

          {/* LOWER PANELS */}
          <section className="rd-bottom-grid">

            <div className="rd-panel rd-activity-panel">
              <div className="rd-panel-heading">
                <div>
                  <h3>Recent Activities</h3>
                  <p>Latest updates from your community</p>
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
                        <span>{activity.time}</span>
                      </div>
                      {index === 0 && (
                        <CheckCircle2 className="rd-activity-check" size={17} />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* MONTHLY OVERVIEW */}
            <div className="rd-panel rd-monthly-panel">
              <div className="rd-panel-heading">
                <div>
                  <h3>Monthly Overview</h3>
                  <p>Revenue and expenses trend</p>
                </div>
                <span className="rd-small-menu">•••</span>
              </div>

              <div className="rd-line-legend">
                <span><i className="revenue-dot" /> Revenue</span>
                <span><i className="expense-dot" /> Expenses</span>
              </div>

              <div className="rd-line-chart">
                <div className="rd-line-y-axis">
                  <span>200</span>
                  <span>150</span>
                  <span>100</span>
                  <span>50</span>
                  <span>0</span>
                </div>

                <svg viewBox="0 0 500 190" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#16A47B" stopOpacity=".22" />
                      <stop offset="100%" stopColor="#16A47B" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  <path className="rd-line-grid" d="M0 15 H500 M0 55 H500 M0 95 H500 M0 135 H500 M0 175 H500" />

                  <path
                    className="rd-revenue-area"
                    d="M0 145 L70 105 L140 120 L210 75 L280 30 L350 75 L420 95 L500 30 L500 175 L0 175 Z"
                  />

                  <path
                    className="rd-revenue-line"
                    d="M0 145 L70 105 L140 120 L210 75 L280 30 L350 75 L420 95 L500 30"
                  />

                  <path
                    className="rd-expense-line"
                    d="M0 165 L70 135 L140 140 L210 100 L280 110 L350 80 L420 135 L500 95"
                  />
                </svg>
              </div>

              <div className="rd-line-months">
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'].map((month) => (
                  <span key={month}>{month}</span>
                ))}
              </div>
            </div>

          </section>

          {/* NOTICE */}
          <section className="rd-notice-panel" id="notices">
            <div className="rd-notice-icon">
              <Megaphone size={21} />
            </div>
            <div className="rd-notice-content">
              <span>COMMUNITY NOTICE</span>
              <h3>Monthly society meeting</h3>
              <p>Stay informed about the latest community announcements and updates.</p>
            </div>
            <ArrowUpRight size={20} className="rd-notice-arrow" />
          </section>

          <footer className="rd-footer">
            <span>© 2026 NivaasConnect</span>
            <span>Community · Care · Together</span>
          </footer>

        </div>
      </main>
    </div>
  )
}

export default ResidentDashboard
