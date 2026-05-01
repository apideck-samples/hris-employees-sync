export const fetcher = async (url: string) => {
  const res = await fetch(url)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err: any = new Error(data?.message || `Request failed (${res.status})`)
    err.status = res.status
    err.detail = data?.detail
    throw err
  }
  return data
}
