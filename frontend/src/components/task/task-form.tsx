'use client';

import { useState } from 'react';
import { Button } from '../ui/button';

type TaskFormProps = {
  onSubmit: (formData: FormData) => void;
  loading?: boolean;
  submitButtonText?: string;
  showCancel?: boolean;
  onCancel?: () => void;
};

export default function TaskForm({
  onSubmit,
  loading = false,
  submitButtonText = 'Save Task',
  showCancel = true,
  onCancel
}: TaskFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [titleValue, setTitleValue] = useState<string>('');
  const [descriptionValue, setDescriptionValue] = useState<string>('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!titleValue || !titleValue.trim()) {
      setError('Title is required');
      return;
    }

    const formData = new FormData();
    formData.append('title', titleValue);
    formData.append('description', descriptionValue);

    setError(null);
    onSubmit(formData);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitleValue(e.target.value);
    // Clear error when user starts typing
    if (error === 'Title is required') {
      setError(null);
    }
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDescriptionValue(e.target.value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow-md">
      <div className="space-y-2">
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Title *
        </label>
        <input
          id="title"
          name="title"
          type="text"
          value={titleValue}
          onChange={handleTitleChange}
          required
          disabled={loading}
          className={`w-full px-4 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
            error && !titleValue.trim() ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Enter task title"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={descriptionValue}
          onChange={handleDescriptionChange}
          rows={4}
          disabled={loading}
          className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          placeholder="Enter task description (optional)"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3">
          <div className="flex items-start">
            <svg className="h-5 w-5 text-red-400 mt-0.5 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          variant="primary"
          disabled={loading}
          className="px-5 py-2.5 text-sm font-medium"
        >
          {loading ? (
            <span className="flex items-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </span>
          ) : (
            submitButtonText || 'Save Task'
          )}
        </Button>

        {showCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel || (() => window.history.back())}
            disabled={loading}
            className="px-5 py-2.5 text-sm font-medium"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}