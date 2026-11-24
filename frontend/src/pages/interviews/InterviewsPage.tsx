import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  Plus,
  Calendar,
  Clock,
  Video,
  MapPin,
  Users,
  CheckCircle,
  XCircle,
  ExternalLink,
  Loader2,
  X,
  Star,
  RotateCcw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  interviewsApi,
  CreateInterviewInput,
  SubmitFeedbackInput,
  RescheduleInterviewInput,
} from '@/services/interviews'
import { applicationsApi } from '@/services/applications'
import { usersApi } from '@/services/users'
import {
  Interview,
  InterviewMode,
  InterviewStatus,
  FeedbackRecommendation,
} from '@/types'

export function InterviewsPage() {
  const queryClient = useQueryClient()
  const [timeframe, setTimeframe] = useState<'upcoming' | 'today' | 'completed' | 'all'>('upcoming')

  // Modals state
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false)
  const [feedbackInterview, setFeedbackInterview] = useState<Interview | null>(null)
  const [viewFeedbackInterview, setViewFeedbackInterview] = useState<Interview | null>(null)
  const [rescheduleInterview, setRescheduleInterview] = useState<Interview | null>(null)

  // Scheduling Form State
  const [scheduleForm, setScheduleForm] = useState<{
    applicationId: string
    round: string
    date: string
    time: string
    mode: InterviewMode
    meetingUrl: string
    location: string
    notes: string
    selectedInterviewerIds: string[]
  }>({
    applicationId: '',
    round: 'Technical Screening',
    date: '',
    time: '10:00',
    mode: InterviewMode.ONLINE,
    meetingUrl: '',
    location: '',
    notes: '',
    selectedInterviewerIds: [],
  })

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

  // Queries
  const { data: interviewData, isLoading } = useQuery({
    queryKey: ['interviews', { timeframe }],
    queryFn: () => interviewsApi.getAll({ timeframe, limit: 50 }),
  })

  const { data: applications } = useQuery({
    queryKey: ['applications-for-interviews'],
    queryFn: () => applicationsApi.getAll({ limit: 100 }),
    enabled: isScheduleModalOpen,
  })

  const { data: staffUsers } = useQuery({
    queryKey: ['staff-users'],
    queryFn: () => usersApi.getAll(),
    enabled: isScheduleModalOpen,
  })

  // Mutations
  const createMutation = useMutation({
    mutationFn: (input: CreateInterviewInput) => interviewsApi.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] })
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      toast.success('Interview scheduled successfully!')
      setIsScheduleModalOpen(false)
      resetScheduleForm()
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to schedule interview')
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: InterviewStatus; reason?: string }) =>
      interviewsApi.updateStatus(id, status, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] })
      toast.success('Interview status updated')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update interview status')
    },
  })

  const submitFeedbackMutation = useMutation({
    mutationFn: ({ interviewId, data }: { interviewId: string; data: SubmitFeedbackInput }) =>
      interviewsApi.submitFeedback(interviewId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] })
      queryClient.invalidateQueries({ queryKey: ['application'] })
      toast.success('Feedback submitted successfully!')
      setFeedbackInterview(null)
      resetFeedbackForm()
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to submit feedback')
    },
  })

  const rescheduleMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: RescheduleInterviewInput }) =>
      interviewsApi.reschedule(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] })
      queryClient.invalidateQueries({ queryKey: ['application'] })
      toast.success('Interview rescheduled successfully!')
      setRescheduleInterview(null)
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to reschedule interview')
    },
  })

  const resetScheduleForm = () => {
    setScheduleForm({
      applicationId: '',
      round: 'Technical Screening',
      date: '',
      time: '10:00',
      mode: InterviewMode.ONLINE,
      meetingUrl: '',
      location: '',
      notes: '',
      selectedInterviewerIds: [],
    })
  }

  const resetFeedbackForm = () => {
    setFeedbackForm({
      technicalRating: 4,
      communicationRating: 4,
      problemSolvingRating: 4,
      overallRating: 4,
      strengths: '',
      improvements: '',
      generalFeedback: '',
      recommendation: FeedbackRecommendation.RECOMMENDED,
    })
  }

  const handleInterviewerToggle = (userId: string) => {
    setScheduleForm((prev) => {
      const exists = prev.selectedInterviewerIds.includes(userId)
      return {
        ...prev,
        selectedInterviewerIds: exists
          ? prev.selectedInterviewerIds.filter((id) => id !== userId)
          : [...prev.selectedInterviewerIds, userId],
      }
    })
  }

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!scheduleForm.applicationId) {
      toast.error('Please select a candidate / application')
      return
    }
    if (!scheduleForm.round.trim()) {
      toast.error('Interview round is required')
      return
    }
    if (!scheduleForm.date) {
      toast.error('Please pick an interview date')
      return
    }

    const dateTimeStr = `${scheduleForm.date}T${scheduleForm.time || '10:00'}:00`
    const scheduledDateObj = new Date(dateTimeStr)

    createMutation.mutate({
      applicationId: scheduleForm.applicationId,
      round: scheduleForm.round,
      scheduledDate: scheduledDateObj.toISOString(),
      scheduledTime: scheduledDateObj.toISOString(),
      mode: scheduleForm.mode,
      meetingUrl: scheduleForm.mode === InterviewMode.ONLINE ? scheduleForm.meetingUrl : undefined,
      location: scheduleForm.mode === InterviewMode.OFFLINE ? scheduleForm.location : undefined,
      notes: scheduleForm.notes || undefined,
      interviewerIds: scheduleForm.selectedInterviewerIds,
      status: InterviewStatus.SCHEDULED,
    })
  }

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!feedbackInterview) return

    submitFeedbackMutation.mutate({
      interviewId: feedbackInterview.id,
      data: feedbackForm,
    })
  }

  const handleRescheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!rescheduleInterview) return
    if (!rescheduleForm.date) {
      toast.error('Please choose a new date')
      return
    }

    const dateTimeStr = `${rescheduleForm.date}T${rescheduleForm.time || '10:00'}:00`
    const dateObj = new Date(dateTimeStr)

    rescheduleMutation.mutate({
      id: rescheduleInterview.id,
      data: {
        scheduledDate: dateObj.toISOString(),
        scheduledTime: dateObj.toISOString(),
        reason: rescheduleForm.reason || undefined,
        meetingUrl: rescheduleForm.meetingUrl || undefined,
        location: rescheduleForm.location || undefined,
      },
    })
  }

  const openRescheduleModal = (int: Interview) => {
    setRescheduleInterview(int)
    setRescheduleForm({
      date: int.scheduledDate ? int.scheduledDate.split('T')[0] : '',
      time: int.scheduledTime ? format(new Date(int.scheduledTime), 'HH:mm') : '10:00',
      reason: '',
      meetingUrl: int.meetingUrl || '',
      location: int.location || '',
    })
  }

  const getStatusBadge = (status: InterviewStatus) => {
    switch (status) {
      case InterviewStatus.SCHEDULED:
        return <Badge variant="info">Scheduled</Badge>
      case InterviewStatus.COMPLETED:
        return <Badge variant="success">Completed</Badge>
      case InterviewStatus.CANCELLED:
        return <Badge variant="destructive">Cancelled</Badge>
      case InterviewStatus.RESCHEDULED:
        return <Badge variant="warning">Rescheduled</Badge>
      case InterviewStatus.NO_SHOW:
        return <Badge variant="destructive">No Show</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getRecommendationBadge = (rec: FeedbackRecommendation) => {
    switch (rec) {
      case FeedbackRecommendation.STRONGLY_RECOMMENDED:
        return <Badge variant="success">Strong Hire</Badge>
      case FeedbackRecommendation.RECOMMENDED:
        return <Badge variant="info">Hire</Badge>
      case FeedbackRecommendation.HOLD:
        return <Badge variant="warning">Hold</Badge>
      case FeedbackRecommendation.NOT_RECOMMENDED:
        return <Badge variant="destructive">No Hire</Badge>
      default:
        return <Badge>{rec}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Interviews & Feedback</h1>
          <p className="text-sm text-muted-foreground">
            Schedule interviews, track feedback ratings, and manage candidate evaluations
          </p>
        </div>
        <Button onClick={() => setIsScheduleModalOpen(true)} size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Schedule Interview
        </Button>
      </div>

      {/* Tabs Filter Bar */}
      <div className="flex gap-2 border-b pb-2">
        <Button
          variant={timeframe === 'upcoming' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setTimeframe('upcoming')}
          className="text-xs"
        >
          Upcoming
        </Button>
        <Button
          variant={timeframe === 'today' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setTimeframe('today')}
          className="text-xs"
        >
          Today
        </Button>
        <Button
          variant={timeframe === 'completed' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setTimeframe('completed')}
          className="text-xs"
        >
          Completed
        </Button>
        <Button
          variant={timeframe === 'all' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setTimeframe('all')}
          className="text-xs"
        >
          All
        </Button>
      </div>

      {/* Interviews Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">
            Interviews ({interviewData?.meta.total ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : !interviewData?.data || interviewData.data.length === 0 ? (
            <div className="py-12 text-center">
              <Calendar className="mx-auto h-10 w-10 text-muted-foreground/60" />
              <p className="mt-2 text-sm font-medium">No interviews found</p>
              <p className="text-xs text-muted-foreground">
                {timeframe === 'upcoming'
                  ? 'There are no upcoming interviews scheduled.'
                  : 'No interview sessions match the current filter.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs font-medium uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Candidate & Job</th>
                    <th className="px-4 py-3">Round</th>
                    <th className="px-4 py-3">Date & Time</th>
                    <th className="px-4 py-3">Mode / Meeting</th>
                    <th className="px-4 py-3">Interviewers</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Evaluation</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {interviewData.data.map((int) => {
                    const hasFeedback = int.feedbacks && int.feedbacks.length > 0
                    const avgRating = hasFeedback
                      ? (
                          int.feedbacks!.reduce((acc, f) => acc + f.overallRating, 0) /
                          int.feedbacks!.length
                        ).toFixed(1)
                      : null

                    return (
                      <tr key={int.id} className="hover:bg-muted/30">
                        {/* Candidate info */}
                        <td className="px-4 py-3">
                          <Link
                            to={`/applications/${int.application?.id}`}
                            className="font-semibold text-foreground hover:text-primary hover:underline"
                          >
                            {int.application?.candidateName || 'Candidate'}
                          </Link>
                          <div className="text-xs text-muted-foreground">
                            {int.application?.jobPosition?.title || 'Unknown Role'}
                          </div>
                        </td>

                        {/* Round */}
                        <td className="px-4 py-3 font-medium text-foreground">
                          {int.round}
                        </td>

                        {/* Date & Time */}
                        <td className="px-4 py-3 text-muted-foreground text-xs">
                          <div className="flex items-center gap-1 font-medium text-foreground">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>
                              {int.scheduledDate
                                ? format(new Date(int.scheduledDate), 'MMM d, yyyy')
                                : 'Date TBD'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 mt-0.5">
                            <Clock className="h-3 w-3" />
                            <span>
                              {int.scheduledTime
                                ? format(new Date(int.scheduledTime), 'h:mm a')
                                : 'Time TBD'}
                            </span>
                          </div>
                        </td>

                        {/* Mode / Meeting URL */}
                        <td className="px-4 py-3 text-xs">
                          {int.mode === InterviewMode.ONLINE ? (
                            <div className="flex items-center gap-1.5">
                              <Video className="h-3.5 w-3.5 text-blue-500" />
                              {int.meetingUrl ? (
                                <a
                                  href={int.meetingUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
                                >
                                  Join
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              ) : (
                                <span className="text-muted-foreground">Online</span>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <MapPin className="h-3.5 w-3.5" />
                              <span>{int.location || 'In-person'}</span>
                            </div>
                          )}
                        </td>

                        {/* Interviewers */}
                        <td className="px-4 py-3 text-xs">
                          {!int.participants || int.participants.length === 0 ? (
                            <span className="text-muted-foreground italic">None assigned</span>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {int.participants.map((p) => (
                                <span
                                  key={p.id}
                                  className="inline-flex items-center gap-0.5 rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium"
                                >
                                  <Users className="h-2.5 w-2.5 mr-0.5 text-muted-foreground" />
                                  {p.user.firstName} {p.user.lastName}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">{getStatusBadge(int.status)}</td>

                        {/* Evaluation / Feedback summary */}
                        <td className="px-4 py-3 text-xs">
                          {hasFeedback ? (
                            <button
                              onClick={() => setViewFeedbackInterview(int)}
                              className="flex items-center gap-1 rounded bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-400"
                              title="Click to view full feedback ratings"
                            >
                              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                              <span>{avgRating} / 5.0</span>
                              <span className="text-[10px] text-muted-foreground ml-0.5">
                                ({int.feedbacks!.length})
                              </span>
                            </button>
                          ) : (
                            <span className="text-muted-foreground text-xs italic">
                              Pending
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Submit Feedback Action */}
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 px-2 text-xs gap-1"
                              onClick={() => {
                                setFeedbackInterview(int)
                                resetFeedbackForm()
                              }}
                              title="Submit interview evaluation feedback"
                            >
                              <Star className="h-3 w-3" />
                              Feedback
                            </Button>

                            {/* Reschedule Action (for active interviews) */}
                            {int.status !== InterviewStatus.COMPLETED &&
                              int.status !== InterviewStatus.CANCELLED && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 px-2 text-xs gap-1"
                                  onClick={() => openRescheduleModal(int)}
                                  title="Reschedule interview date/time"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  Reschedule
                                </Button>
                              )}

                            {/* Complete Action */}
                            {int.status === InterviewStatus.SCHEDULED && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 px-2 text-xs text-emerald-600 hover:text-emerald-700"
                                onClick={() =>
                                  updateStatusMutation.mutate({
                                    id: int.id,
                                    status: InterviewStatus.COMPLETED,
                                  })
                                }
                                title="Mark as Completed"
                              >
                                <CheckCircle className="mr-1 h-3 w-3" />
                                Done
                              </Button>
                            )}

                            {/* Cancel Action */}
                            {int.status === InterviewStatus.SCHEDULED && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs text-rose-600 hover:text-rose-700"
                                onClick={() =>
                                  updateStatusMutation.mutate({
                                    id: int.id,
                                    status: InterviewStatus.CANCELLED,
                                    reason: 'Cancelled by recruiter',
                                  })
                                }
                                title="Cancel Interview"
                              >
                                <XCircle className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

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

            <h2 className="text-xl font-bold">Schedule Interview</h2>
            <p className="mb-4 text-xs text-muted-foreground">
              Select candidate, date, time, and team members to conduct the interview.
            </p>

            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              {/* Select Candidate / Application */}
              <div>
                <Label htmlFor="candidate">Select Candidate / Application *</Label>
                <select
                  id="candidate"
                  className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  value={scheduleForm.applicationId}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, applicationId: e.target.value })
                  }
                  required
                >
                  <option value="">-- Choose Candidate --</option>
                  {applications?.data.map((app) => (
                    <option key={app.id} value={app.id}>
                      {app.candidateName} — {app.jobPosition?.title || 'Unknown Role'} ({app.referenceNumber})
                    </option>
                  ))}
                </select>
              </div>

              {/* Round Name */}
              <div>
                <Label htmlFor="round">Interview Round *</Label>
                <Input
                  id="round"
                  placeholder="e.g. Technical Screening / System Design / HR Round"
                  value={scheduleForm.round}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, round: e.target.value })}
                  required
                />
                <div className="mt-1.5 flex flex-wrap gap-1 text-xs">
                  <span className="text-muted-foreground mr-1 text-[11px]">Presets:</span>
                  {['Screening', 'Technical Round 1', 'System Design', 'HR Round'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      className="rounded bg-muted px-1.5 py-0.5 text-[11px] hover:bg-muted/80"
                      onClick={() => setScheduleForm({ ...scheduleForm, round: r })}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={scheduleForm.date}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="time">Start Time *</Label>
                  <Input
                    id="time"
                    type="time"
                    value={scheduleForm.time}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Mode Selection */}
              <div>
                <Label>Interview Mode</Label>
                <div className="mt-1 flex gap-4">
                  <label className="flex items-center gap-1.5 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="mode"
                      value={InterviewMode.ONLINE}
                      checked={scheduleForm.mode === InterviewMode.ONLINE}
                      onChange={() =>
                        setScheduleForm({ ...scheduleForm, mode: InterviewMode.ONLINE })
                      }
                    />
                    <span>Online (Google Meet / Zoom)</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="mode"
                      value={InterviewMode.OFFLINE}
                      checked={scheduleForm.mode === InterviewMode.OFFLINE}
                      onChange={() =>
                        setScheduleForm({ ...scheduleForm, mode: InterviewMode.OFFLINE })
                      }
                    />
                    <span>In-Person</span>
                  </label>
                </div>
              </div>

              {/* Meeting Link or Location */}
              {scheduleForm.mode === InterviewMode.ONLINE ? (
                <div>
                  <Label htmlFor="meetingUrl">Meeting URL</Label>
                  <Input
                    id="meetingUrl"
                    type="url"
                    placeholder="https://meet.google.com/..."
                    value={scheduleForm.meetingUrl}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, meetingUrl: e.target.value })
                    }
                  />
                </div>
              ) : (
                <div>
                  <Label htmlFor="location">Location / Office Room</Label>
                  <Input
                    id="location"
                    placeholder="e.g. Conference Room 3B"
                    value={scheduleForm.location}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, location: e.target.value })
                    }
                  />
                </div>
              )}

              {/* Interviewers Checkboxes */}
              <div>
                <Label>Assign Interviewers</Label>
                <div className="mt-1.5 max-h-32 overflow-y-auto rounded-md border p-2 space-y-1 text-sm bg-muted/20">
                  {!staffUsers || staffUsers.length === 0 ? (
                    <p className="text-xs text-muted-foreground p-1">No staff users found</p>
                  ) : (
                    staffUsers.map((u) => (
                      <label
                        key={u.id}
                        className="flex items-center gap-2 p-1 rounded hover:bg-muted/50 cursor-pointer text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={scheduleForm.selectedInterviewerIds.includes(u.id)}
                          onChange={() => handleInterviewerToggle(u.id)}
                        />
                        <span className="font-medium">
                          {u.firstName} {u.lastName}
                        </span>
                        <span className="text-muted-foreground text-[10px]">
                          ({u.role})
                        </span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              {/* Notes */}
              <div>
                <Label htmlFor="notes">Notes for Interviewers (optional)</Label>
                <textarea
                  id="notes"
                  rows={2}
                  className="w-full rounded-md border border-input bg-background p-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Specific topics to cover, candidate concerns..."
                  value={scheduleForm.notes}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, notes: e.target.value })
                  }
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsScheduleModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Schedule Interview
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
              Candidate: <strong>{feedbackInterview.application?.candidateName}</strong> • {feedbackInterview.round}
            </p>

            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              {/* Rating sliders / selects (1-5) */}
              <div className="grid grid-cols-2 gap-3 rounded-lg border p-3 bg-muted/20">
                <div>
                  <Label className="text-xs">Technical (1-5)</Label>
                  <select
                    className="mt-1 h-9 w-full rounded border bg-background px-2 text-xs"
                    value={feedbackForm.technicalRating}
                    onChange={(e) =>
                      setFeedbackForm({ ...feedbackForm, technicalRating: Number(e.target.value) })
                    }
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} - {n === 5 ? 'Excellent' : n === 4 ? 'Good' : n === 3 ? 'Average' : n === 2 ? 'Below Average' : 'Poor'}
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
                      setFeedbackForm({ ...feedbackForm, communicationRating: Number(e.target.value) })
                    }
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} - {n === 5 ? 'Excellent' : n === 4 ? 'Good' : n === 3 ? 'Average' : n === 2 ? 'Below Average' : 'Poor'}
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
                      setFeedbackForm({ ...feedbackForm, problemSolvingRating: Number(e.target.value) })
                    }
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} - {n === 5 ? 'Excellent' : n === 4 ? 'Good' : n === 3 ? 'Average' : n === 2 ? 'Below Average' : 'Poor'}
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
                      setFeedbackForm({ ...feedbackForm, overallRating: Number(e.target.value) })
                    }
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} - {n === 5 ? 'Strong Yes' : n === 4 ? 'Yes' : n === 3 ? 'Neutral' : n === 2 ? 'No' : 'Strong No'}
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
                    Hold (Borderline / Compare other candidates)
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
                  placeholder="Strong knowledge of architecture, quick problem solver..."
                  value={feedbackForm.strengths}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, strengths: e.target.value })}
                />
              </div>

              {/* Improvements */}
              <div>
                <Label>Areas for Improvement</Label>
                <textarea
                  rows={2}
                  className="w-full rounded-md border border-input bg-background p-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Needs deeper understanding of database performance..."
                  value={feedbackForm.improvements}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, improvements: e.target.value })}
                />
              </div>

              {/* General feedback */}
              <div>
                <Label>General Evaluation Remarks</Label>
                <textarea
                  rows={2}
                  className="w-full rounded-md border border-input bg-background p-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Summary of performance and cultural fit..."
                  value={feedbackForm.generalFeedback}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, generalFeedback: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setFeedbackInterview(null)}>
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
              {viewFeedbackInterview.application?.candidateName} • {viewFeedbackInterview.round}
            </p>

            {!viewFeedbackInterview.feedbacks || viewFeedbackInterview.feedbacks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No feedback has been submitted for this interview round yet.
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
                      <div>{getRecommendationBadge(fb.recommendation)}</div>
                    </div>

                    {/* Ratings Grid */}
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

                    {/* Strengths & Improvements */}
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
              {rescheduleInterview.application?.candidateName} — {rescheduleInterview.round}
            </p>

            <form onSubmit={handleRescheduleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>New Date *</Label>
                  <Input
                    type="date"
                    value={rescheduleForm.date}
                    onChange={(e) => setRescheduleForm({ ...rescheduleForm, date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>New Start Time *</Label>
                  <Input
                    type="time"
                    value={rescheduleForm.time}
                    onChange={(e) => setRescheduleForm({ ...rescheduleForm, time: e.target.value })}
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
                    onChange={(e) => setRescheduleForm({ ...rescheduleForm, meetingUrl: e.target.value })}
                  />
                </div>
              ) : (
                <div>
                  <Label>Location</Label>
                  <Input
                    placeholder="Conference Room 2"
                    value={rescheduleForm.location}
                    onChange={(e) => setRescheduleForm({ ...rescheduleForm, location: e.target.value })}
                  />
                </div>
              )}

              <div>
                <Label>Reason for Rescheduling</Label>
                <Input
                  placeholder="e.g. Candidate requested later time / Interviewer conflict"
                  value={rescheduleForm.reason}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, reason: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setRescheduleInterview(null)}>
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
