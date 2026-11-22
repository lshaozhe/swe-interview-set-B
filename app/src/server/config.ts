export const config = {
  port: Number(process.env.PORT ?? 3001),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  jwtSecret: process.env.JWT_SECRET || 'slotbook-dev-secret',
  paymentWebhookSecret: process.env.PAYMENT_WEBHOOK_SECRET || 'whsec_test_123',
  corsOrigin: process.env.CORS_ORIGIN ?? '*'
}
