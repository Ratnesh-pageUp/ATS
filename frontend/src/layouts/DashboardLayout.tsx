import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { UserRole } from '@/types'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  FileText,
  Calendar,
  Briefcase,
  Mail,
  Users,
  Settings,
  LogOut,
  Shield,
  UserCheck,
  UserCog,
} from 'lucide-react'

// Define navigation items with required roles
const navigationItems = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: [UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER]
  },
  {
    name: 'Applications',
    href: '/applications',
    icon: FileText,
    roles: [UserRole.ADMIN, UserRole.RECRUITER]
  },
  {
    name: 'Interviews',
    href: '/interviews',
    icon: Calendar,
    roles: [UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER]
  },
  {
    name: 'Job Positions',
    href: '/jobs',
    icon: Briefcase,
    roles: [UserRole.ADMIN, UserRole.RECRUITER]
  },
  {
    name: 'Email Templates',
    href: '/email-templates',
    icon: Mail,
    roles: [UserRole.ADMIN, UserRole.RECRUITER]
  },
  {
    name: 'Users',
    href: '/users',
    icon: Users,
    roles: [UserRole.ADMIN]
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
    roles: [UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER]
  },
]

// Get user-friendly role label
const getRoleLabel = (role: UserRole) => {
  switch (role) {
    case UserRole.ADMIN:
      return { label: 'Administrator', icon: Shield, color: 'text-red-600 bg-red-50' }
    case UserRole.RECRUITER:
      return { label: 'Recruiter', icon: UserCheck, color: 'text-blue-600 bg-blue-50' }
    case UserRole.INTERVIEWER:
      return { label: 'Interviewer', icon: UserCog, color: 'text-green-600 bg-green-50' }
    default:
      return { label: 'User', icon: UserCog, color: 'text-gray-600 bg-gray-50' }
  }
}

export function DashboardLayout() {
  const location = useLocation()
  const { user, logout } = useAuth()

  // Filter navigation based on user role
  const filteredNavigation = navigationItems.filter(item =>
    item.roles.includes(user?.role as UserRole)
  )

  // Get role information for display
  const roleInfo = user ? getRoleLabel(user.role) : null

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <div className="hidden w-64 flex-col border-r bg-card md:flex">
        <div className="flex h-16 items-center border-b px-6">
          <h1 className="text-xl font-bold">ATS Recruitment</h1>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {filteredNavigation.map((item) => {
            const isActive = location.pathname === item.href ||
              (item.href !== '/dashboard' && location.pathname.startsWith(item.href))
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>
        <div className="border-t p-4">
          <div className="mb-3 flex items-center gap-3 px-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
              {user?.firstName?.[0] || 'U'}
              {user?.lastName?.[0] || ''}
            </div>
            <div className="flex-1 text-sm">
              <p className="font-medium">
                {user?.firstName} {user?.lastName}
              </p>
              {roleInfo && (
                <div className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium mt-1",
                  roleInfo.color
                )}>
                  <roleInfo.icon className="h-3 w-3" />
                  {roleInfo.label}
                </div>
              )}
            </div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center border-b bg-card px-6">
          <h2 className="text-lg font-semibold">
            {filteredNavigation.find((item) =>
              item.href === location.pathname || location.pathname.startsWith(item.href)
            )?.name || 'Dashboard'}
          </h2>
        </header>
        <main className="flex-1 overflow-y-auto bg-background p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
