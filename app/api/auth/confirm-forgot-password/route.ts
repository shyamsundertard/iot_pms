import { NextRequest, NextResponse } from 'next/server';
import { CognitoIdentityProviderClient, ConfirmForgotPasswordCommand } from '@aws-sdk/client-cognito-identity-provider';
import { serverCognitoConfig } from '@/lib/serverCognitoConfig';
import { calculateSecretHashServer } from '@/lib/serverCognitoSecretHash';

export async function POST(request: NextRequest) {
  try {
    const { username, confirmationCode, newPassword } = await request.json();

    if (!username || !confirmationCode || !newPassword) {
      return NextResponse.json(
        { error: 'Username, confirmation code, and new password are required' },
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

    const command = new ConfirmForgotPasswordCommand({
      ClientId: serverCognitoConfig.userPoolWebClientId,
      Username: username,
      ConfirmationCode: confirmationCode,
      Password: newPassword,
      SecretHash: secretHash,
    });

    await client.send(command);

    return NextResponse.json({ success: true, message: 'Password reset successfully' });
  } catch (error: any) {
    console.error('Confirm forgot password error:', error);
    return NextResponse.json(
      { error: error.message || 'Password reset failed' },
      { status: 500 }
    );
  }
}

