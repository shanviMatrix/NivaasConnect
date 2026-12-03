import { Navigate, Route, Routes } from 'react-router'
import { ROLES } from './auth/roles'
import { useAuth } from './auth/useAuth'
import AdminDashboard from './pages/admin/AdminDashboard'
import LandingPage from './pages/landing/LandingPage'
import LoginPage from './pages/login/LoginPage'
import ResidentDashboard from './pages/resident/ResidentDashboard'
import SecurityDashboard from './pages/security/SecurityDashboard'
import { PATHS } from './routes/paths'
import { RequireRole } from './routes/RequireRole'

function App() {
  // After logout, RequireRole sees there is no user and redirects to /login.
  const { logout } = useAuth()

  return (
    <Routes>
      <Route path={PATHS.HOME} element={<LandingPage />} />
      <Route path={PATHS.LOGIN} element={<LoginPage />} />

      {/* :section is the open sidebar page, e.g. /admin/residents */}
      <Route
        path={`${PATHS.ADMIN}/:section?`}
        element={
          <RequireRole role={ROLES.ADMIN}>
            <AdminDashboard onLogout={logout} />
          </RequireRole>
        }
      />
      <Route
        path={`${PATHS.RESIDENT}/:section?`}
        element={
          <RequireRole role={ROLES.RESIDENT}>
            <ResidentDashboard onLogout={logout} />
          </RequireRole>
        }
      />
      <Route
        path={PATHS.SECURITY}
        element={
          <RequireRole role={ROLES.SECURITY}>
            <SecurityDashboard onLogout={logout} />
          </RequireRole>
        }
      />

      <Route path="*" element={<Navigate to={PATHS.HOME} replace />} />
    </Routes>
  )
}

export default App
