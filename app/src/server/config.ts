// INTERVIEWER-ANNOTATION-START
// [DSO-03 · T1 · security] The JWT secret silently falls back to a hardcoded default if the env var is missing.
//     Look near: 'slotbook-dev-secret'
// INTERVIEWER-ANNOTATION-END
export const config = {
  port: Number(process.env.PORT ?? 3001),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  jwtSecret: process.env.JWT_SECRET || 'slotbook-dev-secret',
  paymentWebhookSecret: process.env.PAYMENT_WEBHOOK_SECRET || 'whsec_test_123',
  corsOrigin: process.env.CORS_ORIGIN ?? '*'
}
