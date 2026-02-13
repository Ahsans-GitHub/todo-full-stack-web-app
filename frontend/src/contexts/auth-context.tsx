'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (credentials: { email: string; password: string }) => Promise<void>;
  signUp: (credentials: { name: string; email: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
  getToken: () => string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check for existing session on component mount
    const checkSession = () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          console.error('Error parsing stored user:', e);
        }
      }
      setLoading(false);
    };

    checkSession();
  }, []);

  const handleSignIn = async (credentials: { email: string; password: string }) => {
    setLoading(true);
    try {
      // Call the Next.js API route that proxies to the backend authentication API
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (response.ok) {
        const userData = await response.json();
        // Transform the backend response to match the expected user format
        const user = {
          id: userData.user_id || userData.id,
          email: userData.email,
          name: userData.name || '' // name might not be in login response
        };

        setUser(user);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', userData.access_token || userData.token);
      } else {
        let errorMessage = 'Login failed';
        try {
          const errorData = await response.json();
          // Handle different possible error response formats
          if (errorData && typeof errorData === 'object') {
            if (errorData.detail) {
              // Handle FastAPI-style detail field
              errorMessage = typeof errorData.detail === 'string' 
                ? errorData.detail 
                : Array.isArray(errorData.detail) 
                  ? errorData.detail.map((err: any) => err.msg || err).join(', ')
                  : JSON.stringify(errorData.detail);
            } else if (errorData.message) {
              errorMessage = errorData.message;
            } else if (errorData.error) {
              errorMessage = errorData.error;
            } else {
              // If none of the expected fields exist, try to stringify the whole object
              errorMessage = JSON.stringify(errorData);
            }
          }
        } catch (parseError) {
          // If parsing the error response fails, use the status text or default message
          errorMessage = response.statusText || 'Login failed';
        }
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (credentials: { name: string; email: string; password: string }) => {
    setLoading(true);
    try {
      // Call the Next.js API route that proxies to the backend authentication API
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (response.ok) {
        const userData = await response.json();
        // Transform the backend response to match the expected user format
        const user = userData.user || {
          id: userData.id || userData.user_id,
          email: userData.email,
          name: userData.name
        };

        setUser(user);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', userData.access_token || userData.token);
      } else {
        let errorMessage = 'Registration failed';
        try {
          const errorData = await response.json();
          // Handle different possible error response formats
          if (errorData && typeof errorData === 'object') {
            if (errorData.detail) {
              // Handle FastAPI-style detail field
              errorMessage = typeof errorData.detail === 'string' 
                ? errorData.detail 
                : Array.isArray(errorData.detail) 
                  ? errorData.detail.map((err: any) => err.msg || err).join(', ')
                  : JSON.stringify(errorData.detail);
            } else if (errorData.message) {
              errorMessage = errorData.message;
            } else if (errorData.error) {
              errorMessage = errorData.error;
            } else {
              // If none of the expected fields exist, try to stringify the whole object
              errorMessage = JSON.stringify(errorData);
            }
          }
        } catch (parseError) {
          // If parsing the error response fails, use the status text or default message
          errorMessage = response.statusText || 'Registration failed';
        }
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      // Call the Next.js API route for logout
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      });

      if (!response.ok) {
        console.error('Logout API error:', response.status, response.statusText);
      }

      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getToken = (): string | null => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  };

  const value: AuthContextType = {
    user,
    loading,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
    getToken
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};