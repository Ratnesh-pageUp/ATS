import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import {
  Users,
  Briefcase,
  Calendar,
  TrendingUp,
  FileText,
  Loader2,
  ArrowRight,
  Star,
  CheckCircle2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { analyticsApi } from '@/services/analytics'
import { useAuth } from '@/contexts/AuthContext'
import { UserRole } from '@/types'

export function DashboardPage() {
  const { user } = useAuth()
  const isInterviewer = user?.role === UserRole.INTERVIEWER

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats', user?.id],
    queryFn: analyticsApi.getDashboardStats,
  })

  const { data: pipeline, isLoading: pipelineLoading } = useQuery({
    queryKey: ['application-pipeline'],
    queryFn: analyticsApi.getPipeline,
    enabled: !isInterviewer,
  })

  const { data: interviewMetrics } = useQuery({
    queryKey: ['interview-metrics', user?.id],
    queryFn: analyticsApi.getInterviewMetrics,
  })

  const { data: topPositions } = useQuery({
    queryKey: ['top-positions'],
    queryFn: () => analyticsApi.getTopPositions(5),
    enabled: !isInterviewer,
  })

  const { data: recentActivity } = useQuery({
    queryKey: ['recent-activity', user?.id],
    queryFn: () => analyticsApi.getRecentActivity(8),
  })

  const isLoading = statsLoading || (!isInterviewer && pipelineLoading)

  const statusColors: Record<string, string> = {
    NEW: 'bg-blue-500',
    SCREENING: 'bg-yellow-500',
    INTERVIEW_SCHEDULED: 'bg-purple-500',
    OFFERED: 'bg-emerald-500',
    SELECTED: 'bg-green-600',
    REJECTED: 'bg-red-500',
    WITHDRAWN: 'bg-gray-400',
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview of your recruitment pipeline and key metrics
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isInterviewer ? 'Assigned Candidates' : 'Total Applications'}
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.applications.total || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {isInterviewer ? 'in your interview panel' : `+${stats?.applications.recent || 0} in last 7 days`}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {isInterviewer ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed Interviews</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.interviews?.completed ?? interviewMetrics?.completed ?? 0}</div>
                  <p className="text-xs text-muted-foreground">
                    of {stats?.interviews.total || 0} assigned total
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Positions</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.jobPositions.active || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    of {stats?.jobPositions.total || 0} total positions
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isInterviewer ? 'My Upcoming Interviews' : 'Upcoming Interviews'}
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.interviews.upcoming || 0}</div>
                <p className="text-xs text-muted-foreground">next 7 days</p>
              </>
            )}
          </CardContent>
        </Card>

        {isInterviewer ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Feedback Given</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{interviewMetrics?.completionRate || '0%'}</div>
                  <p className="text-xs text-muted-foreground">
                    {interviewMetrics?.averageRatings.overall ? `Avg ${interviewMetrics.averageRatings.overall}★ score` : 'Evaluations submitted'}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hiring Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.applications.hiringRate || '0%'}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats?.timeToHire ? `Avg ${stats.timeToHire} days to hire` : 'No hires yet'}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main Content Grid */}
      <div className={`grid gap-6 ${isInterviewer ? 'grid-cols-1 lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
        {/* Application Pipeline (Admins/Recruiters only) */}
        {!isInterviewer && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Application Pipeline</CardTitle>
              <CardDescription>Current distribution across hiring stages</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex h-40 items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : (
                <div className="space-y-3">
                  {pipeline?.map((stage) => (
                    <div key={stage.status} className="flex items-center gap-3">
                      <div className="w-28 text-xs font-medium truncate">{stage.label}</div>
                      <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            statusColors[stage.status] || 'bg-primary'
                          }`}
                          style={{
                            width: `${
                              stats?.applications.total && stats.applications.total > 0
                                ? Math.max((stage.count / stats.applications.total) * 100, stage.count > 0 ? 4 : 0)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                      <div className="w-10 text-right text-xs font-semibold">{stage.count}</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Top Job Positions (Admins/Recruiters only) */}
        {!isInterviewer && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Top Positions</CardTitle>
                <CardDescription>By applications count</CardDescription>
              </div>
              <Link to="/jobs" className="text-xs text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {topPositions?.map((position) => (
                  <div key={position.id} className="flex items-center justify-between px-6 py-3">
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">{position.title}</p>
                      <p className="text-xs text-muted-foreground">{position.department || 'General'}</p>
                    </div>
                    <Badge variant="secondary">{position.applications} applicants</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Bottom Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Interview Metrics */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">
                {isInterviewer ? 'My Interview Performance' : 'Interview Metrics'}
              </CardTitle>
              <CardDescription>
                {isInterviewer ? 'Your evaluation and interview stats' : 'Performance and feedback summary'}
              </CardDescription>
            </div>
            <Link to="/interviews">
              <Button variant="ghost" size="sm" className="gap-1 text-xs">
                View All <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-2xl font-bold">{interviewMetrics?.total || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {isInterviewer ? 'Assigned Interviews' : 'Total Scheduled'}
                </p>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold">{interviewMetrics?.completed || 0}</div>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
              <div className="space-y-1">
                <div className="text-lg font-semibold">{interviewMetrics?.completionRate || '0%'}</div>
                <p className="text-xs text-muted-foreground">Completion Rate</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span className="text-lg font-semibold">
                    {interviewMetrics?.averageRatings.overall || '-'}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Avg Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
              <CardDescription>
                {isInterviewer ? 'Latest updates on your assigned candidates' : 'Latest updates across all applications'}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {!recentActivity || recentActivity.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">No recent activity</div>
            ) : (
              <div className="divide-y">
                {recentActivity.map((activity) => (
                  <Link
                    key={activity.id}
                    to={`/applications/${activity.candidate.id || activity.candidate.referenceNumber}`}
                    className="flex items-start gap-3 px-6 py-3 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{activity.candidate.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      {format(new Date(activity.createdAt), 'MMM d, h:mm a')}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {isInterviewer ? (
            <>
              <Link to="/interviews">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Calendar className="h-4 w-4" />
                  My Assigned Interviews
                </Button>
              </Link>
              <Link to="/settings">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Users className="h-4 w-4" />
                  Account & Settings
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link to="/jobs">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Briefcase className="h-4 w-4" />
                  Manage Positions
                </Button>
              </Link>
              <Link to="/applications">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <FileText className="h-4 w-4" />
                  View Applications
                </Button>
              </Link>
              <Link to="/interviews">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Calendar className="h-4 w-4" />
                  Schedule Interview
                </Button>
              </Link>
              <Link to="/email-templates">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Users className="h-4 w-4" />
                  Email Templates
                </Button>
              </Link>
              {user?.role === UserRole.ADMIN && (
                <Link to="/users">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Users className="h-4 w-4" />
                    Manage Staff
                  </Button>
                </Link>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
