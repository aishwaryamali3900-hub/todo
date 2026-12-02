import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  createTaskForUser,
  deleteTaskForUser,
  getTasksByUser,
  updateTaskForUser,
} from './src/db/tasks.ts';
import { type TaskRecord } from './src/db/schema.ts';
import { type AuthRequest, requireAuth } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_PRIORITIES = new Set(['High', 'Medium', 'Low']);
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function serializeTask(row: TaskRecord) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    priority: row.priority as 'High' | 'Medium' | 'Low',
    due_date: row.dueDate ?? null,
    completed: row.completed,
    created_at:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : String(row.createdAt),
  };
}

function isValidDateString(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return (
    parsed.getUTCFullYear() === y &&
    parsed.getUTCMonth() === m - 1 &&
    parsed.getUTCDate() === d
  );
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/tasks', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      if (!req.dbUser) {
        res.status(401).json({ error: 'Unauthorized user session.' });
        return;
      }
      const rows = await getTasksByUser(req.dbUser.id);
      res.json({ tasks: rows.map(serializeTask) });
    } catch (error) {
      console.error('GET /api/tasks error:', error);
      res.status(500).json({ error: 'Unable to load tasks right now.' });
    }
  });

  app.post('/api/tasks', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      if (!req.dbUser) {
        res.status(401).json({ error: 'Unauthorized user session.' });
        return;
      }

      const rawTitle = req.body?.title;
      if (typeof rawTitle !== 'string' || rawTitle.trim().length === 0) {
        res.status(400).json({ error: 'Task title is required.' });
        return;
      }
      const title = rawTitle.trim();
      if (title.length > 200) {
        res.status(400).json({ error: 'Task title must be 200 characters or fewer.' });
        return;
      }

      const rawDescription = req.body?.description;
      if (rawDescription !== undefined && typeof rawDescription !== 'string') {
        res.status(400).json({ error: 'Task description must be text.' });
        return;
      }
      const description = (rawDescription ?? '').trim();
      if (description.length > 2000) {
        res.status(400).json({ error: 'Task description must be 2000 characters or fewer.' });
        return;
      }

      const rawPriority = req.body?.priority ?? 'Medium';
      if (typeof rawPriority !== 'string' || !VALID_PRIORITIES.has(rawPriority)) {
        res.status(400).json({ error: 'Priority must be High, Medium, or Low.' });
        return;
      }
      const priority = rawPriority as 'High' | 'Medium' | 'Low';

      const rawDueDate = req.body?.due_date;
      let dueDate: string | null = null;
      if (rawDueDate !== undefined && rawDueDate !== null && rawDueDate !== '') {
        if (typeof rawDueDate !== 'string' || !isValidDateString(rawDueDate)) {
          res.status(400).json({ error: 'Due date must be a valid YYYY-MM-DD date.' });
          return;
        }
        dueDate = rawDueDate;
      }

      const created = await createTaskForUser(req.dbUser.id, {
        title,
        description,
        priority,
        dueDate,
      });

      res.status(201).json({ task: serializeTask(created) });
    } catch (error) {
      console.error('POST /api/tasks error:', error);
      res.status(500).json({ error: 'Unable to create task right now.' });
    }
  });

  app.patch('/api/tasks/:id', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      if (!req.dbUser) {
        res.status(401).json({ error: 'Unauthorized user session.' });
        return;
      }

      const taskId = Number(req.params.id);
      if (!Number.isInteger(taskId) || taskId <= 0) {
        res.status(400).json({ error: 'Invalid task ID.' });
        return;
      }

      const updates: {
        title?: string;
        description?: string;
        priority?: 'High' | 'Medium' | 'Low';
        dueDate?: string | null;
        completed?: boolean;
      } = {};

      if (req.body?.title !== undefined) {
        if (typeof req.body.title !== 'string' || req.body.title.trim().length === 0) {
          res.status(400).json({ error: 'Task title cannot be empty.' });
          return;
        }
        const trimmedTitle = req.body.title.trim();
        if (trimmedTitle.length > 200) {
          res.status(400).json({ error: 'Task title must be 200 characters or fewer.' });
          return;
        }
        updates.title = trimmedTitle;
      }

      if (req.body?.description !== undefined) {
        if (typeof req.body.description !== 'string') {
          res.status(400).json({ error: 'Task description must be text.' });
          return;
        }
        const trimmedDesc = req.body.description.trim();
        if (trimmedDesc.length > 2000) {
          res.status(400).json({ error: 'Task description must be 2000 characters or fewer.' });
          return;
        }
        updates.description = trimmedDesc;
      }

      if (req.body?.priority !== undefined) {
        if (
          typeof req.body.priority !== 'string' ||
          !VALID_PRIORITIES.has(req.body.priority)
        ) {
          res.status(400).json({ error: 'Priority must be High, Medium, or Low.' });
          return;
        }
        updates.priority = req.body.priority as 'High' | 'Medium' | 'Low';
      }

      if (req.body?.due_date !== undefined) {
        if (req.body.due_date === null || req.body.due_date === '') {
          updates.dueDate = null;
        } else if (
          typeof req.body.due_date === 'string' &&
          isValidDateString(req.body.due_date)
        ) {
          updates.dueDate = req.body.due_date;
        } else {
          res.status(400).json({ error: 'Due date must be a valid YYYY-MM-DD date.' });
          return;
        }
      }

      if (req.body?.completed !== undefined) {
        if (typeof req.body.completed !== 'boolean') {
          res.status(400).json({ error: 'Completed status must be a boolean.' });
          return;
        }
        updates.completed = req.body.completed;
      }

      if (Object.keys(updates).length === 0) {
        res.status(400).json({ error: 'No valid fields provided to update.' });
        return;
      }

      const updated = await updateTaskForUser(req.dbUser.id, taskId, updates);
      if (!updated) {
        res.status(404).json({ error: 'Task not found.' });
        return;
      }

      res.json({ task: serializeTask(updated) });
    } catch (error) {
      console.error('PATCH /api/tasks/:id error:', error);
      res.status(500).json({ error: 'Unable to update task right now.' });
    }
  });

  app.delete('/api/tasks/:id', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      if (!req.dbUser) {
        res.status(401).json({ error: 'Unauthorized user session.' });
        return;
      }

      const taskId = Number(req.params.id);
      if (!Number.isInteger(taskId) || taskId <= 0) {
        res.status(400).json({ error: 'Invalid task ID.' });
        return;
      }

      const deleted = await deleteTaskForUser(req.dbUser.id, taskId);
      if (!deleted) {
        res.status(404).json({ error: 'Task not found.' });
        return;
      }

      res.json({ deletedId: taskId });
    } catch (error) {
      console.error('DELETE /api/tasks/:id error:', error);
      res.status(500).json({ error: 'Unable to delete task right now.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`TaskFlow server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
