import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthGate } from './components/AuthGate';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { DashboardStats } from './components/DashboardStats';
import { Navbar } from './components/Navbar';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskSection } from './components/TaskSection';
import { Toast, ToastMessage } from './components/Toast';
import { createTask, deleteTask, fetchTasks, updateTask } from './lib/api';
import { auth, googleAuthProvider } from './lib/firebase';
import { Priority, Task, TaskFilter, TaskFormPayload } from './types/task';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState<number | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadUserTasks = useCallback(async (currentUser: User) => {
    setIsLoadingTasks(true);
    setLoadError(null);
    try {
      const token = await currentUser.getIdToken();
      const loaded = await fetchTasks(token);
      setTasks(loaded);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load your tasks.';
      setLoadError(message);
    } finally {
      setIsLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void loadUserTasks(firebaseUser);
      } else {
        setTasks([]);
        setLoadError(null);
      }
    });
    return () => unsubscribe();
  }, [loadUserTasks]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Sign-in was cancelled or failed. Please try again.';
      setAuthError(message);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setTasks([]);
      showToast('success', 'Signed out successfully.');
    } catch {
      showToast('error', 'Failed to sign out. Please try again.');
    }
  };

  const openCreateModal = () => {
    setFormMode('create');
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const openEditModal = (task: Task) => {
    setFormMode('edit');
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (payload: TaskFormPayload) => {
    if (!user) return;
    setIsSubmittingForm(true);
    try {
      const token = await user.getIdToken();
      if (formMode === 'create') {
        const created = await createTask(token, payload);
        setTasks((prev) => [created, ...prev]);
        setIsFormOpen(false);
        showToast('success', 'Task created successfully.');
      } else if (editingTask) {
        const updated = await updateTask(token, editingTask.id, payload);
        setTasks((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        setIsFormOpen(false);
        setEditingTask(null);
        showToast('success', 'Task updated successfully.');
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to save task.';
      showToast('error', message);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleToggleComplete = async (task: Task) => {
    if (!user) return;
    setBusyTaskId(task.id);
    try {
      const token = await user.getIdToken();
      const updated = await updateTask(token, task.id, {
        completed: !task.completed,
      });
      setTasks((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showToast(
        'success',
        updated.completed
          ? `"${updated.title}" marked as completed.`
          : `"${updated.title}" moved back to pending.`
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to update task status.';
      showToast('error', message);
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!user || !taskToDelete) return;
    setIsDeleting(true);
    try {
      const token = await user.getIdToken();
      await deleteTask(token, taskToDelete.id);
      const deletedTitle = taskToDelete.title;
      setTasks((prev) => prev.filter((item) => item.id !== taskToDelete.id));
      setTaskToDelete(null);
      showToast('success', `Deleted "${deletedTitle}".`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to delete task.';
      showToast('error', message);
    } finally {
      setIsDeleting(false);
    }
  };

  const totalCount = tasks.length;
  const pendingCount = useMemo(
    () => tasks.filter((t) => !t.completed).length,
    [tasks]
  );
  const completedCount = useMemo(
    () => tasks.filter((t) => t.completed).length,
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
        return false;
      }
      if (query) {
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesDesc = task.description.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc) return false;
      }
      return true;
    });
  }, [tasks, priorityFilter, searchQuery]);

  const pendingTasks = useMemo(
    () => filteredTasks.filter((t) => !t.completed),
    [filteredTasks]
  );
  const completedTasks = useMemo(
    () => filteredTasks.filter((t) => t.completed),
    [filteredTasks]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-sm font-medium text-slate-600">Loading workspace...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthGate
        onSignIn={handleSignIn}
        isSigningIn={isSigningIn}
        errorMessage={authError}
      />
    );
  }

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        onNewTask={openCreateModal}
        userEmail={user.email}
        userName={user.displayName}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              TaskFlow Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage your daily priorities, due dates, and completion progress.
            </p>
          </div>
        </div>

        <DashboardStats
          totalCount={totalCount}
          pendingCount={pendingCount}
          completedCount={completedCount}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {loadError && (
          <div
            role="alert"
            className="bg-white border border-red-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="text-sm font-semibold text-red-700">
                Could not load your tasks
              </p>
              <p className="text-sm text-slate-600 mt-0.5">{loadError}</p>
            </div>
            <button
              type="button"
              onClick={() => void loadUserTasks(user)}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {isLoadingTasks ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-busy="true">
            {[1, 2, 3, 4].map((slot) => (
              <div
                key={slot}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 animate-pulse"
              >
                <div className="h-5 w-2/3 bg-slate-200 rounded" />
                <div className="h-4 w-full bg-slate-100 rounded" />
                <div className="h-4 w-1/2 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-10">
            {(activeFilter === 'all' || activeFilter === 'pending') && (
              <TaskSection
                title="Pending Tasks"
                subtitle="Active items scheduled for action"
                tasks={pendingTasks}
                emptyMessage={
                  searchQuery || priorityFilter !== 'All'
                    ? 'No pending tasks match your current filters.'
                    : 'You have no pending tasks right now. Add a task to get started.'
                }
                showCreateAction={!searchQuery && priorityFilter === 'All'}
                onNewTask={openCreateModal}
                onToggleComplete={handleToggleComplete}
                onEdit={openEditModal}
                onRequestDelete={setTaskToDelete}
                busyTaskId={busyTaskId}
              />
            )}

            {(activeFilter === 'all' || activeFilter === 'completed') && (
              <TaskSection
                title="Completed Tasks"
                subtitle="Finished tasks kept for your record"
                tasks={completedTasks}
                emptyMessage={
                  searchQuery || priorityFilter !== 'All'
                    ? 'No completed tasks match your current filters.'
                    : 'No completed tasks yet. Check off a pending task when it is done.'
                }
                onToggleComplete={handleToggleComplete}
                onEdit={openEditModal}
                onRequestDelete={setTaskToDelete}
                busyTaskId={busyTaskId}
              />
            )}
          </div>
        )}
      </main>

      <TaskFormModal
        isOpen={isFormOpen}
        mode={formMode}
        initialTask={editingTask}
        isSubmitting={isSubmittingForm}
        onClose={() => {
          if (!isSubmittingForm) {
            setIsFormOpen(false);
            setEditingTask(null);
          }
        }}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDeleteModal
        task={taskToDelete}
        isDeleting={isDeleting}
        onCancel={() => {
          if (!isDeleting) setTaskToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
