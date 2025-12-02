import { NextRequest, NextResponse } from 'next/server';
import { CognitoIdentityProviderClient, InitiateAuthCommand } from '@aws-sdk/client-cognito-identity-provider';
import { serverCognitoConfig } from '@/lib/serverCognitoConfig';
import { calculateSecretHashServer } from '@/lib/serverCognitoSecretHash';

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }

    if (!serverCognitoConfig.userPoolClientSecret) {
      return NextResponse.json(
        { error: 'Client secret not configured' },
        { status: 500 }
      );
    }

    const client = new CognitoIdentityProviderClient({
      region: serverCognitoConfig.region,
    });

    const secretHash = calculateSecretHashServer(
      username,
      serverCognitoConfig.userPoolWebClientId,
      serverCognitoConfig.userPoolClientSecret
    );

    const command = new InitiateAuthCommand({
      AuthFlow: 'USER_PASSWORD_AUTH',
      ClientId: serverCognitoConfig.userPoolWebClientId,
      AuthParameters: {
        USERNAME: username,
        PASSWORD: password,
        SECRET_HASH: secretHash,
      },
    });

    const response = await client.send(command);

    if (!response.AuthenticationResult) {
      return NextResponse.json(
        { error: 'Authentication failed' },
        { status: 401 }
      );
    }

    // Return tokens to client (they will be stored securely)
    return NextResponse.json({
      accessToken: response.AuthenticationResult.AccessToken,
      idToken: response.AuthenticationResult.IdToken,
      refreshToken: response.AuthenticationResult.RefreshToken,
      expiresIn: response.AuthenticationResult.ExpiresIn,
    });
  } catch (error: unknown) {
    console.error('Sign in error:', error);
    
    // Type guard to check if error is an Error instance
    const isError = (e: unknown): e is Error => {
      return e instanceof Error;
    };
    
    const errorMessage = isError(error) ? error.message : 'Unknown error';
    
    // Provide helpful error message if USER_PASSWORD_AUTH is not enabled
    if (isError(error) && error.message?.includes('USER_PASSWORD_AUTH flow not enabled')) {
      return NextResponse.json(
        { 
          error: 'USER_PASSWORD_AUTH flow is not enabled for this App Client',
          instructions: [
            '1. Go to AWS Console → Cognito → User Pools',
            '2. Select your User Pool',
            '3. Go to "App integration" → "App clients"',
            '4. Click on your App Client to edit it',
            '5. Under "Authentication flows configuration", enable "ALLOW_USER_PASSWORD_AUTH"',
            '6. Click "Save changes"',
            '7. Try signing in again'
          ]
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: errorMessage || 'Sign in failed' },
      { status: 500 }
    );
  }
}

