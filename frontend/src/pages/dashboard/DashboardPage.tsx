import { useAuth } from '@/contexts/AuthContext'

export function DashboardPage() {
  const { user } = useAuth()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-muted-foreground">
          Here's an overview of your recruitment pipeline
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Applications', value: '0', color: 'bg-blue-500' },
          { label: 'New Applications', value: '0', color: 'bg-green-500' },
          { label: 'Interviews Scheduled', value: '0', color: 'bg-purple-500' },
          { label: 'Hired', value: '0', color: 'bg-emerald-500' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border bg-card p-6 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className={`h-12 w-12 rounded-lg ${stat.color}`} />
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </p>
                <p className="text-3xl font-bold">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border bg-card p-6">
        <h2 className="mb-4 text-xl font-semibold">Getting Started</h2>
        <p className="text-muted-foreground">
          The ATS system has been successfully initialized. Start by:
        </p>
        <ul className="mt-4 space-y-2 text-muted-foreground">
          <li>• Creating job positions in the Job Positions section</li>
          <li>• Reviewing email templates for candidate communication</li>
          <li>• Accepting applications through the public portal at /apply</li>
        </ul>
      </div>
    </div>
  )
}
