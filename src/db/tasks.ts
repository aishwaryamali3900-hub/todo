import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { tasks, type TaskRecord } from './schema.ts';

export interface CreateTaskInput {
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: 'High' | 'Medium' | 'Low';
  dueDate?: string | null;
  completed?: boolean;
}

export async function getTasksByUser(userId: number): Promise<TaskRecord[]> {
  try {
    return await db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, userId))
      .orderBy(desc(tasks.createdAt), desc(tasks.id));
  } catch (error) {
    console.error('Database query getTasksByUser failed:', error);
    throw new Error('Failed to load tasks from the database.', { cause: error });
  }
}

export async function createTaskForUser(
  userId: number,
  input: CreateTaskInput
): Promise<TaskRecord> {
  try {
    const [created] = await db
      .insert(tasks)
      .values({
        userId,
        title: input.title,
        description: input.description,
        priority: input.priority,
        dueDate: input.dueDate,
        completed: false,
      })
      .returning();

    return created;
  } catch (error) {
    console.error('Database insert createTaskForUser failed:', error);
    throw new Error('Failed to save the new task.', { cause: error });
  }
}

export async function updateTaskForUser(
  userId: number,
  taskId: number,
  input: UpdateTaskInput
): Promise<TaskRecord | null> {
  try {
    const updateValues: Partial<typeof tasks.$inferInsert> = {};
    if (input.title !== undefined) updateValues.title = input.title;
    if (input.description !== undefined) updateValues.description = input.description;
    if (input.priority !== undefined) updateValues.priority = input.priority;
    if (input.dueDate !== undefined) updateValues.dueDate = input.dueDate;
    if (input.completed !== undefined) updateValues.completed = input.completed;

    const [updated] = await db
      .update(tasks)
      .set(updateValues)
      .where(and(eq(tasks.id, taskId), eq(tasks.userId, userId)))
      .returning();

    return updated ?? null;
  } catch (error) {
    console.error('Database update updateTaskForUser failed:', error);
    throw new Error('Failed to update the task.', { cause: error });
  }
}

export async function deleteTaskForUser(
  userId: number,
  taskId: number
): Promise<boolean> {
  try {
    const deleted = await db
      .delete(tasks)
      .where(and(eq(tasks.id, taskId), eq(tasks.userId, userId)))
      .returning({ id: tasks.id });

    return deleted.length > 0;
  } catch (error) {
    console.error('Database delete deleteTaskForUser failed:', error);
    throw new Error('Failed to delete the task.', { cause: error });
  }
}
