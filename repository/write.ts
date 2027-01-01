export async function write(
  name: string,
  request: () => Promise<{ error?: unknown; response: Response }>,
): Promise<boolean> {
  try {
    const { error, response } = await request()
    if (response.ok) return true
    console.error(`[${name}] ${response.status}`, error)
  } catch (e) {
    console.error(`[${name}]`, e)
  }
  return false
}
