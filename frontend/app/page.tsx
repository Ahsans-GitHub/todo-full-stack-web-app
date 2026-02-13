'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../src/contexts/auth-context';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        // If user is authenticated, redirect to tasks page
        router.push('/tasks');
      }
      // If user is not authenticated, stay on home page
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto text-center py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Task Manager</h1>
      <p className="text-lg text-gray-600 mb-8">
        A secure task management application with authentication and user-specific data isolation.
      </p>
      <div className="space-x-4">
        <a
          href="/login"
          className="inline-block bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
        >
          Login
        </a>
        <a
          href="/signup"
          className="inline-block bg-gray-200 text-gray-800 px-6 py-3 rounded-md hover:bg-gray-300 transition-colors"
        >
          Sign Up
        </a>
      </div>
    </div>
  );
}