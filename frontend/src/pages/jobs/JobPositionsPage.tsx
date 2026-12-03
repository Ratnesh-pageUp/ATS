import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Plus,
  Search,
  Briefcase,
  MapPin,
  Users,
  Copy,
  ExternalLink,
  Loader2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { jobPositionsApi, CreateJobPositionInput } from '@/services/jobPositions'
import { JobPositionStatus } from '@/types'

export function JobPositionsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<JobPositionStatus | ''>('')
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Form State
  const [formData, setFormData] = useState<CreateJobPositionInput>({
    title: '',
    department: '',
    location: '',
    type: 'Full-time',
    description: '',
    requirements: '',
    openings: 1,
    status: JobPositionStatus.ACTIVE,
  })

  // Queries
  const { data, isLoading } = useQuery({
    queryKey: ['job-positions', { search, status: statusFilter }],
    queryFn: () =>
      jobPositionsApi.getAll({
        search: search || undefined,
        status: statusFilter || undefined,
        limit: 50,
      }),
  })

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: CreateJobPositionInput) => jobPositionsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-positions'] })
      toast.success('Job position created successfully')
      setIsModalOpen(false)
      setFormData({
        title: '',
        department: '',
        location: '',
        type: 'Full-time',
        description: '',
        requirements: '',
        openings: 1,
        status: JobPositionStatus.ACTIVE,
      })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create job position')
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: JobPositionStatus }) =>
      jobPositionsApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-positions'] })
      toast.success('Job status updated')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update status')
    },
  })

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim()) {
      toast.error('Job title is required')
      return
    }
    createMutation.mutate(formData)
  }

  const copyApplyLink = (jobId: string) => {
    const url = `${window.location.origin}/apply/${jobId}`
    navigator.clipboard.writeText(url)
    toast.success('Application link copied to clipboard!')
  }

  const getStatusBadge = (status: JobPositionStatus) => {
    switch (status) {
      case JobPositionStatus.ACTIVE:
        return <Badge variant="success">Active</Badge>
      case JobPositionStatus.DRAFT:
        return <Badge variant="secondary">Draft</Badge>
      case JobPositionStatus.CLOSED:
        return <Badge variant="destructive">Closed</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Job Positions</h1>
          <p className="text-sm text-muted-foreground">
            Manage your open roles and candidate hiring pipelines
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/apply" target="_blank">
            <Button variant="outline" size="sm" className="gap-1.5">
              <ExternalLink className="h-4 w-4" />
              Public Careers Page
            </Button>
          </Link>
          <Button onClick={() => setIsModalOpen(true)} size="sm" className="gap-1.5">
            <Plus className="h-4 w-4" />
            Create Position
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search job title, department, or location..."
                className="pl-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as JobPositionStatus | '')}
              >
                <option value="">All Statuses</option>
                <option value={JobPositionStatus.ACTIVE}>Active</option>
                <option value={JobPositionStatus.DRAFT}>Draft</option>
                <option value={JobPositionStatus.CLOSED}>Closed</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Jobs Table / List */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">
            Positions ({data?.meta.total ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : !data?.data || data.data.length === 0 ? (
            <div className="py-12 text-center">
              <Briefcase className="mx-auto h-10 w-10 text-muted-foreground/60" />
              <p className="mt-2 text-sm font-medium">No job positions found</p>
              <p className="text-xs text-muted-foreground">
                Get started by creating your first job position.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs font-medium uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Role & Dept</th>
                    <th className="px-4 py-3">Location & Type</th>
                    <th className="px-4 py-3 text-center">Openings</th>
                    <th className="px-4 py-3 text-center">Applications</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.data.map((job) => (
                    <tr key={job.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <Link
                          to={`/applications?jobPositionId=${job.id}`}
                          className="font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          {job.title}
                        </Link>
                        <div className="text-xs text-muted-foreground">
                          {job.department || 'General'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{job.location || 'Remote'}</span>
                        </div>
                        <div className="text-xs">{job.type || 'Full-time'}</div>
                      </td>
                      <td className="px-4 py-3 text-center font-medium">
                        {job.openings}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Link
                          to={`/applications?jobPositionId=${job.id}`}
                          className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-xs font-medium hover:bg-muted/80"
                        >
                          <Users className="h-3 w-3" />
                          <span>{job._count?.applications ?? 0}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3">{getStatusBadge(job.status)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2 text-xs"
                            onClick={() => copyApplyLink(job.id)}
                            title="Copy candidate application link"
                          >
                            <Copy className="mr-1 h-3.5 w-3.5" />
                            Copy Link
                          </Button>
                          <select
                            className="h-8 rounded border border-input bg-background px-2 text-xs focus:outline-none"
                            value={job.status}
                            onChange={(e) =>
                              updateStatusMutation.mutate({
                                id: job.id,
                                status: e.target.value as JobPositionStatus,
                              })
                            }
                          >
                            <option value={JobPositionStatus.ACTIVE}>Active</option>
                            <option value={JobPositionStatus.DRAFT}>Draft</option>
                            <option value={JobPositionStatus.CLOSED}>Closed</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Simple Functional Modal for Create Job */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border bg-background p-6 shadow-xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-bold">Create Job Position</h2>
            <p className="mb-4 text-xs text-muted-foreground">
              Add a new job vacancy for candidates to apply to.
            </p>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Job Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g. Senior Frontend Engineer"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    placeholder="e.g. Engineering"
                    value={formData.department}
                    onChange={(e) =>
                      setFormData({ ...formData, department: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    placeholder="e.g. Remote / New York"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="type">Employment Type</Label>
                  <select
                    id="type"
                    className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="openings">Openings</Label>
                  <Input
                    id="openings"
                    type="number"
                    min={1}
                    value={formData.openings}
                    onChange={(e) =>
                      setFormData({ ...formData, openings: Number(e.target.value) || 1 })
                    }
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Job Description</Label>
                <textarea
                  id="description"
                  rows={3}
                  className="w-full rounded-md border border-input bg-background p-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Describe the role responsibilities..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <div>
                <Label htmlFor="requirements">Requirements</Label>
                <textarea
                  id="requirements"
                  rows={3}
                  className="w-full rounded-md border border-input bg-background p-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Skills, qualifications, years of experience required..."
                  value={formData.requirements}
                  onChange={(e) =>
                    setFormData({ ...formData, requirements: e.target.value })
                  }
                />
              </div>

              <div>
                <Label htmlFor="status">Initial Status</Label>
                <select
                  id="status"
                  className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as JobPositionStatus,
                    })
                  }
                >
                  <option value={JobPositionStatus.ACTIVE}>Active (Visible to applicants)</option>
                  <option value={JobPositionStatus.DRAFT}>Draft (Internal only)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Create Position
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
