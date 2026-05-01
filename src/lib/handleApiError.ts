import * as ApideckErrors from '@apideck/unify/models/errors'
import type { VercelResponse } from '@vercel/node'

export function handleApiError(res: VercelResponse, error: unknown, context = 'API error'): void {
  console.error(`[${context}]`, error)

  if (
    error instanceof ApideckErrors.BadRequestResponse ||
    error instanceof ApideckErrors.UnauthorizedResponse ||
    error instanceof ApideckErrors.NotFoundResponse ||
    error instanceof ApideckErrors.UnprocessableResponse ||
    error instanceof ApideckErrors.PaymentRequiredResponse
  ) {
    return void res.status(error.data$?.statusCode || 500).json({
      message: error.data$?.message || context,
      detail: error.data$
    })
  }

  if (error instanceof ApideckErrors.APIError) {
    return void res
      .status((error as any).statusCode || 500)
      .json({ message: error.message || context, detail: error })
  }

  const status = (error as any)?.statusCode || 500
  const message = error instanceof Error ? error.message : context
  res.status(status).json({ message, detail: error })
}
