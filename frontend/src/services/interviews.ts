import { api } from '@/lib/api'
import {
  Interview,
  InterviewFeedback,
  FeedbackRecommendation,
  FeedbackSummary,
  InterviewMode,
  InterviewStatus,
  PaginatedResponse,
} from '@/types'

export interface QueryInterviewsParams {
  status?: InterviewStatus
  applicationId?: string
  timeframe?: 'upcoming' | 'today' | 'completed' | 'all'
  interviewerId?: string
  page?: number
  limit?: number
}

export interface CreateInterviewInput {
  applicationId: string
  round: string
  scheduledDate?: string
  scheduledTime?: string
  endTime?: string
  mode?: InterviewMode
  meetingUrl?: string
  location?: string
  status?: InterviewStatus
  notes?: string
  interviewerIds?: string[]
}

export interface UpdateInterviewInput extends Partial<CreateInterviewInput> {}

export interface SubmitFeedbackInput {
  technicalRating: number
  communicationRating: number
  problemSolvingRating: number
  overallRating: number
  strengths?: string
  improvements?: string
  generalFeedback?: string
  recommendation: FeedbackRecommendation
}

export interface RescheduleInterviewInput {
  scheduledDate: string
  scheduledTime?: string
  reason?: string
  meetingUrl?: string
  location?: string
}

export const interviewsApi = {
  getAll: async (params?: QueryInterviewsParams) => {
    const response = await api.get<PaginatedResponse<Interview>>('/interviews', {
      params,
    })
    return response.data
  },

  getById: async (id: string) => {
    const response = await api.get<Interview>(`/interviews/${id}`)
    return response.data
  },

  create: async (data: CreateInterviewInput) => {
    const response = await api.post<Interview>('/interviews', data)
    return response.data
  },

  update: async (id: string, data: UpdateInterviewInput) => {
    const response = await api.patch<Interview>(`/interviews/${id}`, data)
    return response.data
  },

  reschedule: async (id: string, data: RescheduleInterviewInput) => {
    const response = await api.patch<Interview>(`/interviews/${id}/reschedule`, data)
    return response.data
  },

  updateStatus: async (id: string, status: InterviewStatus, reason?: string) => {
    const response = await api.patch<Interview>(`/interviews/${id}/status`, {
      status,
      reason,
    })
    return response.data
  },

  delete: async (id: string) => {
    const response = await api.delete(`/interviews/${id}`)
    return response.data
  },

  // Feedback methods
  submitFeedback: async (interviewId: string, data: SubmitFeedbackInput) => {
    const response = await api.post<InterviewFeedback>(`/interviews/${interviewId}/feedback`, data)
    return response.data
  },

  getFeedback: async (interviewId: string) => {
    const response = await api.get<InterviewFeedback[]>(`/interviews/${interviewId}/feedback`)
    return response.data
  },

  getFeedbackSummary: async (interviewId: string) => {
    const response = await api.get<FeedbackSummary>(`/interviews/${interviewId}/feedback/summary`)
    return response.data
  },
}
