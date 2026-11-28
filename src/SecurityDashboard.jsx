
import { useMemo, useState } from 'react'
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
  ArrowUpRight,
  ClipboardList,
  CheckCircle2,
  Clock3,
  Phone,
  Car,
  CalendarDays,
  X,
  Filter
} from 'lucide-react'

const getCurrentDate = () => new Date().toLocaleDateString('en-IN')

const getCurrentTime = () =>
  new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  })

function SecurityDashboard({ onLogout }) {
  const [visitors, setVisitors] = useState([
    {
      id: 1001,
      name: 'Rahul Sharma',
      phone: '9876543210',
      flat: 'A-204',
      purpose: 'Personal Visit',
      vehicle: 'PB11AB1234',
      entry: '09:30 AM',
      entryDate: getCurrentDate(),
      exit: '',
      exitDate: '',
      status: 'Inside'
    },
    {
      id: 1002,
      name: 'Amit Kumar',
      phone: '9876543211',
      flat: 'B-103',
      purpose: 'Delivery',
      vehicle: 'No Vehicle',
      entry: '10:15 AM',
      entryDate: getCurrentDate(),
      exit: '',
      exitDate: '',
      status: 'Inside'
    },
    {
      id: 1003,
      name: 'Neha Verma',
      phone: '9876543212',
      flat: 'C-301',
      purpose: 'Guest',
      vehicle: 'PB11CD4567',
      entry: '08:45 AM',
      entryDate: getCurrentDate(),
      exit: '09:30 AM',
      exitDate: getCurrentDate(),
      status: 'Exited'
    }
  ])

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [flat, setFlat] = useState('')
  const [purpose, setPurpose] = useState('Personal Visit')
  const [vehicle, setVehicle] = useState('')
  const [message, setMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [activeSection, setActiveSection] = useState('Dashboard')

  const insideCount = visitors.filter(v => v.status === 'Inside').length
  const exitedCount = visitors.filter(v => v.status === 'Exited').length

  const filteredVisitors = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()

    return visitors.filter(visitor => {
      const matchesSearch =
        visitor.name.toLowerCase().includes(query) ||
        visitor.phone.includes(query) ||
        visitor.flat.toLowerCase().includes(query) ||
        visitor.purpose.toLowerCase().includes(query) ||
        visitor.vehicle.toLowerCase().includes(query)

      const matchesFilter =
        activeFilter === 'All' || visitor.status === activeFilter

      return matchesSearch && matchesFilter
    })
  }, [visitors, searchQuery, activeFilter])

  const handleEntry = (e) => {
    e.preventDefault()

    if (!name.trim() || !phone.trim() || !flat.trim()) {
      setMessage('Please fill in all required fields.')
      return
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setMessage('Please enter a valid 10-digit Indian mobile number.')
      return
    }

    const newVisitor = {
      id: Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      flat: flat.trim().toUpperCase(),
      purpose,
      vehicle: vehicle.trim().toUpperCase() || 'No Vehicle',
      entry: getCurrentTime(),
      entryDate: getCurrentDate(),
      exit: '',
      exitDate: '',
      status: 'Inside'
    }

    setVisitors(previous => [newVisitor, ...previous])

    setName('')
    setPhone('')
    setFlat('')
    setPurpose('Personal Visit')
    setVehicle('')
    setMessage('Visitor entry registered successfully!')
    setSearchQuery('')
    setActiveFilter('All')
  }

  const handleExit = (id) => {
    setVisitors(previous =>
      previous.map(visitor =>
        visitor.id === id
          ? {
              ...visitor,
              status: 'Exited',
              exit: getCurrentTime(),
              exitDate: getCurrentDate()
            }
          : visitor
      )
    )

    setMessage('Visitor exit recorded successfully!')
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
            <div className="security-avatar">G</div>
            <div>
              <strong>Security Guard</strong>
              <span>Gate Management</span>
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

            <button className="security-notification" type="button">
              <Bell size={21} />
              <span></span>
            </button>

            <div className="security-top-avatar">G</div>
          </div>
        </header>

        <section className="security-welcome">
          <div className="security-welcome-content">
            <span className="security-welcome-label">
              <span className="security-welcome-dot"></span>
              GATE OPERATIONS
            </span>

            <h2>Welcome, Security Team!</h2>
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
              <strong>Gate 01</strong>
              <span>Security Desk</span>
            </div>
            <span className="security-gate-status">Active</span>
          </div>
        </section>

        <section className="security-stats">

          <div className="security-stat-card inside-card">
            <div className="security-stat-heading">
              <span>Currently Inside</span>
              <div className="security-stat-icon">
                <Users size={23} />
              </div>
            </div>
            <h2>{insideCount}</h2>
            <p>
              <span className="security-stat-indicator green"></span>
              Active visitor entries
            </p>
          </div>

          <div className="security-stat-card total-card">
            <div className="security-stat-heading">
              <span>Total Visitor Records</span>
              <div className="security-stat-icon">
                <ClipboardList size={23} />
              </div>
            </div>
            <h2>{visitors.length}</h2>
            <p>
              <ArrowUpRight size={16} />
              All recorded entries
            </p>
          </div>

          <div className="security-stat-card exited-card">
            <div className="security-stat-heading">
              <span>Visitors Exited</span>
              <div className="security-stat-icon">
                <UserCheck size={23} />
              </div>
            </div>
            <h2>{exitedCount}</h2>
            <p>
              <CheckCircle2 size={16} />
              Completed visits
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
                placeholder="Enter visitor's full name"
                value={name}
                onChange={e => {
                  setName(e.target.value)
                  setMessage('')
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
                  setMessage('')
                }}
              />
            </div>

            <div className="security-form-field">
              <label htmlFor="visitor-flat">Flat Number *</label>
              <input
                id="visitor-flat"
                type="text"
                placeholder="Example: A-204"
                value={flat}
                onChange={e => {
                  setFlat(e.target.value)
                  setMessage('')
                }}
              />
            </div>

            <div className="security-form-field">
              <label htmlFor="visitor-purpose">Purpose of Visit</label>
              <select
                id="visitor-purpose"
                value={purpose}
                onChange={e => setPurpose(e.target.value)}
              >
                <option>Personal Visit</option>
                <option>Delivery</option>
                <option>Maintenance Work</option>
                <option>Guest</option>
                <option>Other</option>
              </select>
            </div>

            <div className="security-form-field">
              <label htmlFor="visitor-vehicle">Vehicle Number</label>
              <input
                id="visitor-vehicle"
                type="text"
                placeholder="Example: PB11AB1234 (optional)"
                value={vehicle}
                onChange={e => setVehicle(e.target.value)}
              />
            </div>

            <button type="submit" className="security-register-btn">
              <UserPlus size={19} />
              Register Visitor Entry
            </button>
          </form>

          {message && (
            <p
              className={`security-message ${
                message.includes('successfully') ? 'success' : 'error'
              }`}
              role="status"
            >
              {message}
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
                Monitor current visitors and review completed visits.
              </p>
            </div>

            <div className="security-live-label">
              <span></span>
              Live Session Records
            </div>
          </div>

          <div className="security-filter-bar">
            <div className="security-filter-title">
              <Filter size={17} />
              Filter records
            </div>

            {['All', 'Inside', 'Exited'].map(filter => (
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
              <strong>{visitors.length}</strong> records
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
                  <th>FLAT / PURPOSE</th>
                  <th>VEHICLE</th>
                  <th>ENTRY TIME</th>
                  <th>EXIT TIME</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredVisitors.length > 0 ? (
                  filteredVisitors.map(visitor => (
                    <tr key={visitor.id}>
                      <td>
                        <div className="security-visitor-name">
                          <div className="security-visitor-avatar">
                            {visitor.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="security-visitor-details">
                            <strong>{visitor.name}</strong>
                            <span>Visitor ID: #{visitor.id}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="security-entry-time">
                          <Phone size={14} />
                          {visitor.phone}
                        </span>
                      </td>

                      <td>
                        <strong>{visitor.flat}</strong>
                        <div className="security-table-subtext">
                          {visitor.purpose}
                        </div>
                      </td>

                      <td>{visitor.vehicle}</td>

                      <td>
                        <span className="security-entry-time">
                          <Clock3 size={14} />
                          {visitor.entry}
                        </span>
                        <div className="security-table-subtext">
                          {visitor.entryDate}
                        </div>
                      </td>

                      <td>
                        {visitor.exit ? (
                          <>
                            <span className="security-entry-time">
                              <Clock3 size={14} />
                              {visitor.exit}
                            </span>
                            <div className="security-table-subtext">
                              {visitor.exitDate}
                            </div>
                          </>
                        ) : '—'}
                      </td>

                      <td>
                        <span
                          className={
                            visitor.status === 'Inside'
                              ? 'security-status-inside'
                              : 'security-status-exited'
                          }
                        >
                          <span></span>
                          {visitor.status}
                        </span>
                      </td>

                      <td>
                        {visitor.status === 'Inside' ? (
                          <button
                            type="button"
                            className="security-exit-btn"
                            onClick={() => handleExit(visitor.id)}
                          >
                            Mark Exit
                          </button>
                        ) : (
                          <span className="security-completed">
                            <CheckCircle2 size={15} />
                            Completed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="security-empty-state">
                      <Search size={25} />
                      <strong>No matching visitor records</strong>
                      <span>
                        Try another search or change the selected filter.
                      </span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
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
