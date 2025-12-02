import { NextRequest, NextResponse } from 'next/server';
import { CognitoIdentityProviderClient, SignUpCommand } from '@aws-sdk/client-cognito-identity-provider';
import { serverCognitoConfig } from '@/lib/serverCognitoConfig';
import { calculateSecretHashServer } from '@/lib/serverCognitoSecretHash';

export async function POST(request: NextRequest) {
  try {
    const { username, password, email } = await request.json();

    if (!username || !password || !email) {
      return NextResponse.json(
        { error: 'Username, password, and email are required' },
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

    const command = new SignUpCommand({
      ClientId: serverCognitoConfig.userPoolWebClientId,
      Username: username,
      Password: password,
      UserAttributes: [
        {
          Name: 'email',
          Value: email,
        },
        {
          Name: 'preferred_username',
          Value: username,
        },
      ],
      SecretHash: secretHash,
    });

    await client.send(command);

    return NextResponse.json({ success: true, message: 'User registered successfully' });
  } catch (error: any) {
    console.error('Sign up error:', error);
    return NextResponse.json(
      { error: error.message || 'Sign up failed' },
      { status: 500 }
    );
  }
}

