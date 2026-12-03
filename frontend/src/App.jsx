
import { useState } from 'react'
import {
  ArrowRight,
  ShieldCheck,
  Users,
  CreditCard,
  ClipboardList,
  CalendarDays,
  Megaphone,
  Building2,
  CheckCircle2,
  Menu,
  X
} from 'lucide-react'

import './App.css'
import Login from './Login'
import ResidentDashboard from './ResidentDashboard'
import AdminDashboard from './AdminDashboard'
import SecurityDashboard from './SecurityDashboard'

const services = [
  {
    icon: Users,
    title: 'Resident Management',
    description: 'Manage residents, flats and community information with ease.',
    color: 'green'
  },
  {
    icon: ShieldCheck,
    title: 'Visitor Management',
    description: 'Keep your neighbourhood safe with smart visitor tracking.',
    color: 'amber'
  },
  {
    icon: CreditCard,
    title: 'Maintenance Payments',
    description: 'View monthly bills, manage dues and track payment history.',
    color: 'terracotta'
  },
  {
    icon: ClipboardList,
    title: 'Complaints',
    description: 'Raise complaints and follow their resolution in real time.',
    color: 'green'
  },
  {
    icon: CalendarDays,
    title: 'Facility Booking',
    description: 'Reserve community spaces and manage your bookings easily.',
    color: 'amber'
  },
  {
    icon: Megaphone,
    title: 'Notices & Events',
    description: 'Never miss important society updates and community events.',
    color: 'terracotta'
  }
]

function App() {
  const [showLogin, setShowLogin] = useState(false)
  const [showResidentDashboard, setShowResidentDashboard] = useState(false)
  const [showAdminDashboard, setShowAdminDashboard] = useState(false)
  const [showSecurityDashboard, setShowSecurityDashboard] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const openLogin = () => {
    setMenuOpen(false)
    setShowLogin(true)
  }

  if (showAdminDashboard) {
    return <AdminDashboard onLogout={() => {
      localStorage.removeItem('nivaas_access_token')
      setShowAdminDashboard(false)
      setShowLogin(true)
    }} />
  }

  if (showSecurityDashboard) {
    return <SecurityDashboard onLogout={() => {
      localStorage.removeItem('nivaas_access_token')
      setShowSecurityDashboard(false)
      setShowLogin(true)
    }} />
  }

  if (showResidentDashboard) {
    return <ResidentDashboard onLogout={() => {
      localStorage.removeItem('nivaas_access_token')
      setShowResidentDashboard(false)
      setShowLogin(true)
    }} />
  }

  if (showLogin) {
    return (
      <Login
        onBack={() => setShowLogin(false)}
        onLogin={(user) => {
          setShowLogin(false)

          if (user.role === 'Admin') setShowAdminDashboard(true)
          else if (user.role === 'Resident') setShowResidentDashboard(true)
          else if (user.role === 'Security') setShowSecurityDashboard(true)
        }}
      />
    )
  }

  return (
    <main className="website">

      {/* NAVBAR */}
      <nav className="navbar">
        <a href="#home" className="logo">
          <Building2 size={32} />
          <span>
            <strong>NivaasConnect</strong>
            <small>COMMUNITY · CARE · TOGETHER</small>
          </span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About Us</a>
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <button className="mobile-login" onClick={openLogin}>
            Login <ArrowRight size={16} />
          </button>
        </div>

        <button className="login-btn" onClick={openLogin}>
          Login <ArrowRight size={16} />
        </button>
      </nav>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-copy">
          <span className="hero-kicker">
            A SMARTER COMMUNITY LIVING
          </span>

          <h1>
            A smarter, safer and
            <br />
            more <em>connected</em>
            <br />
            neighbourhood.
          </h1>

          <p className="hero-description">
            Your entire society, beautifully connected in one place.
            Manage residents, welcome visitors, handle maintenance
            and build a stronger community together.
          </p>

          <div className="hero-actions">
            <a className="primary-btn" href="#features">
              Explore Features <ArrowRight size={17} />
            </a>

            <a className="secondary-btn" href="#about">
              Discover More
            </a>
          </div>

          <div className="hero-trust">
            <ShieldCheck size={19} />
            Designed for safer and happier communities
          </div>
        </div>

        <div className="hero-photo-wrap">
          <img
            src="/community-hero.jpg"
            alt="Beautiful modern apartment courtyard"
            className="hero-photo"
          />
        </div>
      </section>

      {/* SERVICES */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-label">OUR SERVICES</span>
          <h2>Everything your society needs.</h2>
          <p>
            Smart solutions that make everyday community living easier.
          </p>
        </div>

        <div className="feature-grid">
          {services.map(({ icon: Icon, title, description, color }) => (
            <article className="feature-card" key={title}>
              <div className={`feature-icon ${color}`}>
                <Icon size={25} />
              </div>

              <h3>{title}</h3>
              <p>{description}</p>

              <span className="feature-arrow">
                <ArrowRight size={16} />
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section className="about-section" id="about">
        <div className="about-photo-wrap">
          <img
            src="/community-family.jpg"
            alt="Family enjoying their residential community"
            className="about-photo"
          />
        </div>

        <div className="about-copy">
          <span className="section-label">ABOUT NIVAASCONNECT</span>

          <h2>
            More than a society platform.
            <br />
            A better way to live together.
          </h2>

          <p>
            NivaasConnect brings essential society management
            services together in one convenient digital space.
          </p>

          <ul>
            <li><CheckCircle2 /> Easy community management</li>
            <li><CheckCircle2 /> Better communication and transparency</li>
            <li><CheckCircle2 /> Convenient everyday services</li>
          </ul>

          <button className="about-button" onClick={openLogin}>
            Get Started <ArrowRight size={17} />
          </button>
        </div>

        <div className="better-together">
          <Building2 size={65} />
          <h3>Better<br />Together</h3>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-strip">
        <div className="cta-icon">
          <Users size={42} />
        </div>

        <div className="cta-copy">
          <span>YOUR COMMUNITY STARTS HERE</span>
          <h2>Let's make neighbourhood living better.</h2>
          <p>
            Bring your society closer with one simple, connected platform.
          </p>
        </div>

        <button className="cta-button" onClick={openLogin}>
          Enter NivaasConnect <ArrowRight size={17} />
        </button>
      </section>

      {/* FOOTER */}
      <footer className="footer" id="contact">
        <div className="footer-brand">
          <a href="#home" className="footer-logo">
            <Building2 size={35} />
            <span>
              <strong>NivaasConnect</strong>
              <small>COMMUNITY · CARE · TOGETHER</small>
            </span>
          </a>
        </div>

        <div className="footer-links">
          <h3>Explore</h3>
          <a href="#home">Home</a>
          <a href="#about">About Us</a>
          <a href="#features">Our Services</a>
        </div>

        <div className="footer-links">
          <h3>Get Started</h3>
          <button onClick={openLogin}>Login to your account</button>
          <a href="mailto:hello@nivaasconnect.in">Contact</a>
        </div>

        <div className="footer-note">
          <span>© 2026 NivaasConnect. All rights reserved.</span>
          <small>Built for better community living.</small>
        </div>
      </footer>

    </main>
  )
}

export default App
