import { api } from '@/lib/api'
import { User, UserRole } from '@/types'

export const usersApi = {
  getAll: async (role?: UserRole) => {
    const response = await api.get<User[]>('/users', {
      params: role ? { role } : undefined,
    })
    return response.data
  },

  getById: async (id: string) => {
    const response = await api.get<User>(`/users/${id}`)
    return response.data
  },
}
