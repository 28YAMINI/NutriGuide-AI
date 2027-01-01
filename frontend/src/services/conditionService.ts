import api from './api'

export interface MedicalConditionResponse {
    id: number
    name: string
    description?: string
    active: boolean
}

export const conditionService = {
    async getAll(): Promise<MedicalConditionResponse[]> {
        const response = await api.get<MedicalConditionResponse[]>(
            '/medical-conditions',
        )

        return response.data
    },

    async getMine(): Promise<MedicalConditionResponse[]> {
        const response = await api.get<MedicalConditionResponse[]>(
            '/my/medical-conditions',
        )

        return response.data
    },

    async add(conditionId: number): Promise<MedicalConditionResponse> {
        const response =
            await api.post<MedicalConditionResponse>(
                '/my/medical-conditions',
                { conditionId },
            )

        return response.data
    },

    async remove(conditionId: number): Promise<void> {
        await api.delete(
            `/my/medical-conditions/${conditionId}`,
        )
    },
}