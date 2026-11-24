import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  Briefcase,
  MapPin,
  Clock,
  Upload,
  CheckCircle2,
  FileText,
  Loader2,
  ArrowLeft,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { jobPositionsApi } from '@/services/jobPositions'
import { applicationsApi, CreateApplicationPayload } from '@/services/applications'

export function ApplyPage() {
  const { jobId } = useParams<{ jobId?: string }>()
  const [selectedJobId, setSelectedJobId] = useState<string | null>(jobId || null)

  // Form State
  const [candidateName, setCandidateName] = useState('')
  const [candidateEmail, setCandidateEmail] = useState('')
  const [candidatePhone, setCandidatePhone] = useState('')
  const [yearsExperience, setYearsExperience] = useState<number | ''>('')
  const [portfolioUrl, setPortfolioUrl] = useState('')
  const [resumeFile, setResumeFile] = useState<File | null>(null)

  // Success State
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)

  // Update selected job if URL param changes
  useEffect(() => {
    if (jobId) {
      setSelectedJobId(jobId)
    }
  }, [jobId])

  // Fetch active job positions
  const { data: activeJobs, isLoading: jobsLoading } = useQuery({
    queryKey: ['active-job-positions'],
    queryFn: () => jobPositionsApi.getActive(),
  })

  // Selected job details
  const selectedJob = activeJobs?.find((j) => j.id === selectedJobId)

  // Submit Mutation
  const submitMutation = useMutation({
    mutationFn: (payload: CreateApplicationPayload) => applicationsApi.submit(payload),
    onSuccess: (data) => {
      setSubmittedRef(data.referenceNumber)
      toast.success('Application submitted successfully!')
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to submit application'
      toast.error(msg)
    },
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]

    if (!allowedMimes.includes(file.type)) {
      toast.error('Only PDF or DOC/DOCX files are supported')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Resume must be smaller than 5MB')
      return
    }

    setResumeFile(file)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedJobId) {
      toast.error('Please select a job position')
      return
    }
    if (!resumeFile) {
      toast.error('Please attach your resume file (PDF or DOCX)')
      return
    }

    submitMutation.mutate({
      jobPositionId: selectedJobId,
      candidateName,
      candidateEmail,
      candidatePhone,
      portfolioUrl: portfolioUrl || undefined,
      yearsExperience: Number(yearsExperience) || 0,
      resume: resumeFile,
    })
  }

  const resetForm = () => {
    setSubmittedRef(null)
    setCandidateName('')
    setCandidateEmail('')
    setCandidatePhone('')
    setYearsExperience('')
    setPortfolioUrl('')
    setResumeFile(null)
    setSelectedJobId(null)
  }

  // 1. Success Screen
  if (submittedRef) {
    return (
      <div className="container mx-auto max-w-xl px-4 py-16">
        <Card className="text-center shadow-lg">
          <CardContent className="pt-10 pb-8 space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Application Submitted!</h2>
            <p className="text-sm text-muted-foreground">
              Thank you for applying. We have received your details and resume.
            </p>

            <div className="my-6 rounded-lg border bg-muted/40 p-4">
              <span className="text-xs uppercase text-muted-foreground font-semibold">
                Your Reference Number
              </span>
              <div className="mt-1 font-mono text-xl font-bold text-primary">
                {submittedRef}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Please save this reference number to track your application status.
              </p>
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <Button onClick={resetForm} variant="outline">
                Apply for Another Role
              </Button>
              <Link to="/login">
                <Button variant="ghost">Staff Portal</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // 2. Application Form (when job is selected)
  if (selectedJobId) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-10">
        <div className="mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedJobId(null)}
            className="gap-1 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Open Positions
          </Button>
        </div>

        <Card className="shadow-md">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-xl">
                  {selectedJob?.title || 'Apply for Job'}
                </CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <span>{selectedJob?.department || 'General'}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {selectedJob?.location || 'Remote'}
                  </span>
                </CardDescription>
              </div>
              <Badge variant="outline">{selectedJob?.type || 'Full-time'}</Badge>
            </div>
            {selectedJob?.description && (
              <p className="mt-3 text-xs text-muted-foreground line-clamp-3">
                {selectedJob.description}
              </p>
            )}
          </CardHeader>

          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="candidateName">Full Name *</Label>
                <Input
                  id="candidateName"
                  placeholder="John Doe"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="candidateEmail">Email Address *</Label>
                  <Input
                    id="candidateEmail"
                    type="email"
                    placeholder="john@example.com"
                    value={candidateEmail}
                    onChange={(e) => setCandidateEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="candidatePhone">Phone Number *</Label>
                  <Input
                    id="candidatePhone"
                    type="tel"
                    placeholder="+1 234 567 8900"
                    value={candidatePhone}
                    onChange={(e) => setCandidatePhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="yearsExperience">Years of Experience *</Label>
                  <Input
                    id="yearsExperience"
                    type="number"
                    step="0.5"
                    min="0"
                    max="50"
                    placeholder="e.g. 4"
                    value={yearsExperience}
                    onChange={(e) =>
                      setYearsExperience(
                        e.target.value === '' ? '' : Number(e.target.value)
                      )
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="portfolioUrl">Portfolio / LinkedIn / GitHub</Label>
                  <Input
                    id="portfolioUrl"
                    type="url"
                    placeholder="https://github.com/..."
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                  />
                </div>
              </div>

              {/* Resume File Upload */}
              <div className="space-y-2">
                <Label htmlFor="resume">Resume / CV (PDF, DOCX, Max 5MB) *</Label>
                <div className="relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-6 text-center hover:border-primary/50 transition-colors">
                  <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm font-medium">
                    {resumeFile ? (
                      <span className="text-primary font-semibold flex items-center gap-1.5">
                        <FileText className="h-4 w-4" />
                        {resumeFile.name} ({(resumeFile.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    ) : (
                      'Click to upload or drag and drop your file here'
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Accepts PDF, DOC, DOCX up to 5MB
                  </p>
                  <input
                    id="resume"
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="absolute inset-0 cursor-pointer opacity-0"
                    onChange={handleFileChange}
                    required={!resumeFile}
                  />
                </div>
              </div>

              <div className="pt-4">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={submitMutation.isPending}
                >
                  {submitMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading & Submitting...
                    </>
                  ) : (
                    'Submit Application'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  // 3. Public Job Openings Browser (when no specific job selected)
  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <div className="text-center mb-10 space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Open Opportunities</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Explore our available roles and join our team. Submit your application in just a few minutes.
        </p>
      </div>

      {jobsLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : !activeJobs || activeJobs.length === 0 ? (
        <Card className="text-center py-12">
          <Briefcase className="mx-auto h-12 w-12 text-muted-foreground/60" />
          <h3 className="mt-3 text-lg font-semibold">No active job openings right now</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Please check back later or contact our recruitment team.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {activeJobs.map((job) => (
            <Card key={job.id} className="hover:border-primary/40 transition-colors">
              <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg">{job.title}</h3>
                    <Badge variant="outline">{job.type || 'Full-time'}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span>{job.department || 'General'}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {job.location || 'Remote'}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {job.openings} opening{job.openings > 1 ? 's' : ''}
                    </span>
                  </div>
                  {job.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-2">
                      {job.description}
                    </p>
                  )}
                </div>

                <div className="sm:self-center shrink-0">
                  <Button
                    onClick={() => setSelectedJobId(job.id)}
                    className="w-full sm:w-auto"
                  >
                    Apply Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
