import React from 'react';
import { Task } from '../../types/task';

interface TaskItemProps {
  task: Task;
  onToggle?: (id: number) => void;
  onDelete?: (id: number) => void;
  onUpdate?: (id: number) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onDelete,
  onUpdate
}) => {
  const handleToggle = () => {
    if (onToggle) {
      onToggle(task.id);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(task.id);
    }
  };

  const handleUpdate = () => {
    if (onUpdate) {
      onUpdate(task.id);
    }
  };

  return (
    <div className="bg-white shadow overflow-hidden rounded-md">
      <div className="px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            {task.title}
          </h3>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={handleToggle}
              className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
            />
            <button
              onClick={handleUpdate}
              className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Update
            </button>
            <button
              onClick={handleDelete}
              className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Delete
            </button>
          </div>
        </div>
        {task.description && (
          <div className="mt-2 flex items-center text-sm text-gray-500">
            <p>{task.description}</p>
          </div>
        )}
        <div className="mt-2 flex items-center text-xs text-gray-400">
          <span>Created: {new Date(task.created_at).toLocaleDateString()}</span>
          <span className="mx-2">•</span>
          <span>Updated: {new Date(task.updated_at).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};

export default TaskItem;