import { read } from './read'
import type { ClientType } from './types'
import { write } from './write'

export const drugRepository = {
  async getDrugs(apiClient: ClientType, page?: number, perPage?: number) {
    const body = await read(() =>
      apiClient.GET('/api/drugs', {
        params: { query: { page, per_page: perPage } },
      }),
    )
    return body?.data ?? null
  },

  async updateDrug(
    apiClient: ClientType,
    id: number,
    body: { drugName: string; url: string; note?: string | null },
  ) {
    return write('updateDrug', () =>
      apiClient.PUT('/api/drugs/{id}', {
        params: { path: { id } },
        body: { drugName: body.drugName, url: body.url, note: body.note },
      }),
    )
  },

  async createDrug(
    apiClient: ClientType,
    body: { drugName: string; url: string },
  ) {
    return write('createDrug', () => apiClient.POST('/api/drugs', { body }))
  },

  async getDrug(apiClient: ClientType, id: number) {
    try {
      const result = await apiClient.GET('/api/drugs/{id}', {
        params: { path: { id } },
      })

      if (!result.data) return null

      return result.data.data
    } catch {
      return null
    }
  },
}
