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
  Plus,
  Building,
  FilePlus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { applicationsApi } from '@/services/applications'
import { jobPositionsApi } from '@/services/jobPositions'
import { ApplicationStatus } from '@/types'
import { useAuth } from '@/contexts/AuthContext'
import { UserRole } from '@/types'

export function ApplicationsPage() {
  const queryClient = useQueryClient()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()

  const initialJobId = searchParams.get('jobPositionId') || ''
  const [jobPositionId, setJobPositionId] = useState<string>(initialJobId)
  const [status, setStatus] = useState<ApplicationStatus | ''>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  // Direct Application Dialog State
  const [isDirectDialogOpen, setIsDirectDialogOpen] = useState(false)
  const [directForm, setDirectForm] = useState({
    candidateName: '',
    candidateEmail: '',
    candidatePhone: '',
    yearsExperience: 0,
    portfolioUrl: '',
    jobPositionId: '',
    unlistedJobTitle: '',
    unlistedDepartment: '',
    notes: '',
    resume: null as File | null,
  })
  const [jobSelectionType, setJobSelectionType] = useState<'existing' | 'unlisted'>('existing')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch Stats
  const { data: stats } = useQuery({
    queryKey: ['application-stats'],
    queryFn: () => applicationsApi.getStatistics(),
  })

  // Fetch Job Positions for filter and direct application
  const { data: jobPositions } = useQuery({
    queryKey: ['job-positions-filter'],
    queryFn: () => jobPositionsApi.getAll({ limit: 100 }),
  })

  // Filter job positions for direct application (only unlisted jobs allowed)
  const filteredJobPositions = jobPositions?.data?.filter(job => !job.isUnlisted) || []

  // Check if user can add candidates directly
  const canAddDirectly = user?.role === UserRole.ADMIN || user?.role === UserRole.RECRUITER

  // Fetch Applications
  const { data: appData, isLoading } = useQuery({
    queryKey: ['applications', { status, jobPositionId, search, page }],
    queryFn: () =>
      applicationsApi.getAll({
        status: status || undefined,
        jobPositionId: jobPositionId || undefined,
        search: search || undefined,
        page,
        limit: 20,
      }),
  })

  // Direct Application Mutation
  const directApplicationMutation = useMutation({
    mutationFn: () => {
      const formData = new FormData()
      formData.append('candidateName', directForm.candidateName)
      formData.append('candidateEmail', directForm.candidateEmail)
      formData.append('candidatePhone', directForm.candidatePhone)
      formData.append('yearsExperience', directForm.yearsExperience.toString())

      if (directForm.portfolioUrl) {
        formData.append('portfolioUrl', directForm.portfolioUrl)
      }
      if (directForm.notes) {
        formData.append('notes', directForm.notes)
      }
      if (directForm.resume) {
        formData.append('resume', directForm.resume)
      }

      if (jobSelectionType === 'existing' && directForm.jobPositionId) {
        formData.append('jobPositionId', directForm.jobPositionId)
      } else if (jobSelectionType === 'unlisted' && directForm.unlistedJobTitle) {
        formData.append('unlistedJobTitle', directForm.unlistedJobTitle)
        if (directForm.unlistedDepartment) {
          formData.append('unlistedDepartment', directForm.unlistedDepartment)
        }
      }

      return applicationsApi.createDirect(formData as any)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['application-stats'] })
      setIsDirectDialogOpen(false)
      setIsSubmitting(false)

      // Reset form
      setDirectForm({
        candidateName: '',
        candidateEmail: '',
        candidatePhone: '',
        yearsExperience: 0,
        portfolioUrl: '',
        jobPositionId: '',
        unlistedJobTitle: '',
        unlistedDepartment: '',
        notes: '',
        resume: null,
      })
      setJobSelectionType('existing')

      toast.success('Candidate added successfully')
    },
    onError: (error: any) => {
      setIsSubmitting(false)
      toast.error(error.response?.data?.message || 'Failed to add candidate')
    },
  })

  const handleDirectSubmit = () => {
    // Validate required fields
    if (!directForm.candidateName.trim()) {
      toast.error('Candidate name is required')
      return
    }
    if (!directForm.candidateEmail.trim()) {
      toast.error('Candidate email is required')
      return
    }
    if (!directForm.candidatePhone.trim()) {
      toast.error('Candidate phone is required')
      return
    }

    if (jobSelectionType === 'existing' && !directForm.jobPositionId) {
      toast.error('Please select a job position')
      return
    }

    if (jobSelectionType === 'unlisted' && !directForm.unlistedJobTitle.trim()) {
      toast.error('Please provide an unlisted job title')
      return
    }

    setIsSubmitting(true)
    directApplicationMutation.mutate()
  }

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type and size
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only PDF and Word documents are allowed')
        return
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('File size must be less than 5MB')
        return
      }
      setDirectForm({ ...directForm, resume: file })
    }
  }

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Applications</h1>
          <p className="text-sm text-muted-foreground">
            Review, screen, and track candidates through the hiring workflow
          </p>
        </div>
        {canAddDirectly && (
          <Dialog open={isDirectDialogOpen} onOpenChange={setIsDirectDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Candidate Directly
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add Candidate Without Job Posting</DialogTitle>
                <DialogDescription>
                  Add a candidate directly without a public job posting. You can choose an existing job position or create an unlisted/confidential position.
                </DialogDescription>
              </DialogHeader>

              <Tabs value={jobSelectionType} onValueChange={(v: string) => setJobSelectionType(v as 'existing' | 'unlisted')} className="mt-4">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="existing">Existing Job</TabsTrigger>
                  <TabsTrigger value="unlisted">Unlisted / Confidential Job</TabsTrigger>
                </TabsList>

                <TabsContent value="existing" className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="existingJob">Select Job Position</Label>
                    <Select value={directForm.jobPositionId} onValueChange={(value: string) => setDirectForm({...directForm, jobPositionId: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a job position" />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredJobPositions.map((job) => (
                          <SelectItem key={job.id} value={job.id}>
                            {job.title} - {job.department || 'General'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                      Choose from existing active job positions (unlisted jobs are not shown here)
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="unlisted" className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="unlistedTitle">Job Title</Label>
                    <Input
                      id="unlistedTitle"
                      value={directForm.unlistedJobTitle}
                      onChange={(e) => setDirectForm({...directForm, unlistedJobTitle: e.target.value})}
                      placeholder="e.g., Confidential Staff Architect"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unlistedDepartment">Department (Optional)</Label>
                    <Input
                      id="unlistedDepartment"
                      value={directForm.unlistedDepartment}
                      onChange={(e) => setDirectForm({...directForm, unlistedDepartment: e.target.value})}
                      placeholder="e.g., Engineering"
                    />
                  </div>
                  <div className="rounded-md border p-3 bg-amber-50 dark:bg-amber-950/20">
                    <p className="text-sm text-amber-800 dark:text-amber-300">
                      <Building className="inline h-4 w-4 mr-1" />
                      This job will be created as unlisted and will not appear on the public careers portal.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="candidateName">Candidate Name *</Label>
                  <Input
                    id="candidateName"
                    value={directForm.candidateName}
                    onChange={(e) => setDirectForm({...directForm, candidateName: e.target.value})}
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="candidateEmail">Email *</Label>
                  <Input
                    id="candidateEmail"
                    type="email"
                    value={directForm.candidateEmail}
                    onChange={(e) => setDirectForm({...directForm, candidateEmail: e.target.value})}
                    placeholder="john.doe@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="candidatePhone">Phone *</Label>
                  <Input
                    id="candidatePhone"
                    value={directForm.candidatePhone}
                    onChange={(e) => setDirectForm({...directForm, candidatePhone: e.target.value})}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="yearsExperience">Years Experience</Label>
                  <Input
                    id="yearsExperience"
                    type="number"
                    min="0"
                    step="0.5"
                    value={directForm.yearsExperience}
                    onChange={(e) => setDirectForm({...directForm, yearsExperience: parseFloat(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="portfolioUrl">Portfolio URL (Optional)</Label>
                <Input
                  id="portfolioUrl"
                  value={directForm.portfolioUrl}
                  onChange={(e) => setDirectForm({...directForm, portfolioUrl: e.target.value})}
                  placeholder="https://linkedin.com/in/johndoe"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="resume">Resume (Optional)</Label>
                <Input
                  id="resume"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeChange}
                />
                {directForm.resume && (
                  <p className="text-sm text-muted-foreground">
                    Selected: {directForm.resume.name} ({(directForm.resume.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
                <p className="text-xs text-muted-foreground">PDF or Word document, max 5MB</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <textarea
                  id="notes"
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={directForm.notes}
                  onChange={(e) => setDirectForm({...directForm, notes: e.target.value})}
                  placeholder="e.g., Referred by John, strong background in Node.js"
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsDirectDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleDirectSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding Candidate...
                    </>
                  ) : (
                    <>
                      <FilePlus className="mr-2 h-4 w-4" />
                      Add Candidate
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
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
