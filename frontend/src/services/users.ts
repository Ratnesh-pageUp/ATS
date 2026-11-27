import { api } from '@/lib/api'
import { User, UserRole, UserStatus } from '@/types'

export interface CreateUserInput {
  email: string
  password: string
  firstName: string
  lastName: string
  role: UserRole
  status?: UserStatus
  phone?: string
}

export interface UpdateUserInput {
  firstName?: string
  lastName?: string
  role?: UserRole
  status?: UserStatus
  phone?: string
}

export const usersApi = {
  getAll: async (params?: { role?: UserRole; status?: UserStatus; search?: string }) => {
    const response = await api.get<User[]>('/users', {
      params,
    })
    return response.data
  },

  getById: async (id: string) => {
    const response = await api.get<User>(`/users/${id}`)
    return response.data
  },

  create: async (data: CreateUserInput) => {
    const response = await api.post<User>('/users', data)
    return response.data
  },

  update: async (id: string, data: UpdateUserInput) => {
    const response = await api.patch<User>(`/users/${id}`, data)
    return response.data
  },

  resetPassword: async (id: string, newPassword: string) => {
    const response = await api.patch(`/users/${id}/password`, { newPassword })
    return response.data
  },

  toggleStatus: async (id: string) => {
    const response = await api.patch<User>(`/users/${id}/toggle-status`)
    return response.data
  },

  delete: async (id: string) => {
    const response = await api.delete(`/users/${id}`)
    return response.data
  },
}
