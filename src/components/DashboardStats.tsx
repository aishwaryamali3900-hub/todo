import { Search } from 'lucide-react';
import { Priority, TaskFilter } from '../types/task';

interface DashboardStatsProps {
  totalCount: number;
  pendingCount: number;
  completedCount: number;
  activeFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  priorityFilter: Priority | 'All';
  onPriorityFilterChange: (priority: Priority | 'All') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function DashboardStats({
  totalCount,
  pendingCount,
  completedCount,
  activeFilter,
  onFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  searchQuery,
  onSearchChange,
}: DashboardStatsProps) {
  const filterButtons: { id: TaskFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: totalCount },
    { id: 'pending', label: 'Pending', count: pendingCount },
    { id: 'completed', label: 'Completed', count: completedCount },
  ];

  const completionPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section aria-label="Task summary and filters" className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm font-medium text-slate-600">Total Tasks</p>
          <div className="mt-2 flex items-baseline justify-between gap-4">
            <span className="text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
              {totalCount}
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {completionPercent}% complete
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm font-medium text-slate-600">Pending Tasks</p>
          <div className="mt-2 flex items-baseline justify-between gap-4">
            <span className="text-3xl font-bold tracking-tight text-violet-700 font-mono tabular-nums">
              {pendingCount}
            </span>
            <span className="text-xs text-slate-500">To do</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm font-medium text-slate-600">Completed Tasks</p>
          <div className="mt-2 flex items-baseline justify-between gap-4">
            <span className="text-3xl font-bold tracking-tight text-blue-600 font-mono tabular-nums">
              {completedCount}
            </span>
            <span className="text-xs text-slate-500">Finished</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2 border-t border-slate-200">
        <div
          role="tablist"
          aria-label="Filter tasks by status"
          className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start"
        >
          {filterButtons.map((btn) => {
            const isActive = activeFilter === btn.id;
            return (
              <button
                key={btn.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onFilterChange(btn.id)}
                className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{btn.label}</span>
                <span className="ml-1.5 font-mono tabular-nums text-xs text-slate-500">
                  {btn.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
              className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) =>
              onPriorityFilterChange(e.target.value as Priority | 'All')
            }
            className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          >
            <option value="All">All priorities</option>
            <option value="High">High priority</option>
            <option value="Medium">Medium priority</option>
            <option value="Low">Low priority</option>
          </select>
        </div>
      </div>
    </section>
  );
}
