import { and, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { tasks, users, type UserRecord } from './schema.ts';

function formatOffsetDate(offsetDays: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offsetDays);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function seedDefaultDemoTasks(userId: number): Promise<void> {
  const claimed = await db
    .update(users)
    .set({ seededDemo: true })
    .where(and(eq(users.id, userId), eq(users.seededDemo, false)))
    .returning({ id: users.id });

  if (claimed.length === 0) {
    return;
  }

  await db.insert(tasks).values([
    {
      userId,
      title: 'Finalize Q4 product launch checklist',
      description:
        'Review release notes, QA sign-off, and stakeholder announcement draft before Friday.',
      priority: 'High',
      dueDate: formatOffsetDate(2),
      completed: false,
    },
    {
      userId,
      title: 'Renew domain & SSL certificates',
      description:
        'Verify auto-renewal billing details for primary production domains.',
      priority: 'High',
      dueDate: formatOffsetDate(-1),
      completed: false,
    },
    {
      userId,
      title: 'Prepare weekly team sprint agenda',
      description:
        'Collect blockers from engineering and design leads for the upcoming standup.',
      priority: 'Medium',
      dueDate: formatOffsetDate(4),
      completed: false,
    },
    {
      userId,
      title: 'Organize shared design assets folder',
      description:
        'Archive outdated mockups and standardize component naming across teams.',
      priority: 'Low',
      dueDate: formatOffsetDate(7),
      completed: false,
    },
    {
      userId,
      title: 'Submit monthly expense receipts',
      description:
        'Upload travel and software subscription invoices to the finance portal.',
      priority: 'Medium',
      dueDate: formatOffsetDate(-2),
      completed: true,
    },
    {
      userId,
      title: 'Configure TaskFlow workspace priorities',
      description:
        'Set up daily priority levels and verify pending vs. completed task filtering.',
      priority: 'Low',
      dueDate: formatOffsetDate(0),
      completed: true,
    },
  ]);
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string | null
): Promise<UserRecord> {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
        seededDemo: false,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(displayName !== undefined ? { displayName } : {}),
        },
      })
      .returning();

    const user = result[0];

    if (!user.seededDemo) {
      await seedDefaultDemoTasks(user.id);
    }

    return user;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Unable to verify user profile.', { cause: error });
  }
}
