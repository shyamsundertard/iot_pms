import { NextRequest, NextResponse } from 'next/server';
import { CognitoIdentityProviderClient, ResendConfirmationCodeCommand } from '@aws-sdk/client-cognito-identity-provider';
import { serverCognitoConfig } from '@/lib/serverCognitoConfig';
import { calculateSecretHashServer } from '@/lib/serverCognitoSecretHash';

export async function POST(request: NextRequest) {
  try {
    const { username } = await request.json();

    if (!username) {
      return NextResponse.json(
        { error: 'Username is required' },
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

    const command = new ResendConfirmationCodeCommand({
      ClientId: serverCognitoConfig.userPoolWebClientId,
      Username: username,
      SecretHash: secretHash,
    });

    await client.send(command);

    return NextResponse.json({ success: true, message: 'Confirmation code resent' });
  } catch (error: any) {
    console.error('Resend code error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to resend code' },
      { status: 500 }
    );
  }
}

