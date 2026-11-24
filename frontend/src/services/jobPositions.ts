import { api } from '@/lib/api'
import { JobPosition, JobPositionStatus, PaginatedResponse } from '@/types'

export interface QueryJobPositionsParams {
  status?: JobPositionStatus | ''
  search?: string
  department?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface CreateJobPositionInput {
  title: string
  department?: string
  location?: string
  type?: string
  description?: string
  requirements?: string
  status?: JobPositionStatus
  openings?: number
}

export const jobPositionsApi = {
  // Staff: list with filters & pagination
  getAll: async (params?: QueryJobPositionsParams) => {
    const response = await api.get<PaginatedResponse<JobPosition>>('/job-positions', {
      params,
    })
    return response.data
  },

  // Public: get active job positions (no auth required)
  getActive: async () => {
    const response = await api.get<JobPosition[]>('/job-positions/active')
    return response.data
  },

  getById: async (id: string) => {
    const response = await api.get<JobPosition>(`/job-positions/${id}`)
    return response.data
  },

  create: async (data: CreateJobPositionInput) => {
    const response = await api.post<JobPosition>('/job-positions', data)
    return response.data
  },

  update: async (id: string, data: Partial<CreateJobPositionInput>) => {
    const response = await api.patch<JobPosition>(`/job-positions/${id}`, data)
    return response.data
  },

  updateStatus: async (id: string, status: JobPositionStatus) => {
    const response = await api.patch<JobPosition>(`/job-positions/${id}/status`, { status })
    return response.data
  },

  delete: async (id: string) => {
    const response = await api.delete(`/job-positions/${id}`)
    return response.data
  },
}
