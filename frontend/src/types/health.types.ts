
export interface HealthVitalsRequest {
  age: number
  gender: string
  height: number
  weight: number
}

export interface HealthVitalsResponse {
  id?: number
  userId?: number

  age?: number
  gender?: string

  height?: number
  weight?: number

  // Alternative names supported if your backend returns them
  heightCm?: number
  weightKg?: number

  bmi?: number

  bloodPressureSystolic?: number
  bloodPressureDiastolic?: number
}

export interface MedicalConditionResponse {
  id: number
  name: string
  description?: string
  active?: boolean
}
export interface UserMedicalConditionResponse {
  conditionId: number
  condition: string
  severity?: string | null
  diagnosedDate?: string | null
  notes?: string | null
}


export type ConditionResponse = MedicalConditionResponse

