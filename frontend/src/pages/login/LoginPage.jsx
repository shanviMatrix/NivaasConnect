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
import { Navigate, useLocation, useNavigate } from 'react-router'
import { ROLE_LABELS, ROLES } from '../../auth/roles'
import { useAuth } from '../../auth/useAuth'
import { getPostLoginPath, PATHS } from '../../routes/paths'
import { FullPageLoader } from '../../routes/RequireRole'
import RegistrationForm from './RegistrationForm'
import './LoginPage.css'

const ROLE_OPTIONS = [
  { role: ROLES.RESIDENT, icon: House },
  { role: ROLES.ADMIN, icon: Users },
  { role: ROLES.SECURITY, icon: ShieldCheck }
]

// No navigate() after login: once `user` is set, this page redirects itself
// (see the <Navigate> below), which also covers visiting /login while signed in.
function LoginPage() {
  const { user, isCheckingSession, login, sessionMessage } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [role, setRole] = useState(ROLES.RESIDENT)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState(sessionMessage)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showRegistration, setShowRegistration] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    if (!username.trim() || !password.trim()) {
      setMessage('Please enter your username and password.')
      return
    }

    setMessage('')
    setIsSubmitting(true)

    try {
      await login(username.trim(), password, { expectedRole: role })
    } catch (error) {
      setMessage(error.message)
      setIsSubmitting(false)
    }
  }

  const goHome = () => navigate(PATHS.HOME)

  // Avoid flashing the form for a user whose session is about to be restored.
  if (isCheckingSession) return <FullPageLoader />

  if (user) {
    return <Navigate to={getPostLoginPath(user, location.state?.from)} replace />
  }

  return (
    <div className="login-page">

      <header className="login-header">
        <button className="login-brand" onClick={goHome}>
          <span className="login-brand-icon">
            <House size={48} strokeWidth={1.8} />
          </span>
          <span>
            <strong>NivaasConnect</strong>
            <small>Community • Care • Together</small>
          </span>
        </button>

        <button className="login-back-btn" onClick={goHome}>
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
                {ROLE_OPTIONS.map((item) => {
                  const Icon = item.icon

                  return (
                    <button
                      key={item.role}
                      type="button"
                      className={`login-role-option ${
                        role === item.role ? 'selected' : ''
                      }`}
                      onClick={() => setRole(item.role)}
                    >
                      <Icon size={25} />
                      <span>{ROLE_LABELS[item.role]}</span>
                    </button>
                  )
                })}
              </div>

              <label htmlFor="login-username">
                <Mail size={21} />
                Username
              </label>

              <input
                id="login-username"
                type="text"
                autoComplete="username"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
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
                  autoComplete="current-password"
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

              <button
                type="submit"
                className="login-submit-btn"
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? 'Signing in…' : 'Sign In'}</span>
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


            <button
              type="button"
              className="login-submit-btn"
              style={{ marginTop: 16, justifyContent: 'center' }}
              onClick={() => { setShowRegistration(!showRegistration); setMessage('') }}
            >
              {showRegistration ? 'Close Registration' : 'Create Resident Account'}
            </button>

            {showRegistration && (
              <RegistrationForm
                onSubmitted={() => {
                  setMessage('Request submitted! Please wait for Admin approval.')
                  setShowRegistration(false)
                }}
              />
            )}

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

export default LoginPage
