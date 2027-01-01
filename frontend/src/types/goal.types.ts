
export type PrimaryGoal =
  | 'WEIGHT_LOSS'
  | 'WEIGHT_GAIN'
  | 'MUSCLE_GAIN'
  | 'MAINTENANCE'
  | 'HEALTHY_LIFESTYLE'

export type ActivityLevel =
  | 'SEDENTARY'
  | 'LIGHT'
  | 'MODERATE'
  | 'ACTIVE'
  | 'VERY_ACTIVE'

export interface GoalRequest {
  primaryGoal: PrimaryGoal
  activityLevel: ActivityLevel
  sleepHours?: number
  waterIntakeMl?: number
}

export interface GoalResponse {
  userId: number
  primaryGoal: PrimaryGoal
  activityLevel: ActivityLevel
  targetCalories?: number
  targetProteinG?: number
  targetCarbsG?: number
  targetFatG?: number
  sleepHours?: number
  waterIntakeMl?: number
}
