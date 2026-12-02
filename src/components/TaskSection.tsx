import { Plus } from 'lucide-react';
import { Task } from '../types/task';
import { TaskCard } from './TaskCard';

interface TaskSectionProps {
  title: string;
  subtitle: string;
  tasks: Task[];
  emptyMessage: string;
  showCreateAction?: boolean;
  onNewTask?: () => void;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
  busyTaskId: number | null;
}

export function TaskSection({
  title,
  subtitle,
  tasks,
  emptyMessage,
  showCreateAction = false,
  onNewTask,
  onToggleComplete,
  onEdit,
  onRequestDelete,
  busyTaskId,
}: TaskSectionProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
        <span className="text-sm font-mono tabular-nums text-slate-500">
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </span>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-600">{emptyMessage}</p>
          {showCreateAction && onNewTask && (
            <button
              type="button"
              onClick={onNewTask}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create First Task</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={onToggleComplete}
              onEdit={onEdit}
              onRequestDelete={onRequestDelete}
              isBusy={busyTaskId === task.id}
            />
          ))}
        </div>
      )}
    </section>
  );
}
