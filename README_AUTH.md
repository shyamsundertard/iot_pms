# AWS Cognito Authentication Setup

This application uses AWS Cognito for user authentication. Follow these steps to set up authentication:

## Prerequisites

1. An AWS account
2. An AWS Cognito User Pool created

## Step 1: Create AWS Cognito User Pool

1. Go to AWS Console → Cognito → User Pools
2. Click "Create user pool"
3. Choose "Email" as the sign-in option
4. Configure password policy (minimum 8 characters recommended)
5. Configure MFA (optional, but recommended for production)
6. Complete the setup and note your **User Pool ID**

## Step 2: Create App Client

1. In your User Pool, go to "App integration" → "App clients"
2. Click "Create app client"
3. Name your app client (e.g., "IoT-PMS-WebApp")
4. **Important**: Uncheck "Generate client secret" (required for web apps)
5. Note your **App Client ID**

## Step 3: Configure Environment Variables

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Update `.env.local` with your Cognito credentials:
   ```
   # Server-side only (preferred - more secure)
   AWS_REGION=ap-south-1
   COGNITO_USER_POOL_ID=ap-south-1_XXXXXXXXX
   COGNITO_CLIENT_ID=XXXXXXXXXXXXXX
   COGNITO_CLIENT_SECRET=your-client-secret-here
   
   # Optional fallback (if you prefer NEXT_PUBLIC_ variables)
   # NEXT_PUBLIC_AWS_REGION=ap-south-1
   # NEXT_PUBLIC_COGNITO_USER_POOL_ID=ap-south-1_XXXXXXXXX
   # NEXT_PUBLIC_COGNITO_CLIENT_ID=XXXXXXXXXXXXXX
   ```

   Replace:
   - `ap-south-1` with your AWS region
   - `ap-south-1_XXXXXXXXX` with your User Pool ID
   - `XXXXXXXXXXXXXX` with your App Client ID
   - `your-client-secret-here` with your App Client Secret
   
   **Important**: 
   - All authentication is handled server-side via API routes
   - No client-side configuration is needed or exposed
   - Use server-side variables (without `NEXT_PUBLIC_` prefix) for better security
   - `COGNITO_CLIENT_SECRET` must NEVER have the `NEXT_PUBLIC_` prefix

## Step 4: Configure User Pool Settings (Optional but Recommended)

1. **Email Verification**: Enable email verification in User Pool settings
2. **Password Reset**: Enable password reset functionality
3. **Attributes**: Ensure email is a required attribute

## Step 5: Test Authentication

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to `/signup` to create a test account
3. Check your email for the verification code
4. Navigate to `/confirm-signup` to verify your account
5. Sign in at `/login`

## Available Authentication Pages

- `/login` - Sign in page
- `/signup` - Create new account
- `/confirm-signup` - Verify email with code
- `/forgot-password` - Reset password

## Protected Routes

All routes except authentication pages are protected. Unauthenticated users will be redirected to `/login`.

## Troubleshooting

### "Configuration is missing" warning
- Ensure all environment variables are set in `.env.local`
- Restart your development server after adding environment variables

### "Invalid user pool configuration"
- Verify your User Pool ID and App Client ID are correct
- Ensure the App Client does NOT have a client secret
- Check that the region matches your User Pool region

### Email verification not working
- Check your email spam folder
- Verify email configuration in Cognito User Pool settings
- Ensure your email address is verified in Cognito

### Sign in fails
- Verify your username and password are correct
- Check that your account is confirmed (email verified)
- Review browser console for detailed error messages

## Security Notes

- Never commit `.env.local` to version control
- Use environment variables for all sensitive configuration
- Enable MFA for production deployments
- Consider enabling advanced security features in Cognito

