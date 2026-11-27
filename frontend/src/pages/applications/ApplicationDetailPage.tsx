import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  ArrowLeft,
  Mail,
  Phone,
  Briefcase,
  FileText,
  Clock,
  Send,
  Trash2,
  Loader2,
  Calendar,
  ExternalLink,
  Video,
  MapPin,
  Plus,
  X,
  Star,
  RotateCcw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { applicationsApi } from '@/services/applications'
import {
  interviewsApi,
  CreateInterviewInput,
  SubmitFeedbackInput,
  RescheduleInterviewInput,
} from '@/services/interviews'
import { usersApi } from '@/services/users'
import {
  ApplicationStatus,
  InterviewMode,
  InterviewStatus,
  FeedbackRecommendation,
  Interview,
} from '@/types'

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  // State
  const [newNote, setNewNote] = useState('')
  const [statusReason, setStatusReason] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus | ''>('')
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false)
  const [feedbackInterview, setFeedbackInterview] = useState<Interview | null>(null)
  const [viewFeedbackInterview, setViewFeedbackInterview] = useState<Interview | null>(null)
  const [rescheduleInterview, setRescheduleInterview] = useState<Interview | null>(null)

  // Feedback Form State
  const [feedbackForm, setFeedbackForm] = useState<SubmitFeedbackInput>({
    technicalRating: 4,
    communicationRating: 4,
    problemSolvingRating: 4,
    overallRating: 4,
    strengths: '',
    improvements: '',
    generalFeedback: '',
    recommendation: FeedbackRecommendation.RECOMMENDED,
  })

  // Reschedule Form State
  const [rescheduleForm, setRescheduleForm] = useState<{
    date: string
    time: string
    reason: string
    meetingUrl: string
    location: string
  }>({
    date: '',
    time: '10:00',
    reason: '',
    meetingUrl: '',
    location: '',
  })

  // Interview Schedule Form State
  const [interviewForm, setInterviewForm] = useState<{
    round: string
    date: string
    time: string
    mode: InterviewMode
    meetingUrl: string
    location: string
    notes: string
    selectedInterviewerIds: string[]
  }>({
    round: 'Technical Round 1',
    date: '',
    time: '10:00',
    mode: InterviewMode.ONLINE,
    meetingUrl: '',
    location: '',
    notes: '',
    selectedInterviewerIds: [],
  })

  // Fetch application detail
  const { data: app, isLoading } = useQuery({
    queryKey: ['application', id],
    queryFn: () => applicationsApi.getById(id!),
    enabled: !!id,
  })

  // Fetch staff users for interviewer assignment
  const { data: staffUsers } = useQuery({
    queryKey: ['staff-users'],
    queryFn: () => usersApi.getAll(),
    enabled: isScheduleModalOpen,
  })

  // Schedule Interview Mutation
  const scheduleMutation = useMutation({
    mutationFn: (input: CreateInterviewInput) => interviewsApi.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] })
      queryClient.invalidateQueries({ queryKey: ['interviews'] })
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      toast.success('Interview scheduled successfully!')
      setIsScheduleModalOpen(false)
      setInterviewForm({
        round: 'Technical Round 1',
        date: '',
        time: '10:00',
        mode: InterviewMode.ONLINE,
        meetingUrl: '',
        location: '',
        notes: '',
        selectedInterviewerIds: [],
      })
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to schedule interview')
    },
  })

  // Submit Feedback Mutation
  const submitFeedbackMutation = useMutation({
    mutationFn: ({ interviewId, data }: { interviewId: string; data: SubmitFeedbackInput }) =>
      interviewsApi.submitFeedback(interviewId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] })
      queryClient.invalidateQueries({ queryKey: ['interviews'] })
      toast.success('Feedback submitted successfully!')
      setFeedbackInterview(null)
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to submit feedback')
    },
  })

  // Reschedule Mutation
  const rescheduleMutation = useMutation({
    mutationFn: ({ interviewId, data }: { interviewId: string; data: RescheduleInterviewInput }) =>
      interviewsApi.reschedule(interviewId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] })
      queryClient.invalidateQueries({ queryKey: ['interviews'] })
      toast.success('Interview rescheduled successfully!')
      setRescheduleInterview(null)
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to reschedule interview')
    },
  })

  // Add Note Mutation
  const addNoteMutation = useMutation({
    mutationFn: (content: string) => applicationsApi.addNote(id!, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] })
      setNewNote('')
      toast.success('Note added')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to add note')
    },
  })

  // Delete Note Mutation
  const deleteNoteMutation = useMutation({
    mutationFn: (noteId: string) => applicationsApi.deleteNote(noteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] })
      toast.success('Note removed')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete note')
    },
  })

  // Update Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ status, reason }: { status: ApplicationStatus; reason?: string }) =>
      applicationsApi.updateStatus(id!, status, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] })
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['application-stats'] })
      setIsUpdatingStatus(false)
      setStatusReason('')
      setSelectedStatus('')
      toast.success('Status updated successfully')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update status')
    },
  })

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newNote.trim()) return
    addNoteMutation.mutate(newNote.trim())
  }

  const handleDownloadResume = async () => {
    if (!id) return
    try {
      const res = await applicationsApi.getResumeUrl(id)
      if (res?.url) {
        const fullUrl = res.url.startsWith('http')
          ? res.url
          : `http://localhost:3000${res.url}`
        window.open(fullUrl, '_blank')
      } else {
        toast.error('Resume URL not found')
      }
    } catch (_err) {
      toast.error('Could not load resume')
    }
  }

  const handleStatusChangeSubmit = () => {
    if (!selectedStatus) return
    updateStatusMutation.mutate({
      status: selectedStatus,
      reason: statusReason.trim() || undefined,
    })
  }

  const getStatusBadge = (appStatus?: ApplicationStatus) => {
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

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!app) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold">Application not found</h2>
        <Link to="/applications" className="mt-4 inline-block text-primary hover:underline">
          Return to applications list
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back button & Title */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link to="/applications">
            <Button variant="ghost" size="sm" className="gap-1">
              <ArrowLeft className="h-4 w-4" />
              Applications
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">{app.candidateName}</h1>
              {getStatusBadge(app.status)}
            </div>
            <p className="font-mono text-xs text-muted-foreground">{app.referenceNumber}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {app.resume && (
            <Button size="sm" variant="outline" className="gap-1.5" onClick={handleDownloadResume}>
              <FileText className="h-4 w-4" />
              View Resume ({app.resume.originalName})
            </Button>
          )}
          <Button size="sm" className="gap-1.5" onClick={() => setIsScheduleModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Schedule Interview
          </Button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column (2 cols wide): Candidate details, Job info, Notes */}
        <div className="space-y-6 lg:col-span-2">
          {/* Candidate Info Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Candidate Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${app.candidateEmail}`} className="text-primary hover:underline">
                    {app.candidateEmail}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{app.candidatePhone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span>{app.yearsExperience} Years Experience</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Applied {format(new Date(app.submittedAt), 'MMMM d, yyyy h:mm a')}
                  </span>
                </div>
              </div>

              {app.portfolioUrl && (
                <div className="border-t pt-3 text-sm">
                  <span className="font-medium text-xs text-muted-foreground uppercase">
                    Portfolio / Profiles:
                  </span>
                  <div className="mt-1">
                    <a
                      href={app.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline text-sm font-medium"
                    >
                      {app.portfolioUrl}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Job Details Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Position Applied For</CardTitle>
              <CardDescription>
                {app.jobPosition?.title} • {app.jobPosition?.department || 'General'}
              </CardDescription>
            </CardHeader>
            {app.jobPosition?.description && (
              <CardContent className="pt-0 text-sm text-muted-foreground">
                <p className="line-clamp-3">{app.jobPosition.description}</p>
              </CardContent>
            )}
          </Card>

          {/* Reviewer Notes Section */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Internal Notes</CardTitle>
              <CardDescription>
                Collaborative notes and candidate feedback visible to staff only
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add Note Form */}
              <form onSubmit={handleAddNote} className="space-y-2">
                <textarea
                  rows={2}
                  className="w-full rounded-md border border-input bg-background p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Leave internal feedback or interview remarks..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!newNote.trim() || addNoteMutation.isPending}
                    className="gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Add Note
                  </Button>
                </div>
              </form>

              {/* Notes List */}
              <div className="divide-y pt-2">
                {!app.notes || app.notes.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-3 text-center">
                    No notes added yet. Be the first to add feedback.
                  </p>
                ) : (
                  app.notes.map((note) => (
                    <div key={note.id} className="py-3 flex justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold">
                            {note.author?.firstName} {note.author?.lastName}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {format(new Date(note.createdAt), 'MMM d, yyyy h:mm a')}
                          </span>
                        </div>
                        <p className="text-sm whitespace-pre-wrap text-foreground">
                          {note.content}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive shrink-0"
                        onClick={() => deleteNoteMutation.mutate(note.id)}
                        title="Delete note"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column (1 col wide): Status, Reviewer, Timeline */}
        <div className="space-y-6">
          {/* Status Management Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Status Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Current Status</Label>
                <div className="mt-1">{getStatusBadge(app.status)}</div>
              </div>

              {!isUpdatingStatus ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setSelectedStatus(app.status)
                    setIsUpdatingStatus(true)
                  }}
                >
                  Change Status
                </Button>
              ) : (
                <div className="space-y-3 rounded-lg border bg-muted/20 p-3 pt-2">
                  <div>
                    <Label className="text-xs">New Status</Label>
                    <select
                      className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-xs focus:outline-none"
                      value={selectedStatus}
                      onChange={(e) =>
                        setSelectedStatus(e.target.value as ApplicationStatus)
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

                  <div>
                    <Label className="text-xs">Reason / Note (optional)</Label>
                    <Input
                      placeholder="e.g. Lacks required backend experience"
                      className="mt-1 h-8 text-xs"
                      value={statusReason}
                      onChange={(e) => setStatusReason(e.target.value)}
                    />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs flex-1"
                      onClick={() => setIsUpdatingStatus(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 text-xs flex-1"
                      disabled={updateStatusMutation.isPending}
                      onClick={handleStatusChangeSubmit}
                    >
                      {updateStatusMutation.isPending && (
                        <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                      )}
                      Save
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Activity Timeline Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {!app.activities || app.activities.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No activity recorded yet.
                </p>
              ) : (
                <div className="relative border-l border-muted pl-4 space-y-4 text-xs">
                  {app.activities.map((act) => (
                    <div key={act.id} className="relative">
                      <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-primary" />
                      <div className="font-medium text-foreground">{act.description}</div>
                      {act.metadata?.reason && !act.description.includes(`(Reason: ${act.metadata.reason})`) && (
                        <div className="mt-1 text-xs text-muted-foreground bg-muted/50 rounded px-2 py-1 border border-border/60">
                          <span className="font-semibold text-foreground/80">Reason: </span>
                          <span>{act.metadata.reason}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                        <Clock className="h-3 w-3" />
                        <span>
                          {format(new Date(act.createdAt), 'MMM d, yyyy h:mm a')}
                        </span>
                        {act.performedBy && (
                          <span>
                            by {act.performedBy.firstName} {act.performedBy.lastName}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Scheduled Interviews Section */}
      {app.interviews && app.interviews.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Scheduled Interviews</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs font-medium uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-2">Round</th>
                  <th className="px-4 py-2">Date & Time</th>
                  <th className="px-4 py-2">Mode</th>
                  <th className="px-4 py-2">Interviewers</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Evaluation</th>
                  <th className="px-4 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {app.interviews.map((int) => {
                  const hasFeedback = int.feedbacks && int.feedbacks.length > 0
                  const avgRating = hasFeedback
                    ? (
                        int.feedbacks!.reduce((acc, f) => acc + f.overallRating, 0) /
                        int.feedbacks!.length
                      ).toFixed(1)
                    : null

                  return (
                    <tr key={int.id} className="hover:bg-muted/30">
                      <td className="px-4 py-2.5 font-medium">{int.round}</td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">
                        {int.scheduledDate
                          ? format(new Date(int.scheduledDate), 'MMM d, yyyy')
                          : 'TBD'}
                        {int.scheduledTime && (
                          <span className="ml-1 text-foreground font-medium">
                            {format(new Date(int.scheduledTime), 'h:mm a')}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-xs">
                        {int.mode === 'ONLINE' ? (
                          <span className="flex items-center gap-1">
                            <Video className="h-3 w-3 text-blue-500" />
                            {int.meetingUrl ? (
                              <a
                                href={int.meetingUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-primary hover:underline font-medium"
                              >
                                Join
                              </a>
                            ) : (
                              'Online'
                            )}
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {int.location || 'In-person'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-xs">
                        {int.participants?.map((p) => (
                          <span
                            key={p.id}
                            className="inline-flex items-center gap-0.5 rounded bg-muted px-1.5 py-0.5 text-[11px] mr-1"
                          >
                            {p.user.firstName} {p.user.lastName}
                          </span>
                        ))}
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge
                          variant={
                            int.status === InterviewStatus.COMPLETED
                              ? 'success'
                              : int.status === InterviewStatus.CANCELLED
                              ? 'destructive'
                              : int.status === InterviewStatus.SCHEDULED
                              ? 'info'
                              : 'secondary'
                          }
                        >
                          {int.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-xs">
                        {hasFeedback ? (
                          <button
                            onClick={() => setViewFeedbackInterview(int)}
                            className="flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-400"
                            title="View feedback"
                          >
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                            <span>{avgRating} / 5.0</span>
                          </button>
                        ) : (
                          <span className="text-muted-foreground text-xs italic">Pending</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-xs gap-1"
                            onClick={() => setFeedbackInterview(int)}
                            title="Submit feedback"
                          >
                            <Star className="h-3 w-3" />
                            Feedback
                          </Button>
                          {int.status !== InterviewStatus.COMPLETED &&
                            int.status !== InterviewStatus.CANCELLED && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-1.5 text-xs"
                                onClick={() => {
                                  setRescheduleInterview(int)
                                  setRescheduleForm({
                                    date: int.scheduledDate ? int.scheduledDate.split('T')[0] : '',
                                    time: int.scheduledTime
                                      ? format(new Date(int.scheduledTime), 'HH:mm')
                                      : '10:00',
                                    reason: '',
                                    meetingUrl: int.meetingUrl || '',
                                    location: int.location || '',
                                  })
                                }}
                                title="Reschedule"
                              >
                                <RotateCcw className="h-3 w-3" />
                              </Button>
                            )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Schedule Interview Modal */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border bg-background p-6 shadow-xl">
            <button
              onClick={() => setIsScheduleModalOpen(false)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-lg font-bold">Schedule Interview</h2>
            <p className="mb-4 text-xs text-muted-foreground">
              For {app.candidateName} — {app.jobPosition?.title}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!interviewForm.date) {
                  toast.error('Please select a date')
                  return
                }
                const dateTimeStr = `${interviewForm.date}T${interviewForm.time || '10:00'}:00`
                const scheduledDateObj = new Date(dateTimeStr)

                scheduleMutation.mutate({
                  applicationId: id!,
                  round: interviewForm.round,
                  scheduledDate: scheduledDateObj.toISOString(),
                  scheduledTime: scheduledDateObj.toISOString(),
                  mode: interviewForm.mode,
                  meetingUrl:
                    interviewForm.mode === InterviewMode.ONLINE
                      ? interviewForm.meetingUrl
                      : undefined,
                  location:
                    interviewForm.mode === InterviewMode.OFFLINE
                      ? interviewForm.location
                      : undefined,
                  notes: interviewForm.notes || undefined,
                  interviewerIds: interviewForm.selectedInterviewerIds,
                  status: InterviewStatus.SCHEDULED,
                })
              }}
              className="space-y-3"
            >
              <div>
                <Label>Round *</Label>
                <Input
                  value={interviewForm.round}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, round: e.target.value })
                  }
                  required
                />
                <div className="mt-1 flex flex-wrap gap-1">
                  {['Screening', 'Technical Round 1', 'System Design', 'HR Round'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      className="rounded bg-muted px-1.5 py-0.5 text-[11px] hover:bg-muted/80"
                      onClick={() => setInterviewForm({ ...interviewForm, round: r })}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Date *</Label>
                  <Input
                    type="date"
                    value={interviewForm.date}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, date: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <Label>Start Time *</Label>
                  <Input
                    type="time"
                    value={interviewForm.time}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, time: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <Label>Mode</Label>
                <div className="mt-1 flex gap-4 text-sm">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      checked={interviewForm.mode === InterviewMode.ONLINE}
                      onChange={() =>
                        setInterviewForm({ ...interviewForm, mode: InterviewMode.ONLINE })
                      }
                    />
                    Online
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      checked={interviewForm.mode === InterviewMode.OFFLINE}
                      onChange={() =>
                        setInterviewForm({ ...interviewForm, mode: InterviewMode.OFFLINE })
                      }
                    />
                    In-Person
                  </label>
                </div>
              </div>

              {interviewForm.mode === InterviewMode.ONLINE ? (
                <div>
                  <Label>Meeting URL</Label>
                  <Input
                    type="url"
                    placeholder="https://meet.google.com/..."
                    value={interviewForm.meetingUrl}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, meetingUrl: e.target.value })
                    }
                  />
                </div>
              ) : (
                <div>
                  <Label>Location</Label>
                  <Input
                    placeholder="Conference Room 3B"
                    value={interviewForm.location}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, location: e.target.value })
                    }
                  />
                </div>
              )}

              <div>
                <Label>Assign Interviewers</Label>
                <div className="mt-1 max-h-28 overflow-y-auto rounded-md border p-2 space-y-1 text-xs bg-muted/20">
                  {!staffUsers || staffUsers.length === 0 ? (
                    <p className="text-muted-foreground p-1">No staff found</p>
                  ) : (
                    staffUsers.map((u) => (
                      <label
                        key={u.id}
                        className="flex items-center gap-2 p-1 rounded hover:bg-muted/50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={interviewForm.selectedInterviewerIds.includes(u.id)}
                          onChange={() => {
                            const exists = interviewForm.selectedInterviewerIds.includes(u.id)
                            setInterviewForm({
                              ...interviewForm,
                              selectedInterviewerIds: exists
                                ? interviewForm.selectedInterviewerIds.filter((x) => x !== u.id)
                                : [...interviewForm.selectedInterviewerIds, u.id],
                            })
                          }}
                        />
                        <span className="font-medium">
                          {u.firstName} {u.lastName}
                        </span>
                        <span className="text-[10px] text-muted-foreground">({u.role})</span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsScheduleModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={scheduleMutation.isPending}>
                  {scheduleMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Schedule
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submit Feedback Modal */}
      {feedbackInterview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border bg-background p-6 shadow-xl">
            <button
              onClick={() => setFeedbackInterview(null)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-lg font-bold">Interview Evaluation Feedback</h2>
            <p className="mb-4 text-xs text-muted-foreground">
              Candidate: <strong>{app.candidateName}</strong> • {feedbackInterview.round}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                submitFeedbackMutation.mutate({
                  interviewId: feedbackInterview.id,
                  data: feedbackForm,
                })
              }}
              className="space-y-4"
            >
              {/* Rating selects (1-5) */}
              <div className="grid grid-cols-2 gap-3 rounded-lg border p-3 bg-muted/20">
                <div>
                  <Label className="text-xs">Technical (1-5)</Label>
                  <select
                    className="mt-1 h-9 w-full rounded border bg-background px-2 text-xs"
                    value={feedbackForm.technicalRating}
                    onChange={(e) =>
                      setFeedbackForm({
                        ...feedbackForm,
                        technicalRating: Number(e.target.value),
                      })
                    }
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} - {n === 5 ? 'Excellent' : n === 4 ? 'Good' : n === 3 ? 'Average' : 'Below Average'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label className="text-xs">Communication (1-5)</Label>
                  <select
                    className="mt-1 h-9 w-full rounded border bg-background px-2 text-xs"
                    value={feedbackForm.communicationRating}
                    onChange={(e) =>
                      setFeedbackForm({
                        ...feedbackForm,
                        communicationRating: Number(e.target.value),
                      })
                    }
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} - {n === 5 ? 'Excellent' : n === 4 ? 'Good' : n === 3 ? 'Average' : 'Below Average'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label className="text-xs">Problem Solving (1-5)</Label>
                  <select
                    className="mt-1 h-9 w-full rounded border bg-background px-2 text-xs"
                    value={feedbackForm.problemSolvingRating}
                    onChange={(e) =>
                      setFeedbackForm({
                        ...feedbackForm,
                        problemSolvingRating: Number(e.target.value),
                      })
                    }
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} - {n === 5 ? 'Excellent' : n === 4 ? 'Good' : n === 3 ? 'Average' : 'Below Average'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label className="text-xs font-bold text-primary">Overall Rating (1-5)</Label>
                  <select
                    className="mt-1 h-9 w-full rounded border border-primary bg-background px-2 text-xs font-semibold"
                    value={feedbackForm.overallRating}
                    onChange={(e) =>
                      setFeedbackForm({
                        ...feedbackForm,
                        overallRating: Number(e.target.value),
                      })
                    }
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} - {n === 5 ? 'Strong Yes' : n === 4 ? 'Yes' : n === 3 ? 'Neutral' : 'No'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Recommendation */}
              <div>
                <Label>Hiring Recommendation *</Label>
                <select
                  className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring font-medium"
                  value={feedbackForm.recommendation}
                  onChange={(e) =>
                    setFeedbackForm({
                      ...feedbackForm,
                      recommendation: e.target.value as FeedbackRecommendation,
                    })
                  }
                >
                  <option value={FeedbackRecommendation.STRONGLY_RECOMMENDED}>
                    Strongly Recommended (Strong Hire)
                  </option>
                  <option value={FeedbackRecommendation.RECOMMENDED}>
                    Recommended (Hire)
                  </option>
                  <option value={FeedbackRecommendation.HOLD}>
                    Hold (Borderline)
                  </option>
                  <option value={FeedbackRecommendation.NOT_RECOMMENDED}>
                    Not Recommended (No Hire)
                  </option>
                </select>
              </div>

              {/* Strengths */}
              <div>
                <Label>Key Strengths</Label>
                <textarea
                  rows={2}
                  className="w-full rounded-md border border-input bg-background p-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Strong system design and problem solving..."
                  value={feedbackForm.strengths}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, strengths: e.target.value })
                  }
                />
              </div>

              {/* Improvements */}
              <div>
                <Label>Areas for Improvement</Label>
                <textarea
                  rows={2}
                  className="w-full rounded-md border border-input bg-background p-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Could be clearer in code explanations..."
                  value={feedbackForm.improvements}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, improvements: e.target.value })
                  }
                />
              </div>

              {/* General remarks */}
              <div>
                <Label>General Remarks</Label>
                <textarea
                  rows={2}
                  className="w-full rounded-md border border-input bg-background p-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Overall candidate impression..."
                  value={feedbackForm.generalFeedback}
                  onChange={(e) =>
                    setFeedbackForm({ ...feedbackForm, generalFeedback: e.target.value })
                  }
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFeedbackInterview(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitFeedbackMutation.isPending}>
                  {submitFeedbackMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Submit Evaluation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Feedback Modal */}
      {viewFeedbackInterview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border bg-background p-6 shadow-xl">
            <button
              onClick={() => setViewFeedbackInterview(null)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-lg font-bold">Interview Evaluation Summary</h2>
            <p className="text-xs text-muted-foreground mb-4">
              {app.candidateName} • {viewFeedbackInterview.round}
            </p>

            {!viewFeedbackInterview.feedbacks || viewFeedbackInterview.feedbacks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No feedback has been submitted for this round yet.
              </p>
            ) : (
              <div className="space-y-4">
                {viewFeedbackInterview.feedbacks.map((fb) => (
                  <div key={fb.id} className="rounded-lg border p-4 space-y-3 bg-muted/20">
                    <div className="flex items-center justify-between border-b pb-2">
                      <div>
                        <div className="text-sm font-semibold">
                          {fb.reviewer?.firstName} {fb.reviewer?.lastName}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {format(new Date(fb.submittedAt), 'MMM d, yyyy h:mm a')}
                        </div>
                      </div>
                      <Badge variant="outline">{fb.recommendation}</Badge>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      <div className="rounded bg-background p-2 border">
                        <div className="text-muted-foreground text-[10px]">Technical</div>
                        <div className="font-bold text-sm mt-0.5">{fb.technicalRating} / 5</div>
                      </div>
                      <div className="rounded bg-background p-2 border">
                        <div className="text-muted-foreground text-[10px]">Comm</div>
                        <div className="font-bold text-sm mt-0.5">{fb.communicationRating} / 5</div>
                      </div>
                      <div className="rounded bg-background p-2 border">
                        <div className="text-muted-foreground text-[10px]">Problem</div>
                        <div className="font-bold text-sm mt-0.5">{fb.problemSolvingRating} / 5</div>
                      </div>
                      <div className="rounded bg-primary/10 border border-primary/20 p-2">
                        <div className="text-primary font-semibold text-[10px]">Overall</div>
                        <div className="font-extrabold text-sm text-primary mt-0.5">{fb.overallRating} / 5</div>
                      </div>
                    </div>

                    {fb.strengths && (
                      <div className="text-xs">
                        <span className="font-semibold text-muted-foreground">Strengths:</span>
                        <p className="mt-0.5 text-foreground">{fb.strengths}</p>
                      </div>
                    )}
                    {fb.improvements && (
                      <div className="text-xs">
                        <span className="font-semibold text-muted-foreground">Improvements:</span>
                        <p className="mt-0.5 text-foreground">{fb.improvements}</p>
                      </div>
                    )}
                    {fb.generalFeedback && (
                      <div className="text-xs">
                        <span className="font-semibold text-muted-foreground">Remarks:</span>
                        <p className="mt-0.5 text-foreground">{fb.generalFeedback}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-4">
              <Button variant="outline" onClick={() => setViewFeedbackInterview(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleInterview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border bg-background p-6 shadow-xl">
            <button
              onClick={() => setRescheduleInterview(null)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-lg font-bold">Reschedule Interview</h2>
            <p className="mb-4 text-xs text-muted-foreground">
              {app.candidateName} — {rescheduleInterview.round}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!rescheduleForm.date) {
                  toast.error('Please pick a new date')
                  return
                }
                const dateTimeStr = `${rescheduleForm.date}T${rescheduleForm.time || '10:00'}:00`
                const dateObj = new Date(dateTimeStr)

                rescheduleMutation.mutate({
                  interviewId: rescheduleInterview.id,
                  data: {
                    scheduledDate: dateObj.toISOString(),
                    scheduledTime: dateObj.toISOString(),
                    reason: rescheduleForm.reason || undefined,
                    meetingUrl: rescheduleForm.meetingUrl || undefined,
                    location: rescheduleForm.location || undefined,
                  },
                })
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>New Date *</Label>
                  <Input
                    type="date"
                    value={rescheduleForm.date}
                    onChange={(e) =>
                      setRescheduleForm({ ...rescheduleForm, date: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <Label>New Start Time *</Label>
                  <Input
                    type="time"
                    value={rescheduleForm.time}
                    onChange={(e) =>
                      setRescheduleForm({ ...rescheduleForm, time: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              {rescheduleInterview.mode === InterviewMode.ONLINE ? (
                <div>
                  <Label>Meeting URL (optional update)</Label>
                  <Input
                    type="url"
                    placeholder="https://meet.google.com/..."
                    value={rescheduleForm.meetingUrl}
                    onChange={(e) =>
                      setRescheduleForm({ ...rescheduleForm, meetingUrl: e.target.value })
                    }
                  />
                </div>
              ) : (
                <div>
                  <Label>Location</Label>
                  <Input
                    placeholder="Conference Room 2"
                    value={rescheduleForm.location}
                    onChange={(e) =>
                      setRescheduleForm({ ...rescheduleForm, location: e.target.value })
                    }
                  />
                </div>
              )}

              <div>
                <Label>Reason for Rescheduling</Label>
                <Input
                  placeholder="e.g. Candidate requested later time / Interviewer conflict"
                  value={rescheduleForm.reason}
                  onChange={(e) =>
                    setRescheduleForm({ ...rescheduleForm, reason: e.target.value })
                  }
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRescheduleInterview(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={rescheduleMutation.isPending}>
                  {rescheduleMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Confirm Reschedule
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
