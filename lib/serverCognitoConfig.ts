// Server-side AWS Cognito Configuration
// These values are only available on the server and never exposed to the client
// This file should ONLY be imported in server-side code (API routes, server components)
// 
// IMPORTANT: Use server-side only environment variables (without NEXT_PUBLIC_ prefix)
// NEXT_PUBLIC_ variables are only used as fallback for convenience but should be avoided

export const serverCognitoConfig = {
  region: process.env.AWS_REGION || process.env.NEXT_PUBLIC_AWS_REGION || 'ap-south-1',
  userPoolId: process.env.COGNITO_USER_POOL_ID || process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID || '',
  userPoolWebClientId: process.env.COGNITO_CLIENT_ID || process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID || '',
  userPoolClientSecret: process.env.COGNITO_CLIENT_SECRET || '', // NEVER use NEXT_PUBLIC_ for secret
};

// Validate configuration (only on server-side and in development)
// Check if we're in a server context (Node.js environment)
const isServer = typeof window === 'undefined';
if (isServer && process.env.NODE_ENV === 'development' && (!serverCognitoConfig.userPoolId || !serverCognitoConfig.userPoolWebClientId)) {
  console.warn(
    '⚠️ AWS Cognito server configuration is missing. Please set the following environment variables:\n' +
    '- AWS_REGION (preferred) or NEXT_PUBLIC_AWS_REGION (fallback)\n' +
    '- COGNITO_USER_POOL_ID (preferred) or NEXT_PUBLIC_COGNITO_USER_POOL_ID (fallback)\n' +
    '- COGNITO_CLIENT_ID (preferred) or NEXT_PUBLIC_COGNITO_CLIENT_ID (fallback)\n' +
    '- COGNITO_CLIENT_SECRET (REQUIRED - server-side only, NEVER use NEXT_PUBLIC_ prefix)\n' +
    '\nNote: Use server-side variables (without NEXT_PUBLIC_) for better security.\n' +
    'Authentication will not work until these are configured.'
  );
}

