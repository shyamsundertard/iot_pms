import { NextRequest, NextResponse } from 'next/server';
import { CognitoIdentityProviderClient, ConfirmSignUpCommand } from '@aws-sdk/client-cognito-identity-provider';
import { serverCognitoConfig } from '@/lib/serverCognitoConfig';
import { calculateSecretHashServer } from '@/lib/serverCognitoSecretHash';

export async function POST(request: NextRequest) {
  try {
    const { username, confirmationCode } = await request.json();

    if (!username || !confirmationCode) {
      return NextResponse.json(
        { error: 'Username and confirmation code are required' },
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

    const command = new ConfirmSignUpCommand({
      ClientId: serverCognitoConfig.userPoolWebClientId,
      Username: username,
      ConfirmationCode: confirmationCode,
      SecretHash: secretHash,
    });

    await client.send(command);

    return NextResponse.json({ success: true, message: 'User confirmed successfully' });
  } catch (error: any) {
    console.error('Confirm signup error:', error);
    return NextResponse.json(
      { error: error.message || 'Confirmation failed' },
      { status: 500 }
    );
  }
}

