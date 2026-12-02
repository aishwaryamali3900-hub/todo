import { Task, TaskFormPayload } from '../types/task';

async function requestJson<T>(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data as T;
}

export async function fetchTasks(token: string): Promise<Task[]> {
  const data = await requestJson<{ tasks: Task[] }>('/api/tasks', token, {
    method: 'GET',
  });
  return data.tasks;
}

export async function createTask(
  token: string,
  payload: TaskFormPayload
): Promise<Task> {
  const data = await requestJson<{ task: Task }>('/api/tasks', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.task;
}

export async function updateTask(
  token: string,
  id: number,
  payload: Partial<TaskFormPayload & { completed: boolean }>
): Promise<Task> {
  const data = await requestJson<{ task: Task }>(`/api/tasks/${id}`, token, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.task;
}

export async function deleteTask(token: string, id: number): Promise<void> {
  await requestJson<{ deletedId: number }>(`/api/tasks/${id}`, token, {
    method: 'DELETE',
  });
}
