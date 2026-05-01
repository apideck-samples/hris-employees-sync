export interface Session {
  applicationId: string
  consumerId: string
  iat?: number
  exp?: number
  jwt: string
}
