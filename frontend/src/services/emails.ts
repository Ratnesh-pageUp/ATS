import { api } from '@/lib/api'
import { PaginatedResponse } from '@/types'

export interface EmailTemplate {
  id: string
  name: string
  type: string
  subject: string
  body: string
  isActive: boolean
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

export interface EmailLog {
  id: string
  templateId?: string
  toEmails: string[]
  ccEmails: string[]
  bccEmails: string[]
  subject: string
  body: string
  status: string
  errorMessage?: string
  retryCount: number
  sentById?: string
  sentAt?: string
  createdAt: string
  template?: {
    id: string
    name: string
    type: string
  }
  sentBy?: {
    id: string
    firstName: string
    lastName: string
    email: string
  }
}

export interface CreateEmailTemplateInput {
  name: string
  type: string
  subject: string
  body: string
  isActive?: boolean
}

export const emailsApi = {
  getTemplates: async () => {
    const response = await api.get<EmailTemplate[]>('/email-templates')
    return response.data
  },

  getTemplateById: async (id: string) => {
    const response = await api.get<EmailTemplate>(`/email-templates/${id}`)
    return response.data
  },

  createTemplate: async (data: CreateEmailTemplateInput) => {
    const response = await api.post<EmailTemplate>('/email-templates', data)
    return response.data
  },

  updateTemplate: async (id: string, data: Partial<CreateEmailTemplateInput>) => {
    const response = await api.patch<EmailTemplate>(`/email-templates/${id}`, data)
    return response.data
  },

  deleteTemplate: async (id: string) => {
    const response = await api.delete(`/email-templates/${id}`)
    return response.data
  },

  sendTestEmail: async (toEmail: string, templateType: string, variables?: Record<string, string>) => {
    const response = await api.post('/email-templates/test-send', {
      toEmail,
      templateType,
      variables,
    })
    return response.data
  },

  getLogs: async (params?: { status?: string; page?: number; limit?: number }) => {
    const response = await api.get<PaginatedResponse<EmailLog>>('/email-templates/logs', {
      params,
    })
    return response.data
  },
}
