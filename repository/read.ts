export class ServiceProblemError extends Error {
  constructor() {
    super('The service did not answer')
    this.name = 'ServiceProblemError'
  }
}

export async function read<T>(
  request: () => Promise<{ data?: T; response: Response }>,
): Promise<T | null> {
  let result: { data?: T; response: Response }
  try {
    result = await request()
  } catch {
    throw new ServiceProblemError()
  }
  if (result.response.status >= 500) throw new ServiceProblemError()
  return result.data ?? null
}
