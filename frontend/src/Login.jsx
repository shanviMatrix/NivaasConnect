
import { useState } from 'react'
import {
  House,
  Users,
  ShieldCheck,
  CreditCard,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight
} from 'lucide-react'
import './Login.css'

function Login({ onBack, onLogin }) {
  const [role, setRole] = useState('Resident')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')

  const roles = [
    { name: 'Resident', icon: House },
    { name: 'Admin', icon: Users },
    { name: 'Security Guard', icon: ShieldCheck }
  ]

  const handleLogin = (e) => {
    e.preventDefault()

    if (!email.trim() || !password.trim()) {
      setMessage('Please enter your email and password.')
      return
    }

    setMessage('')
    onLogin(role)
  }

  return (
    <div className="login-page">

      <header className="login-header">
        <button className="login-brand" onClick={onBack}>
          <span className="login-brand-icon">
            <House size={48} strokeWidth={1.8} />
          </span>
          <span>
            <strong>NivaasConnect</strong>
            <small>Community • Care • Together</small>
          </span>
        </button>

        <button className="login-back-btn" onClick={onBack}>
          <ArrowLeft size={17} />
          Back to Home
        </button>
      </header>

      <main className="login-main">

        <section className="login-hero">
          <div className="login-hero-content">

            <span className="login-eyebrow">
              YOUR COMMUNITY, CONNECTED
            </span>

            <h1>
              Welcome to a
              <span> better way </span>
              of living.
            </h1>

            <p className="login-description">
              One platform to manage your neighbourhood,
              simplify everyday tasks and bring your
              community closer.
            </p>

            <div className="login-feature-grid">

              <div className="login-feature">
                <span className="login-feature-icon">
                  <Users size={39} />
                </span>
                <p>Smart<br />Community<br />Management</p>
              </div>

              <div className="login-feature">
                <span className="login-feature-icon">
                  <ShieldCheck size={39} />
                </span>
                <p>Secure Visitor<br />Management</p>
              </div>

              <div className="login-feature">
                <span className="login-feature-icon">
                  <CreditCard size={39} />
                </span>
                <p>Seamless<br />Maintenance<br />Payments</p>
              </div>

            </div>
          </div>
        </section>

        <section className="login-form-section">
          <div className="login-form-card">

            <div className="login-form-heading">
              <span className="login-form-eyebrow">
                ACCOUNT ACCESS
              </span>
              <h2>Sign in</h2>
              <p>Enter your credentials to continue.</p>
            </div>

            <form onSubmit={handleLogin}>

              <div className="login-role-selector">
                {roles.map((item) => {
                  const Icon = item.icon

                  return (
                    <button
                      key={item.name}
                      type="button"
                      className={`login-role-option ${
                        role === item.name ? 'selected' : ''
                      }`}
                      onClick={() => setRole(item.name)}
                    >
                      <Icon size={25} />
                      <span>{item.name}</span>
                    </button>
                  )
                })}
              </div>

              <label htmlFor="login-email">
                <Mail size={21} />
                Email Address
              </label>

              <input
                id="login-email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label htmlFor="login-password">
                <LockKeyhole size={21} />
                Password
              </label>

              <div className="login-password-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
                </button>
              </div>

              <div className="login-forgot-row">
                <button
                  type="button"
                  onClick={() => setMessage(
                    'Password reset is not configured yet. Please contact your society administrator.'
                  )}
                >
                  Forgot password?
                </button>
              </div>

              <button type="submit" className="login-submit-btn">
                <span>Sign In</span>
                <ArrowRight size={22} />
              </button>

              {message && (
                <p className="login-message">{message}</p>
              )}

            </form>

            <div className="login-or-divider">
              <span></span>
              <p>or</p>
              <span></span>
            </div>

            <button
              type="button"
              className="login-google-btn"
              onClick={() => setMessage(
                'Google sign-in is not connected yet.'
              )}
            >
              <span className="google-letter">G</span>
              Continue with Google
            </button>

            <div className="login-secure-note">
              <ShieldCheck size={19} />
              <span>Secure Community Access</span>
            </div>

          </div>
        </section>

      </main>

      <footer className="login-footer">
        <span></span>
        <p>© 2026 NivaasConnect. All rights reserved.</p>
        <span></span>
      </footer>

    </div>
  )
}

export default Login
