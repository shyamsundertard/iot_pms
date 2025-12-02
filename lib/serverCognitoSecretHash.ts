import { createHmac } from 'crypto';

/**
 * Calculate SECRET_HASH for AWS Cognito requests (server-side only)
 * SECRET_HASH = HMAC_SHA256(username + clientId, clientSecret)
 */
export function calculateSecretHashServer(
  username: string,
  clientId: string,
  clientSecret: string
): string {
  const message = username + clientId;
  const hash = createHmac('sha256', clientSecret).update(message).digest('base64');
  return hash;
}

