import { api } from '@/lib/api'
import {
  Application,
  ApplicationDetail,
  ApplicationNote,
  ApplicationStatus,
  PaginatedResponse,
} from '@/types'

export interface QueryApplicationsParams {
  status?: ApplicationStatus | ''
  search?: string
  jobPositionId?: string
  assignedReviewerId?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface CreateApplicationPayload {
  jobPositionId: string
  candidateName: string
  candidateEmail: string
  candidatePhone: string
  portfolioUrl?: string
  yearsExperience: number
  resume: File
}

export interface CreateDirectApplicationPayload {
  candidateName: string
  candidateEmail: string
  candidatePhone: string
  yearsExperience: number
  portfolioUrl?: string
  jobPositionId?: string
  unlistedJobTitle?: string
  unlistedDepartment?: string
  notes?: string
  resume?: File
}

export interface ApplicationStats {
  total: number
  byStatus: {
    new: number
    screening: number
    interviewScheduled: number
    selected: number
    rejected: number
  }
}

export const applicationsApi = {
  // Public: submit application with resume
  submit: async (payload: CreateApplicationPayload) => {
    const formData = new FormData()
    formData.append('jobPositionId', payload.jobPositionId)
    formData.append('candidateName', payload.candidateName)
    formData.append('candidateEmail', payload.candidateEmail)
    formData.append('candidatePhone', payload.candidatePhone)
    if (payload.portfolioUrl) {
      formData.append('portfolioUrl', payload.portfolioUrl)
    }
    formData.append('yearsExperience', String(payload.yearsExperience))
    formData.append('resume', payload.resume)

    const response = await api.post<Application>('/applications', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  // Staff: list applications
  getAll: async (params?: QueryApplicationsParams) => {
    const response = await api.get<PaginatedResponse<Application>>('/applications', {
      params,
    })
    return response.data
  },

  // Staff: add candidate directly without public posting
  createDirect: async (payload: CreateDirectApplicationPayload) => {
    const formData = new FormData()
    formData.append('candidateName', payload.candidateName)
    formData.append('candidateEmail', payload.candidateEmail)
    formData.append('candidatePhone', payload.candidatePhone)
    formData.append('yearsExperience', String(payload.yearsExperience))
    if (payload.portfolioUrl) {
      formData.append('portfolioUrl', payload.portfolioUrl)
    }
    if (payload.jobPositionId) {
      formData.append('jobPositionId', payload.jobPositionId)
    }
    if (payload.unlistedJobTitle) {
      formData.append('unlistedJobTitle', payload.unlistedJobTitle)
    }
    if (payload.unlistedDepartment) {
      formData.append('unlistedDepartment', payload.unlistedDepartment)
    }
    if (payload.notes) {
      formData.append('notes', payload.notes)
    }
    if (payload.resume) {
      formData.append('resume', payload.resume)
    }

    const response = await api.post<Application>('/applications/direct', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  getById: async (id: string) => {
    const response = await api.get<ApplicationDetail>(`/applications/${id}`)
    return response.data
  },

  updateStatus: async (id: string, status: ApplicationStatus, reason?: string) => {
    const response = await api.patch<Application>(`/applications/${id}/status`, {
      status,
      reason,
    })
    return response.data
  },

  assignReviewer: async (id: string, reviewerId: string) => {
    const response = await api.patch<Application>(`/applications/${id}/assign-reviewer`, {
      reviewerId,
    })
    return response.data
  },

  getResumeUrl: async (id: string) => {
    const response = await api.get<{ url: string }>(`/applications/${id}/resume-url`)
    return response.data
  },

  getStatistics: async () => {
    const response = await api.get<ApplicationStats>('/applications/statistics')
    return response.data
  },

  // Notes Management
  getNotes: async (applicationId: string) => {
    const response = await api.get<ApplicationNote[]>(`/applications/${applicationId}/notes`)
    return response.data
  },

  addNote: async (applicationId: string, content: string) => {
    const response = await api.post<ApplicationNote>(`/applications/${applicationId}/notes`, {
      content,
    })
    return response.data
  },

  updateNote: async (noteId: string, content: string) => {
    const response = await api.patch<ApplicationNote>(`/applications/notes/${noteId}`, {
      content,
    })
    return response.data
  },

  deleteNote: async (noteId: string) => {
    const response = await api.delete(`/applications/notes/${noteId}`)
    return response.data
  },
}
