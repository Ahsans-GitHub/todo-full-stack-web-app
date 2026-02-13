import { useState, useEffect, useCallback } from 'react';
import apiClient from '../lib/api';
import { Task, CreateTaskRequest, UpdateTaskRequest } from '../types/task';

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      // Make request to Next.js API route (which acts as a proxy to the backend)
      // The Next.js API route will extract the user ID from the JWT token in the Authorization header
      const response = await apiClient.get<Task[]>('/api/tasks');
      setTasks(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch tasks');
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (taskData: CreateTaskRequest) => {
    try {
      setLoading(true);
      // Make request to Next.js API route (which acts as a proxy to the backend)
      // The Next.js API route will extract the user ID from the JWT token in the Authorization header
      const response = await apiClient.post<Task>('/api/tasks', taskData);
      setTasks(prevTasks => [...prevTasks, response.data]);
      setError(null);
      return response.data;
    } catch (err: any) {
      setError(err.message || 'Failed to create task');
      console.error('Error creating task:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTask = useCallback(async (id: number, taskData: UpdateTaskRequest) => {
    try {
      setLoading(true);
      // Make request to Next.js API route (which acts as a proxy to the backend)
      // The Next.js API route will extract the user ID from the JWT token in the Authorization header
      const response = await apiClient.put<Task>(`/api/tasks/${id}`, taskData);
      setTasks(prevTasks => prevTasks.map(task => task.id === id ? response.data : task));
      setError(null);
      return response.data;
    } catch (err: any) {
      setError(err.message || 'Failed to update task');
      console.error('Error updating task:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteTask = useCallback(async (id: number) => {
    try {
      setLoading(true);
      // Make request to Next.js API route (which acts as a proxy to the backend)
      // The Next.js API route will extract the user ID from the JWT token in the Authorization header
      await apiClient.delete(`/api/tasks/${id}`);
      setTasks(prevTasks => prevTasks.filter(task => task.id !== id));
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to delete task');
      console.error('Error deleting task:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
  };
};