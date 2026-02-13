'use client';

import { useEffect, useCallback } from 'react';
import { useTasks } from '../../src/hooks/use-task';
import { useAuth } from '../../src/contexts/auth-context';
import TaskList from '../../src/components/task/task-list';
import { AuthGuard } from '../../src/components/auth/auth-guard';
import ErrorMessage from '../../src/components/ui/error-message';

export default function TasksPage() {
  const { tasks, loading, error, fetchTasks } = useTasks();
  const { user, loading: authLoading, getToken } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      fetchTasks();
    }
  }, [authLoading, user, fetchTasks]);

  const handleToggle = useCallback(async (id: number) => {
    try {
      // Find the task to get its current completion status
      const task = tasks.find(t => t.id === id);
      if (task) {
        // Toggle the completion status
        const response = await fetch(`/api/tasks/${id}/complete?completed=${!task.completed}`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${getToken() || ''}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `Failed to update task: ${response.status} ${response.statusText}`);
        }

        // Refresh tasks after successful toggle
        await fetchTasks();
      }
    } catch (error: any) {
      console.error('Error toggling task:', error);
      alert(`Error toggling task: ${error.message || 'Failed to update task'}`);
    }
  }, [tasks, getToken, fetchTasks]);

  const handleDelete = useCallback(async (id: number) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const response = await fetch(`/api/tasks/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${getToken() || ''}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `Failed to delete task: ${response.status} ${response.statusText}`);
        }

        // Refresh tasks after successful deletion
        await fetchTasks();
      } catch (error: any) {
        console.error('Error deleting task:', error);
        alert(`Error deleting task: ${error.message || 'Failed to delete task'}`);
      }
    }
  }, [getToken, fetchTasks]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p>Loading tasks...</p>
      </div>
    );
  }

  return (
    <AuthGuard requireAuth={true}>
      <div>
        {/* <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">My Tasks</h1>
          <a
            href="/tasks/create"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Create New Task
          </a>
        </div> */}

        {error && <ErrorMessage message={error} />}

        <TaskList
          tasks={tasks}
          loading={loading}
          onToggle={handleToggle}
          onDelete={handleDelete}
          onUpdate={async (id: number) => {
            try {
              // Validate the ID parameter
              if (!id || isNaN(Number(id))) {
                throw new Error('Invalid task ID');
              }

              // Find the task to get its current data
              const task = tasks.find(t => t.id === id);
              if (!task) {
                throw new Error('Task not found');
              }

              // In a real app, this would open a modal or redirect to an edit page
              // For now, we'll prompt for new title and description
              const newTitle = prompt('Enter new title:', task.title);
              if (newTitle === null) return; // User cancelled

              const newDescription = prompt('Enter new description:', task.description || '');

              if (newTitle.trim() === '') {
                alert('Title cannot be empty');
                return;
              }

              // Make API call to update the task
              const response = await fetch(`/api/tasks/${id}`, {
                method: 'PUT',
                headers: {
                  'Authorization': `Bearer ${getToken() || ''}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  title: newTitle,
                  description: newDescription || task.description || '',
                  completed: task.completed
                })
              });

              if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Failed to update task: ${response.status} ${response.statusText}`);
              }

              // Refresh tasks after successful update
              await fetchTasks();
            } catch (error: any) {
              console.error('Error updating task:', error);
              alert(`Error updating task: ${error.message || 'Failed to update task'}`);
            }
          }}
        />
      </div>
    </AuthGuard>
  );
}