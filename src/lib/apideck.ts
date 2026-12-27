import { Apideck } from '@apideck/unify'
import { HTTPClient } from '@apideck/unify/lib/http'
import { decode } from 'jsonwebtoken'

/**
 * Creates a client that acts as the signed-in consumer.
 *
 * It sends the Vault session token to Apideck, not the server API key. Apideck
 * verifies the signature and expiry, and refuses the call if the app ID or the
 * consumer ID does not match the token. `decode()` does not verify anything, so
 * never use the decoded values together with the server API key.
 */
export const initApideck = (jwt: string): Apideck => {
  if (!jwt) {
    throw new Error('JWT is required')
  }
  if (!process.env.APP_ID) {
    throw new Error('APP_ID environment variable is not set')
  }

  const claims = decode(jwt)
  if (!claims || typeof claims !== 'object') {
    throw new Error('Invalid JWT token')
  }
  const consumerId = claims.consumerId ?? claims.consumer_id
  if (typeof consumerId !== 'string' || !consumerId) {
    throw new Error('Missing consumer ID in JWT token')
  }

  const httpClient = new HTTPClient()
  httpClient.addHook('beforeRequest', (request) => {
    request.headers.set('x-apideck-auth-type', 'JWT')
  })

  return new Apideck({
    apiKey: jwt,
    appId: process.env.APP_ID,
    consumerId,
    httpClient
  })
}

/** Webhook subscriptions belong to the app, not to one consumer. */
export const isWebhookSetupEnabled = () => process.env.ENABLE_WEBHOOK_SETUP === 'true'

/**
 * Creates a client with the server API key, for app-level webhook subscriptions.
 * A subscription receives the events of ALL consumers of the app, so never make
 * this available to visitors of a public deployment.
 */
export const initApideckAdmin = (): Apideck => {
  if (!isWebhookSetupEnabled()) throw new Error('Webhook setup is disabled')
  if (!process.env.API_KEY) throw new Error('API_KEY env var is not set')
  if (!process.env.APP_ID) throw new Error('APP_ID env var is not set')
  return new Apideck({ apiKey: process.env.API_KEY, appId: process.env.APP_ID })
}
