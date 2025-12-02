"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';

interface User {
  username: string;
  email?: string;
  attributes?: Record<string, string>;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (username: string, password: string, email: string) => Promise<void>;
  signOut: () => Promise<void>;
  confirmSignUp: (username: string, confirmationCode: string) => Promise<void>;
  resendSignUpCode: (username: string) => Promise<void>;
  forgotPassword: (username: string) => Promise<void>;
  forgotPasswordSubmit: (username: string, confirmationCode: string, newPassword: string) => Promise<void>;
  changePassword: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Token storage keys - using a simple hardcoded prefix
// No client-side config needed - all authentication is handled server-side via API routes
const TOKEN_PREFIX = process.env.NEXT_PUBLIC_TOKEN_PREFIX;
const ACCESS_TOKEN_KEY = `${TOKEN_PREFIX}_accessToken`;
const ID_TOKEN_KEY = `${TOKEN_PREFIX}_idToken`;
const REFRESH_TOKEN_KEY = `${TOKEN_PREFIX}_refreshToken`;
const USERNAME_KEY = `${TOKEN_PREFIX}_username`;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    try {
      const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
      
      if (!accessToken) {
        setUser(null);
        return;
      }

      // Fetch user info from API
      const response = await fetch('/api/auth/user', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        // Token invalid, clear storage
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(ID_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(USERNAME_KEY);
        setUser(null);
        return;
      }

      const userData = await response.json();
      
      setUser({
        username: userData.username,
        email: userData.attributes?.email,
        attributes: userData.attributes,
      });
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const handleSignIn = async (username: string, password: string) => {
    const response = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Sign in failed');
    }

    const data = await response.json();

    // Store tokens
    if (data.accessToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
    }
    if (data.idToken) {
      localStorage.setItem(ID_TOKEN_KEY, data.idToken);
    }
    if (data.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
    }
    localStorage.setItem(USERNAME_KEY, username);

    // Load user data
    await loadUser();
  };

  const handleSignUp = async (username: string, password: string, email: string) => {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password, email }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Sign up failed');
    }
  };

  const handleSignOut = async () => {
    // Clear all tokens
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(ID_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    setUser(null);
  };

  const handleConfirmSignUp = async (username: string, confirmationCode: string) => {
    const response = await fetch('/api/auth/confirm-signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, confirmationCode }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Confirmation failed');
    }
  };

  const handleResendSignUpCode = async (username: string) => {
    const response = await fetch('/api/auth/resend-code', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to resend code');
    }
  };

  const handleForgotPassword = async (username: string) => {
    const response = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to send reset code');
    }
  };

  const handleForgotPasswordSubmit = async (
    username: string,
    confirmationCode: string,
    newPassword: string
  ) => {
    const response = await fetch('/api/auth/confirm-forgot-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, confirmationCode, newPassword }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Password reset failed');
    }
  };

  const handleChangePassword = async () => {
    // Note: Change password requires a different Cognito API call
    // This feature needs to be implemented via an API route
    // For now, users can reset their password using the forgot password flow
    throw new Error('Change password not yet implemented via API. Please use the forgot password flow or implement the API route.');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        signIn: handleSignIn,
        signUp: handleSignUp,
        signOut: handleSignOut,
        confirmSignUp: handleConfirmSignUp,
        resendSignUpCode: handleResendSignUpCode,
        forgotPassword: handleForgotPassword,
        forgotPasswordSubmit: handleForgotPasswordSubmit,
        changePassword: handleChangePassword,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
