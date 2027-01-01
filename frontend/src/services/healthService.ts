import api from './api'

import type {
  HealthVitalsRequest,
  HealthVitalsResponse,
  MedicalConditionResponse,
} from '../types/health.types'

export const healthService = {
  async getVitals(): Promise<HealthVitalsResponse> {
    const response = await api.get<HealthVitalsResponse>(
        '/health/vitals',
    )

    return response.data
  },

  async saveVitals(
      request: HealthVitalsRequest,
  ): Promise<HealthVitalsResponse> {
    const response = await api.put<HealthVitalsResponse>(
        '/health/vitals',
        request,
    )

    return response.data
  },

  async upsertVitals(
      request: HealthVitalsRequest,
  ): Promise<HealthVitalsResponse> {
    return this.saveVitals(request)
  },

  async getConditions(): Promise<MedicalConditionResponse[]> {
    const response = await api.get<MedicalConditionResponse[]>(
        '/medical-conditions',
    )

    return response.data
  },

  async addCondition(
      conditionId: number,
  ): Promise<MedicalConditionResponse> {
    const response =
        await api.post<MedicalConditionResponse>(
            '/health/conditions',
            { conditionId },
        )

    return response.data
  },

  async removeCondition(
      conditionId: number,
  ): Promise<void> {
    await api.delete(
        `/health/conditions/${conditionId}`,
    )
  },
}