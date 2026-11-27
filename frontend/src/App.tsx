import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { PublicRoute } from './components/PublicRoute'
import { UserRole } from './types'

// Layouts
import { DashboardLayout } from './layouts/DashboardLayout'
import { PublicLayout } from './layouts/PublicLayout'

// Public pages
import { LoginPage } from './pages/auth/LoginPage'
import { ApplyPage } from './pages/public/ApplyPage'

// Dashboard pages
import { DashboardPage } from './pages/dashboard/DashboardPage'
import { ApplicationsPage } from './pages/applications/ApplicationsPage'
import { ApplicationDetailPage } from './pages/applications/ApplicationDetailPage'
import { InterviewsPage } from './pages/interviews/InterviewsPage'
import { JobPositionsPage } from './pages/jobs/JobPositionsPage'
import { EmailTemplatesPage } from './pages/email-templates/EmailTemplatesPage'
import { UsersPage } from './pages/users/UsersPage'
import { SettingsPage } from './pages/settings/SettingsPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route element={<PublicLayout />}>
            <Route path="/apply" element={<ApplyPage />} />
            <Route path="/apply/:jobId" element={<ApplyPage />} />
          </Route>

          {/* Auth routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

          {/* Protected dashboard routes */}
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route
              path="/applications"
              element={
                <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.RECRUITER]}>
                  <ApplicationsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/applications/:id" element={<ApplicationDetailPage />} />
            <Route path="/interviews" element={<InterviewsPage />} />
            <Route
              path="/jobs"
              element={
                <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.RECRUITER]}>
                  <JobPositionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/email-templates"
              element={
                <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.RECRUITER]}>
                  <EmailTemplatesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                  <UsersPage />
                </ProtectedRoute>
              }
            />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        <Toaster position="top-right" richColors />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
