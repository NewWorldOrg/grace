import { read } from './read'
import type { ClientType } from './types'
import { write } from './write'

export const medicationRepository = {
  async getMedicationHistories(
    apiClient: ClientType,
    page?: number,
    perPage?: number,
  ) {
    const body = await read(() =>
      apiClient.GET('/api/medication-histories', {
        params: { query: { page, per_page: perPage } },
      }),
    )
    return body?.data ?? null
  },

  async updateMedicationHistory(
    apiClient: ClientType,
    id: number,
    body: {
      amount: number
      note?: string | null
      medicationDate?: string | null
    },
  ) {
    return write('updateMedicationHistory', () =>
      apiClient.PUT('/api/medication-histories/{id}', {
        params: { path: { id } },
        body: {
          amount: body.amount,
          note: body.note,
          medicationDate: body.medicationDate,
        },
      }),
    )
  },

  async createMedicationHistory(
    apiClient: ClientType,
    body: { drugId: number; amount: number; medicationDate: string },
  ) {
    return write('createMedicationHistory', () =>
      apiClient.POST('/api/medication-histories', { body }),
    )
  },

  async deleteMedicationHistory(apiClient: ClientType, id: number) {
    return write('deleteMedicationHistory', () =>
      apiClient.DELETE('/api/medication-histories/{id}', {
        params: { path: { id } },
      }),
    )
  },

  async getMedicationHistory(apiClient: ClientType, id: number) {
    try {
      const result = await apiClient.GET('/api/medication-histories/{id}', {
        params: { path: { id } },
      })

      if (!result.data) return null

      return result.data.data
    } catch {
      return null
    }
  },
}
