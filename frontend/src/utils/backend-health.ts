/**
 * Utility to check if the backend API is accessible
 */

export const checkBackendHealth = async (): Promise<boolean> => {
  try {
    // Get backend URL from environment variables
    const backendBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.BACKEND_API_URL || 'https://ahsan350-todo.hf.space';

    const response = await fetch(`${backendBaseUrl}/health`);

    return response.ok;
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
};

export const getBackendUrl = (): string => {
  return process.env.NEXT_PUBLIC_API_BASE_URL || process.env.BACKEND_API_URL || 'https://ahsan350-todo.hf.space';
};