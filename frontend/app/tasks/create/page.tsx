'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../src/contexts/auth-context';
import { AuthGuard } from '../../../src/components/auth/auth-guard';
import ErrorMessage from '../../../src/components/ui/error-message';
import TaskForm from '../../../src/components/task/task-form';

export default function CreateTaskPage() {
  const router = useRouter();
  const { user, getToken } = useAuth();
  const [, setHookError] = useState<string | null>(null); // Don't actually use the useTasks hook in create page
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (formData: FormData) => {
    if (!user) {
      setError('User not authenticated');
      console.error('User not authenticated');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const title = formData.get('title') as string;
      const description = formData.get('description') as string;

      if (!title.trim()) {
        throw new Error('Title is required');
      }

      console.log('Creating task:', { title: title.trim(), description: description?.trim() || '', completed: false });

      // Check backend health before attempting to create task
      const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.BACKEND_API_URL || 'https://ahsan350-todo.hf.space';

      try {
        const healthResponse = await fetch(`${backendUrl}/health`);
        if (!healthResponse.ok) {
          throw new Error(`Backend server is not accessible. Please ensure the backend server is running on ${backendUrl}`);
        }
      } catch (healthErr) {
        console.warn('Could not verify backend health, but attempting to create task anyway:', healthErr);
      }

      // Use fetch directly to the Next.js API route
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken() || ''}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description?.trim() || '',
          completed: false
        })
      });

      const result = await response.json();

      if (!response.ok) {
        console.error('Create task API error:', response.status, result);
        throw new Error(result.message || `Failed to create task: ${response.status} ${response.statusText}`);
      }

      console.log('Task created successfully');

      // Show success message
      alert('Task created successfully!');

      // Option to create another task or go back to tasks
      const createAnother = window.confirm('Would you like to create another task?');

      if (createAnother) {
        // Clear the form by refreshing the component
        window.location.reload();
      } else {
        // Redirect back to tasks page after successful creation
        router.push('/tasks');
        router.refresh(); // Refresh to show the new task
      }
    } catch (err: any) {
      console.error('Failed to create task:', err);
      let errorMsg = err.message || 'Failed to create task';

      // Check if it's a network error
      if (err instanceof TypeError && err.message.includes('fetch')) {
        errorMsg = `Network error: Could not connect to backend. Please ensure the backend server is running on ${process.env.NEXT_PUBLIC_API_BASE_URL || process.env.BACKEND_API_URL || 'https://ahsan350-todo.hf.space'}`;
      }

      setError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push('/tasks');
  };

  return (
    <AuthGuard requireAuth={true}>
      <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Create New Task</h1>
          <p className="mt-1 text-sm text-gray-500">Fill in the details for your new task</p>
        </div>

        {error && (
          <div className="mb-6">
            <ErrorMessage message={error} />
          </div>
        )}

        <TaskForm
          onSubmit={handleSubmit}
          loading={isSubmitting}
          submitButtonText="Create Task"
          onCancel={handleCancel}
        />
      </div>
    </AuthGuard>
  );
}