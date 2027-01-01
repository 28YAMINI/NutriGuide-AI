
import api from './api'

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type MealPlanFocus =
    | 'BALANCED'
    | 'DAILY'
    | 'BUDGET_FRIENDLY'
    | 'HIGH_PROTEIN'
    | 'LOW_CARB'

export interface MealPlanRequest {
  days: number
  mealsPerDay: number
  focus?: MealPlanFocus
}

export interface MealPlanTargets {
  dailyCalories: number
  proteinGrams: number
  carbsGrams: number
  fatGrams: number
}

export interface MealPlanResponse {
  plan: string
  targets: MealPlanTargets
  generatedAt: string
}

export interface MealPlanDetailResponse {
  id: number
  planDate: string
  totalCalories: number
  totalProtein: number
  totalCarbs: number
  totalFat: number
  plan: string
  generatedAt: string
}

export interface MealPlanHistoryResponse {
  plans: MealPlanDetailResponse[]
  total: number
}

/* ------------------------------------------------------------------ */
/* Service                                                             */
/* ------------------------------------------------------------------ */

export const mealPlanService = {
  generate(
      request: MealPlanRequest,
  ): Promise<MealPlanDetailResponse> {
    return api
        .post<MealPlanDetailResponse>('/meal-plans/generate', request)
        .then((response) => response.data)
  },

  getByDate(date: string): Promise<MealPlanDetailResponse> {
    return api
      .get<MealPlanDetailResponse>(`/meal-plans/date/${date}`)
      .then((response) => response.data)
  },

  getById(id: number): Promise<MealPlanDetailResponse> {
    return api
      .get<MealPlanDetailResponse>(`/meal-plans/${id}`)
      .then((response) => response.data)
  },

  getHistory(
    from: string,
    to: string,
  ): Promise<MealPlanHistoryResponse> {
    return api
      .get<MealPlanHistoryResponse>('/meal-plans/history', {
        params: { from, to },
      })
      .then((response) => response.data)
  },
}

