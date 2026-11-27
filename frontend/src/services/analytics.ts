import { api } from '@/lib/api'

export interface DashboardStats {
  applications: {
    total: number
    recent: number
    byStatus: Record<string, number>
    hiringRate: string
  }
  jobPositions: {
    total: number
    active: number
  }
  interviews: {
    total: number
    upcoming: number
    completed?: number
    byStatus: Record<string, number>
  }
  timeToHire: number | null
}

export interface PipelineStage {
  status: string
  label: string
  order: number
  count: number
}

export interface TimeToHireTrend {
  month: string
  avgDays: number
  hires: number
}

export interface InterviewMetrics {
  total: number
  completed: number
  completionRate: string
  averageRatings: {
    overall: string | null
    technical: string | null
    communication: string | null
    problemSolving: string | null
  }
}

export interface TopPosition {
  id: string
  title: string
  department: string | null
  applications: number
  status: string
}

export interface RecentActivity {
  id: string
  applicationId?: string
  type: string
  description: string
  createdAt: string
  candidate: {
    id?: string
    name: string
    referenceNumber: string
    jobTitle: string
  }
  performedBy: string | null
}

export const analyticsApi = {
  getDashboardStats: async () => {
    const response = await api.get<DashboardStats>('/analytics/dashboard')
    return response.data
  },

  getPipeline: async () => {
    const response = await api.get<PipelineStage[]>('/analytics/pipeline')
    return response.data
  },

  getTimeToHireTrend: async (months?: number) => {
    const response = await api.get<TimeToHireTrend[]>('/analytics/time-to-hire', {
      params: months ? { months } : undefined,
    })
    return response.data
  },

  getInterviewMetrics: async () => {
    const response = await api.get<InterviewMetrics>('/analytics/interviews')
    return response.data
  },

  getTopPositions: async (limit?: number) => {
    const response = await api.get<TopPosition[]>('/analytics/top-positions', {
      params: limit ? { limit } : undefined,
    })
    return response.data
  },

  getRecentActivity: async (limit?: number) => {
    const response = await api.get<RecentActivity[]>('/analytics/recent-activity', {
      params: limit ? { limit } : undefined,
    })
    return response.data
  },
}
