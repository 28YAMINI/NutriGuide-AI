import api from './api'

import type {
  GoalRequest,
  GoalResponse,
} from '../types/goal.types'

export const goalService = {
  async get(): Promise<GoalResponse> {
    const response =
      await api.get<GoalResponse>('/goals')

    return response.data
  },

  async getGoals(): Promise<GoalResponse> {
    return this.get()
  },

  async saveGoals(
    request: GoalRequest,
  ): Promise<GoalResponse> {
    const response =
      await api.put<GoalResponse>(
        '/goals',
        request,
      )

    return response.data
  },

  async save(
    request: GoalRequest,
  ): Promise<GoalResponse> {
    return this.saveGoals(request)
  },

  async upsert(
    request: GoalRequest,
  ): Promise<GoalResponse> {
    return this.saveGoals(request)
  },
}

