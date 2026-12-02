export type Priority = 'High' | 'Medium' | 'Low';

export type TaskFilter = 'all' | 'pending' | 'completed';

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: Priority;
  due_date: string | null;
  completed: boolean;
  created_at: string;
}

export interface TaskFormPayload {
  title: string;
  description: string;
  priority: Priority;
  due_date: string | null;
}
