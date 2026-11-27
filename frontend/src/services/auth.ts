import { api } from '@/lib/api'
import { User } from '@/types'

export interface UpdateProfileInput {
  firstName: string
  lastName: string
  phone?: string
}

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}

export const authApi = {
  getMe: async () => {
    const response = await api.get<User>('/auth/me')
    return response.data
  },

  updateProfile: async (data: UpdateProfileInput) => {
    const response = await api.patch<User>('/auth/profile', data)
    return response.data
  },

  changePassword: async (data: ChangePasswordInput) => {
    const response = await api.patch('/auth/change-password', data)
    return response.data
  },
}
