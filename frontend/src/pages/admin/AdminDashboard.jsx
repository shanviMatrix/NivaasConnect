import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { PATHS, toSlug } from '../../routes/paths'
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
  ChartNoAxesCombined,
  Settings,
  Bell,
  Search,
  ArrowUpRight,
  ArrowDownRight,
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

function AdminDashboard({ onLogout }) {
    // The open page lives in the URL (e.g. /admin/residents), so refresh and
    // the browser back button keep the admin on the same page.
    const { section } = useParams()
    const navigate = useNavigate()
    const activePage = section
      ? SECTION_LABELS.find(label => toSlug(label) === section)
      : 'Dashboard'
    const setActivePage = (label) =>
      navigate(label === 'Dashboard' ? PATHS.ADMIN : `${PATHS.ADMIN}/${toSlug(label)}`)
    const [records, setRecords] = useState(() =>
  Object.fromEntries(
    Object.entries(pageData).map(([pageName, page]) => [
      pageName,
      page.rows
    ])
  )
)
const totalResidents = (records['Residents'] || []).length

const totalFlats = (records['Apartments'] || []).length
const occupiedFlats = (records['Apartments'] || []).filter(
  row => row[5] === 'Occupied'
).length

const vacantFlats = totalFlats - occupiedFlats

const occupancyRate = totalFlats > 0
  ? Math.round((occupiedFlats / totalFlats) * 100)
  : 0

const vacancyRate = totalFlats > 0
  ? 100 - occupancyRate
  : 0

const pendingComplaints = (records['Complaints'] || []).filter(
  row => row[row.length - 1] === 'Pending'
).length

const totalVisitors = (records['Visitor Logs'] || []).filter(
  row => row[5] === 'Inside'
).length
const successfulPayments = (records['Payments'] || []).filter(
  row => row[5] === 'Success'
)

const totalCollection = successfulPayments.reduce(
  (total, row) => total + Number(row[2].replace(/[₹,]/g, '')),
  0
)

const pendingPayments = (records['Payments'] || []).filter(
  row => row[5] === 'Pending'
).length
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
  const complaints = (records['Complaints'] || []).map(row => ({
  id: row[0],
  resident: row[1],
  category: row[2],
  title: row[3],
  assignedTo: row[4],
  status: row[5]
}))


const activities = [
  ...(records['Payments'] || [])
    .filter(row => row[5] === 'Success')
    .slice(-2)
    .reverse()
    .map(row => ({
      icon: Wallet,
      title: 'Maintenance payment received',
      detail: `${row[1]} · ${row[2]}`,
      time: row[3],
      color: 'green'
    })),

  ...(records['Residents'] || [])
    .slice(-2)
    .reverse()
    .map(row => ({
      icon: Users,
      title: 'Resident registered',
      detail: row[0],
      time: 'Resident record',
      color: 'blue'
    })),

  ...(records['Complaints'] || [])
    .slice(-2)
    .reverse()
    .map(row => ({
      icon: MessageSquare,
      title: 'Complaint submitted',
      detail: `${row[1]} · ${row[2]}`,
      time: row[0],
      color: 'amber'
    })),

...(records['Visitor Logs'] || [])
  .slice(-2)
  .reverse()
  .map(row => ({
    icon: Car,
    title: 'Visitor entry recorded',
    detail: `${row[0]} · ${row[1]} · ${row[2]}`,
    time: `${row[3]} · ${row[5]}`,
    color: 'brown'
  }))
].slice(0, 8)


 
const collection = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map(month => {
  const monthNumber = {
    Jun: '06',
    Jul: '07',
    Aug: '08',
    Sep: '09',
    Oct: '10',
    Nov: '11'
  }[month]

  const amount = (records['Payments'] || [])
    .filter(row => {
      const dateParts = row[3].split(' ')
      return dateParts[1] === month
    })
    .filter(row => row[5] === 'Success')
    .reduce(
      (total, row) => total + Number(row[2].replace(/[₹,]/g, '')),
      0
    )

  return { month, amount: amount / 1000 }
})

  // Unknown section in the URL (e.g. /admin/typo): go back to the overview.
  if (!activePage) return <Navigate to={PATHS.ADMIN} replace />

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

  <div className="admin-menu-label">OVERVIEW</div>

  {menuItems.slice(0, 1).map((item) => {
    const Icon = item.icon

    return (
      <a
        key={item.label}
        href="#overview"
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

  <div className="admin-menu-label">SOCIETY MANAGEMENT</div>

  {menuItems.slice(1, 5).map((item) => {
    const Icon = item.icon

    return (
      <a
        key={item.label}
        href="#"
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

  <div className="admin-menu-label">OPERATIONS</div>

  {menuItems.slice(5, 9).map((item) => {
    const Icon = item.icon

    return (
      <a
        key={item.label}
        href="#"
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

  <div className="admin-menu-label">COMMUNITY</div>

  {menuItems.slice(9).map((item) => {
    const Icon = item.icon

    return (
      <a
        key={item.label}
        href="#"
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

</nav>

        <div className="admin-sidebar-bottom">
          <a href="#settings">
            <Settings size={19} /> Settings
          </a>

          <div className="admin-sidebar-profile">
            <div className="admin-avatar">A</div>
            <div className="admin-profile-info">
              <strong>Society Admin</strong>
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
            <h2>Administration Overview</h2>
          </div>

          <div className="admin-topbar-actions">
            <div className="admin-search">
              <Search size={17} />
              <input type="text" placeholder="Search anything..." />
            </div>

            <button className="admin-notification" aria-label="Notifications">
              <Bell size={19} />
              <span></span>
            </button>

            <div className="admin-top-profile">
              <div className="admin-avatar">A</div>
            </div>
          </div>
        </header>
        
        {activePage === 'Registration Requests' ? <RegistrationRequests /> : activePage === 'Dashboard' ? (
  <>
    {/* WELCOME */}
    <section className="admin-welcome">
          <div>
            <span className="admin-welcome-label">ADMIN CONTROL PANEL</span>
            <h1>Good Evening, Administrator!</h1>
            <p>Here's what's happening in your community today.</p>
          </div>

          <div className="admin-welcome-date">
            <CalendarDays size={17} />
            <span>November 2026</span>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="admin-stats">

          <div className="admin-stat-card residents-card">
            <div className="admin-stat-top">
              <span>Total Residents</span>
              <div className="admin-stat-icon"><Users size={20} /></div>
            </div>
            <h2>{totalResidents}</h2>
            <div className="admin-stat-bottom">
              <span className="admin-trend positive"><ArrowUpRight size={15} /> 8.2%</span>
              <span>Registered members</span>
            </div>
          </div>

          <div className="admin-stat-card flats-card">
            <div className="admin-stat-top">
              <span>Total Flats</span>
              <div className="admin-stat-icon"><Building2 size={20} /></div>
            </div>
            <h2>{totalFlats}</h2>
            <div className="admin-stat-bottom">
              <span className="admin-trend positive"><ArrowUpRight size={15} /> {occupancyRate}%</span>
              <span>Occupancy rate</span>
            </div>
          </div>

          <div className="admin-stat-card complaints-card">
            <div className="admin-stat-top">
              <span>Pending Complaints</span>
              <div className="admin-stat-icon"><CircleAlert size={20} /></div>
            </div>
            <h2>{pendingComplaints}</h2>
            <div className="admin-stat-bottom">
              <span className="admin-trend warning"><Clock3 size={14} /> Attention</span>
              <span>Require attention</span>
            </div>
          </div>

          <div className="admin-stat-card visitors-card">
            <div className="admin-stat-top">
              <span>Visitors Inside</span>
              <div className="admin-stat-icon"><Car size={20} /></div>
            </div>
            <h2>{totalVisitors}</h2>
            <div className="admin-stat-bottom">
              <span className="admin-trend positive"><Activity size={14} /> Active</span>
              <span>Currently in society</span>
            </div>
          </div>

        </section>

        {/* ANALYTICS */}
        <section className="admin-analytics-grid">

          <div className="admin-panel admin-collection-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Maintenance Collection</h3>
                <p>Monthly collection overview · Last 6 months</p>
              </div>
              <span className="admin-year-tag">2026</span>
            </div>

            <div className="admin-chart">
              <div className="admin-chart-y-axis">
                <span>₹3L</span>
                <span>₹2L</span>
                <span>₹1L</span>
                <span>₹0</span>
              </div>

              <div className="admin-chart-content">
                <div className="admin-chart-gridlines">
                  <span></span><span></span><span></span><span></span>
                </div>

                <div className="admin-bars">
                  {collection.map((item) => (
                    <div className="admin-bar-column" key={item.month}>
                      <span className="admin-bar-value">₹{item.amount.toFixed(1)}k</span>
                      <div
                        className={`admin-bar ${item.month === 'Nov' ? 'highlight' : ''}`}
                        style={{ height: `${Math.min((item.amount / 300) * 100, 100)}%` }}
                      ></div>
                      <span className="admin-bar-month">{item.month}</span>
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
                <p>Society residential status</p>
              </div>
              <MoreHorizontal size={20} />
            </div>

            <div className="admin-donut-wrap">
             <div
  className="admin-donut"
  style={{ '--occupancy-rate': `${occupancyRate}%` }}
>
                <div className="admin-donut-center">
  <strong>{totalFlats}</strong>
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
              <a href="#complaints">View all <ArrowUpRight size={15} /></a>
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
  {complaints.map((item) => (
    <tr key={item.id}>
      <td>
        <strong>{item.title}</strong>
        <span className="admin-complaint-id">{item.id}</span>
      </td>
      <td>{item.resident}</td>
      <td>{item.category}</td>
      <td>
        <span className={`admin-status ${item.status.toLowerCase().replace(' ', '-')}`}>
          {item.status}
        </span>
      </td>
    </tr>
  ))}
</tbody>
              </table>
            </div>
          </div>

          <div className="admin-panel admin-activity-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Recent Activity</h3>
                <p>Latest society updates</p>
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
                      <span>{item.time}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

        </section>

        {/* QUICK OVERVIEW */}
        <section className="admin-quick-overview">
          <div className="admin-quick-card">
            <div className="admin-quick-icon green"><IndianRupee size={20} /></div>
            <div>
              <span>Monthly Collection</span>
              <strong>₹{totalCollection.toLocaleString('en-IN')}</strong>
              <small><CheckCircle2 size={13} /> Collection recorded</small>
            </div>
          </div>

          <div className="admin-quick-card">
            <div className="admin-quick-icon amber"><Clock3 size={20} /></div>
            <div>
              <span>Pending Payments</span>
             <strong>{pendingPayments} Payments</strong>
              <small><CircleAlert size={13} /> Follow-up required</small>
            </div>
          </div>

          <div className="admin-quick-card">
            <div className="admin-quick-icon blue"><Car size={20} /></div>
            <div>
              <span>Total Visitor Entries</span>
              <strong>{(records['Visitor Logs'] || []).length} Entries</strong>
              <small><Activity size={13} /> Activity recorded</small>
            </div>
          </div>
        </section>

        <footer className="admin-footer">
          <span>NivaasConnect · Community • Care • Together</span>
          <span>Society Administration Dashboard</span>
               </footer>

        </>
      ) : (
        <AdminPages
  activePage={activePage}
  records={records}
  setRecords={setRecords}
/>
      )}

      </main>
    </div>
  )
}

export default AdminDashboard
