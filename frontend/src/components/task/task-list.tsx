import React from 'react';
import TaskItem from './task-item';
import { Task } from '../../types/task';
import LoadingSpinner from '../ui/loading-spinner';
import ErrorMessage from '../ui/error-message';
import EmptyState from '../ui/empty-state';

interface TaskListProps {
  tasks: Task[];
  loading: boolean;
  error?: string;
  onToggle?: (id: number) => void;
  onDelete?: (id: number) => void;
  onUpdate?: (id: number) => void;
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  loading,
  error,
  onToggle,
  onDelete,
  onUpdate
}) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorMessage message={error} />
    );
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        title="No tasks yet"
        description="Get started by creating your first task"
        actionText="Create Task"
        actionUrl="/tasks/create"
      />
    );
  }

  return (
    <div className="space-y-4">
      {tasks.map(task => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle ? () => onToggle(task.id) : undefined}
          onDelete={onDelete ? () => onDelete(task.id) : undefined}
          onUpdate={onUpdate ? () => onUpdate(task.id) : undefined}
        />
      ))}
    </div>
  );
};

export default TaskList;