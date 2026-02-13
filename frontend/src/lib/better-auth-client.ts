import { createAuthClient } from 'better-auth/client';

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || 'https://ahsan350-todo.hf.space', // Point to your backend
  // Add any additional client configuration here
});