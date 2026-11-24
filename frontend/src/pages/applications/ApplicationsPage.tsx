import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams, Link } from 'react-router-dom'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  Search,
  Users,
  FileText,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { applicationsApi } from '@/services/applications'
import { jobPositionsApi } from '@/services/jobPositions'
import { ApplicationStatus } from '@/types'

export function ApplicationsPage() {
  const queryClient = useQueryClient()
  const [searchParams] = useSearchParams()

  const initialJobId = searchParams.get('jobPositionId') || ''
  const [jobPositionId, setJobPositionId] = useState<string>(initialJobId)
  const [status, setStatus] = useState<ApplicationStatus | ''>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  // Fetch Stats
  const { data: stats } = useQuery({
    queryKey: ['application-stats'],
    queryFn: () => applicationsApi.getStatistics(),
  })

  // Fetch Job Positions for filter
  const { data: jobPositions } = useQuery({
    queryKey: ['job-positions-filter'],
    queryFn: () => jobPositionsApi.getAll({ limit: 100 }),
  })

  // Fetch Applications
  const { data: appData, isLoading } = useQuery({
    queryKey: ['applications', { status, jobPositionId, search, page }],
    queryFn: () =>
      applicationsApi.getAll({
        status: status || undefined,
        jobPositionId: jobPositionId || undefined,
        search: search || undefined,
        page,
        limit: 15,
      }),
  })

  // Status Update Mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: ApplicationStatus; reason?: string }) =>
      applicationsApi.updateStatus(id, status, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['application-stats'] })
      toast.success('Applicant status updated')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update status')
    },
  })

  const getStatusBadge = (appStatus: ApplicationStatus) => {
    switch (appStatus) {
      case ApplicationStatus.NEW:
        return <Badge variant="info">New</Badge>
      case ApplicationStatus.SCREENING:
        return <Badge variant="warning">Screening</Badge>
      case ApplicationStatus.SELECTED:
        return <Badge variant="success">Selected</Badge>
      case ApplicationStatus.INTERVIEW_SCHEDULED:
        return <Badge variant="default">Interview Scheduled</Badge>
      case ApplicationStatus.REJECTED:
        return <Badge variant="destructive">Rejected</Badge>
      case ApplicationStatus.HIRED:
        return <Badge variant="success">Hired</Badge>
      default:
        return <Badge variant="secondary">{appStatus}</Badge>
    }
  }

  const handleDownloadResume = async (appId: string) => {
    try {
      const res = await applicationsApi.getResumeUrl(appId)
      if (res?.url) {
        // Open resume in new tab or trigger download
        const fullUrl = res.url.startsWith('http')
          ? res.url
          : `http://localhost:3000${res.url}`
        window.open(fullUrl, '_blank')
      } else {
        toast.error('Resume URL not available')
      }
    } catch (_err) {
      toast.error('Could not retrieve resume')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Applications</h1>
        <p className="text-sm text-muted-foreground">
          Review, screen, and track candidates through the hiring workflow
        </p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Card className="p-3">
          <div className="text-xs font-medium text-muted-foreground">Total Applicants</div>
          <div className="mt-1 text-2xl font-bold">{stats?.total ?? 0}</div>
        </Card>
        <Card className="p-3">
          <div className="text-xs font-medium text-blue-600 dark:text-blue-400">New</div>
          <div className="mt-1 text-2xl font-bold text-blue-600 dark:text-blue-400">
            {stats?.byStatus.new ?? 0}
          </div>
        </Card>
        <Card className="p-3">
          <div className="text-xs font-medium text-amber-600 dark:text-amber-400">In Screening</div>
          <div className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {stats?.byStatus.screening ?? 0}
          </div>
        </Card>
        <Card className="p-3">
          <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Selected</div>
          <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {stats?.byStatus.selected ?? 0}
          </div>
        </Card>
        <Card className="p-3">
          <div className="text-xs font-medium text-rose-600 dark:text-rose-400">Rejected</div>
          <div className="mt-1 text-2xl font-bold text-rose-600 dark:text-rose-400">
            {stats?.byStatus.rejected ?? 0}
          </div>
        </Card>
      </div>

      {/* Filters Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search candidate name, email, phone, or APP- ref..."
                className="pl-8"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
              />
            </div>

            {/* Filter by Job Position */}
            <select
              className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              value={jobPositionId}
              onChange={(e) => {
                setJobPositionId(e.target.value)
                setPage(1)
              }}
            >
              <option value="">All Job Positions</option>
              {jobPositions?.data.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} ({job.department || 'General'})
                </option>
              ))}
            </select>

            {/* Filter by Status */}
            <select
              className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as ApplicationStatus | '')
                setPage(1)
              }}
            >
              <option value="">All Statuses</option>
              <option value={ApplicationStatus.NEW}>New</option>
              <option value={ApplicationStatus.SCREENING}>Screening</option>
              <option value={ApplicationStatus.SELECTED}>Selected</option>
              <option value={ApplicationStatus.INTERVIEW_SCHEDULED}>Interview Scheduled</option>
              <option value={ApplicationStatus.ON_HOLD}>On Hold</option>
              <option value={ApplicationStatus.REJECTED}>Rejected</option>
              <option value={ApplicationStatus.HIRED}>Hired</option>
            </select>

            {(search || jobPositionId || status) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch('')
                  setJobPositionId('')
                  setStatus('')
                  setPage(1)
                }}
                className="text-xs"
              >
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Applications Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">
            Applications ({appData?.meta.total ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : !appData?.data || appData.data.length === 0 ? (
            <div className="py-12 text-center">
              <Users className="mx-auto h-10 w-10 text-muted-foreground/60" />
              <p className="mt-2 text-sm font-medium">No applications found</p>
              <p className="text-xs text-muted-foreground">
                Candidates applying via the public application portal will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs font-medium uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Candidate</th>
                    <th className="px-4 py-3">Job Applied</th>
                    <th className="px-4 py-3 text-center">Experience</th>
                    <th className="px-4 py-3">Ref #</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {appData.data.map((app) => (
                    <tr key={app.id} className="hover:bg-muted/30">
                      {/* Candidate info */}
                      <td className="px-4 py-3">
                        <Link
                          to={`/applications/${app.id}`}
                          className="font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          {app.candidateName}
                        </Link>
                        <div className="text-xs text-muted-foreground">{app.candidateEmail}</div>
                        <div className="text-xs text-muted-foreground">{app.candidatePhone}</div>
                      </td>

                      {/* Job title */}
                      <td className="px-4 py-3">
                        <div className="font-medium">{app.jobPosition?.title || 'Unknown'}</div>
                        <div className="text-xs text-muted-foreground">
                          {app.jobPosition?.department || 'General'}
                        </div>
                      </td>

                      {/* Experience */}
                      <td className="px-4 py-3 text-center font-medium">
                        {app.yearsExperience} yr{app.yearsExperience !== 1 ? 's' : ''}
                      </td>

                      {/* Reference Number */}
                      <td className="px-4 py-3 font-mono text-xs">
                        <Link
                          to={`/applications/${app.id}`}
                          className="text-muted-foreground hover:text-primary hover:underline"
                        >
                          {app.referenceNumber}
                        </Link>
                      </td>

                      {/* Submitted Date */}
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {app.submittedAt
                          ? format(new Date(app.submittedAt), 'MMM d, yyyy')
                          : '—'}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">{getStatusBadge(app.status)}</td>

                      {/* Quick Actions */}
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Resume Download / View */}
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-2 text-xs gap-1"
                            onClick={() => handleDownloadResume(app.id)}
                            title="Download or view candidate resume"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Resume
                          </Button>

                          {/* Quick Status Advance */}
                          <select
                            className="h-8 rounded border border-input bg-background px-2 text-xs focus:outline-none"
                            value={app.status}
                            onChange={(e) =>
                              updateStatusMutation.mutate({
                                id: app.id,
                                status: e.target.value as ApplicationStatus,
                              })
                            }
                          >
                            <option value={ApplicationStatus.NEW}>New</option>
                            <option value={ApplicationStatus.SCREENING}>Screening</option>
                            <option value={ApplicationStatus.SELECTED}>Selected</option>
                            <option value={ApplicationStatus.INTERVIEW_SCHEDULED}>
                              Interview Scheduled
                            </option>
                            <option value={ApplicationStatus.ON_HOLD}>On Hold</option>
                            <option value={ApplicationStatus.REJECTED}>Rejected</option>
                            <option value={ApplicationStatus.HIRED}>Hired</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Simple Pagination */}
          {appData?.meta && appData.meta.totalPages > 1 && (
            <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
              <div>
                Page {appData.meta.page} of {appData.meta.totalPages} ({appData.meta.total} total)
              </div>
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  disabled={page >= appData.meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
