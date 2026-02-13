// Authentication utilities for the frontend

/**
 * Get the current session from storage
 * @returns Promise resolving to session data or null if not authenticated
 */
export const getSession = async (): Promise<any | null> => {
  try {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user');
      const token = localStorage.getItem('token');
      
      if (user && token) {
        return {
          user: JSON.parse(user),
          token
        };
      }
    }
    return null;
  } catch (error) {
    console.error('Error getting session:', error);
    return null;
  }
};

/**
 * Sign in a user with credentials
 * @param credentials The user credentials
 * @returns Promise resolving to sign in result
 */
export const signIn = async (
  credentials: { email: string; password: string }
): Promise<any> => {
  try {
    // In a real implementation, this would call the backend authentication API
    // For now, we'll simulate a successful login
    const response = await fetch('/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (response.ok) {
      const data = await response.json();
      // Store user and token in localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
      }
      return data;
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
      return { error: errorMessage };
    }
  } catch (error) {
    console.error('Sign in error:', error);
    return { error: 'Network error occurred' };
  }
};

/**
 * Sign out the current user
 * @returns Promise resolving when sign out is complete
 */
export const signOut = async (): Promise<void> => {
  try {
    // In a real implementation, this would call the backend logout API
    await fetch('/auth/logout', {
      method: 'POST',
    });

    // Clear stored user and token
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  } catch (error) {
    console.error('Sign out error:', error);
  }
};

/**
 * Verify if a user is authenticated
 * @returns Boolean indicating if the user is authenticated
 */
export const isAuthenticated = async (): Promise<boolean> => {
  try {
    const session = await getSession();
    return !!session?.user;
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
};