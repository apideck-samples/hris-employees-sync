import { Apideck } from '@apideck/unify'
import camelCaseKeys from 'camelcase-keys-deep'
import { decode } from 'jsonwebtoken'

export const initApideck = (jwt: string): Apideck => {
  if (!jwt) throw new Error('JWT is required')

  const decoded: unknown = decode(jwt)
  if (!decoded || typeof decoded !== 'object') {
    throw new Error('Invalid JWT')
  }

  const { applicationId, consumerId } = camelCaseKeys(decoded as Record<string, any>) as {
    applicationId?: string
    consumerId?: string
  }
  if (!applicationId) throw new Error('Missing applicationId in JWT')
  if (!consumerId) throw new Error('Missing consumerId in JWT')
  if (!process.env.API_KEY) throw new Error('API_KEY env var is not set')

  return new Apideck({
    apiKey: process.env.API_KEY,
    appId: applicationId,
    consumerId
  })
}
