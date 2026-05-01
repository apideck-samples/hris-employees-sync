import type { VercelRequest, VercelResponse } from '@vercel/node'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { uuid } = req.query
  if (!uuid) return res.status(400).json({ message: 'uuid is required' })

  try {
    const upstream = await fetch(
      `https://webhook.site/token/${encodeURIComponent(
        uuid as string
      )}/requests?sorting=newest&per_page=50`
    )
    if (!upstream.ok) {
      const detail = await upstream.text()
      return res.status(upstream.status).json({ message: 'webhook.site error', detail })
    }
    const data = await upstream.json()
    res.json(data)
  } catch (error) {
    res
      .status(500)
      .json({ message: error instanceof Error ? error.message : 'Failed to fetch events' })
  }
}
