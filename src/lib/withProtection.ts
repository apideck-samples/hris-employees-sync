import type { VercelRequest, VercelResponse } from '@vercel/node'

type Handler = (
  req: VercelRequest,
  res: VercelResponse,
  ctx: { jwt: string; serviceId: string }
) => unknown | Promise<unknown>

interface Options {
  requireServiceId?: boolean
  requireBody?: boolean
}

export function withProtection(handler: Handler, options: Options = {}) {
  return async (req: VercelRequest, res: VercelResponse) => {
    const { jwt, serviceId } = req.query

    if (!jwt) return res.status(400).json({ message: 'JWT is required' })
    if (options.requireServiceId && !serviceId)
      return res.status(400).json({ message: 'Service ID is required' })
    if (options.requireBody && !req.body)
      return res.status(400).json({ message: 'Request body is required' })

    return handler(req, res, {
      jwt: jwt as string,
      serviceId: serviceId as string
    })
  }
}
