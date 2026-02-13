import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/auth-context';
import LoadingSpinner from '../ui/loading-spinner';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  requireAuth = true,
  redirectTo = '/login'
}) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  // If we're checking auth status, show loading spinner
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  // Use useEffect to handle navigation after component renders
  useEffect(() => {
    // If auth is required but user is not authenticated, redirect to login
    if (requireAuth && !user) {
      router.push(redirectTo);
    }
    // If auth is NOT required but user IS authenticated, redirect away (e.g., from login page)
    else if (!requireAuth && user) {
      router.push('/tasks'); // Redirect to dashboard or home
    }
  }, [user, loading, requireAuth, redirectTo, router]);

  // If redirect is needed, show nothing while navigation happens
  if ((requireAuth && !user) || (!requireAuth && user)) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  // If all checks pass, render the children
  return <>{children}</>;
};