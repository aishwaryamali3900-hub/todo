import { Calendar, CheckSquare, Flag, Layers } from 'lucide-react';

interface AuthGateProps {
  onSignIn: () => void;
  isSigningIn: boolean;
  errorMessage: string | null;
}

export function AuthGate({ onSignIn, isSigningIn, errorMessage }: AuthGateProps) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <CheckSquare className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>TaskFlow</span>
          </div>

          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningIn}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 disabled:opacity-60"
          >
            {isSigningIn ? 'Signing in...' : 'Sign In'}
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
            <div>
              <p className="text-sm font-semibold text-violet-700">
                Smart To-Do List Manager
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                Organize daily priorities with clarity and focus.
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
                TaskFlow helps you capture tasks, assign High, Medium, or Low priority,
                track due dates, and separate active work from completed milestones.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              {errorMessage && (
                <p
                  role="alert"
                  className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
                >
                  {errorMessage}
                </p>
              )}
              <button
                type="button"
                onClick={onSignIn}
                disabled={isSigningIn}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 disabled:opacity-60"
              >
                <span>{isSigningIn ? 'Connecting account...' : 'Continue with Google'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-center space-y-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Flag className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Priority & Due Dates
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Categorize tasks as High, Medium, or Low priority and spot overdue items
                  immediately.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <Layers className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Pending vs. Completed
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  View active work and finished items in separate sections with live
                  status filtering.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Calendar className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Persistent Cloud Sync
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Every create, update, and completion change is saved permanently to your
                  personal workspace.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
