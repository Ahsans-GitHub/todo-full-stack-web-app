'use client';

import { ReactNode } from 'react';

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProviderWrapper: React.FC<AuthProviderProps> = ({ children }) => {
  // In this implementation, we're not using Better Auth's provider
  // since it's causing build issues. The auth context will be handled differently.
  return (
    <>
      {children}
    </>
  );
};