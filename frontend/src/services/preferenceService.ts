import api from './api'

export type DietType =
  | 'VEGETARIAN'
  | 'NON_VEGETARIAN'
  | 'VEGAN'
  | 'EGGETARIAN'
  | 'FLEXITARIAN'

export type BudgetLevel =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'

export interface PreferenceRequest {
  dietType: DietType
  budgetLevel: BudgetLevel
  region?: string
  allergies?: string[]
  excludedFoods?: string
}

export interface PreferenceResponse {
  userId?: number
  dietType: DietType
  budgetLevel: BudgetLevel
  region?: string
  allergies: string[]
  excludedFoods?: string
}

export const preferenceService = {
  async getPreferences(): Promise<PreferenceResponse> {
    const response =
      await api.get<PreferenceResponse>('/preferences')

    return response.data
  },

  async savePreferences(
    request: PreferenceRequest,
  ): Promise<PreferenceResponse> {
    const response =
      await api.put<PreferenceResponse>(
        '/preferences',
        request,
      )

    return response.data
  },

  async get(): Promise<PreferenceResponse> {
    return this.getPreferences()
  },

  async save(
    request: PreferenceRequest,
  ): Promise<PreferenceResponse> {
    return this.savePreferences(request)
  },

  async upsert(
    request: PreferenceRequest,
  ): Promise<PreferenceResponse> {
    return this.savePreferences(request)
  },
}

