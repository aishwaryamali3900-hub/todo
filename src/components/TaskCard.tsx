import {
  AlertTriangle,
  Calendar,
  Check,
  Flag,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Priority, Task } from '../types/task';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
  isBusy?: boolean;
}

const PRIORITY_STYLES: Record<
  Priority,
  { label: string; textClass: string }
> = {
  High: { label: 'High priority', textClass: 'text-red-700' },
  Medium: { label: 'Medium priority', textClass: 'text-violet-700' },
  Low: { label: 'Low priority', textClass: 'text-blue-700' },
};

function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function isTaskOverdue(dueDate: string | null, completed: boolean): boolean {
  if (!dueDate || completed) return false;
  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(today.getDate()).padStart(2, '0')}`;
  return dueDate < todayIso;
}

export function TaskCard({
  task,
  onToggleComplete,
  onEdit,
  onRequestDelete,
  isBusy = false,
}: TaskCardProps) {
  const priorityInfo = PRIORITY_STYLES[task.priority] ?? PRIORITY_STYLES.Medium;
  const overdue = isTaskOverdue(task.due_date, task.completed);

  return (
    <article
      className={`bg-white border rounded-xl p-5 transition-colors ${
        task.completed
          ? 'border-slate-200 bg-slate-50/70'
          : 'border-slate-200 hover:border-blue-300'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => onToggleComplete(task)}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          aria-pressed={task.completed}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-50 ${
            task.completed
              ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
              : 'bg-white border-slate-300 text-transparent hover:border-violet-500'
          }`}
        >
          <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h3
              className={`text-base font-semibold leading-snug break-words ${
                task.completed ? 'text-slate-500 line-through' : 'text-slate-900'
              }`}
            >
              {task.title}
            </h3>
          </div>

          {task.description ? (
            <p
              className={`mt-1.5 text-sm leading-relaxed break-words ${
                task.completed ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {task.description}
            </p>
          ) : (
            <p className="mt-1.5 text-sm text-slate-400 italic">
              No description added
            </p>
          )}

          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
              <span
                className={`inline-flex items-center gap-1 font-medium ${priorityInfo.textClass}`}
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{priorityInfo.label}</span>
              </span>

              {task.due_date && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                      overdue ? 'text-red-700 font-medium' : 'text-slate-600'
                    }`}
                  >
                    {overdue ? (
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {overdue ? 'Overdue: ' : 'Due '}
                      {formatDisplayDate(task.due_date)}
                    </span>
                  </span>
                </>
              )}

              <span aria-hidden="true">·</span>
              <span>{task.completed ? 'Completed' : 'Pending'}</span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onEdit(task)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onRequestDelete(task)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
