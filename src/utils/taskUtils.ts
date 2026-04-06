import type { Task, TaskFilter, TaskStatus } from '@/types';

// ─── Filtering ────────────────────────────────────────────────────────────────

/**
 * Filters tasks based on the active filter and an optional search query.
 *
 * BUG: The 'active' filter condition is inverted — it returns tasks that are
 * NOT active instead of tasks that ARE active. A senior engineer should catch
 * this by reading the logic or noticing the broken UI behaviour.
 */
export function filterTasks(
  tasks: Task[],
  filter: TaskFilter,
  searchQuery: string = '',
): Task[] {
  let filtered = tasks;

  if (filter !== 'all') {
    filtered = filtered.filter(task =>
      // ❌ BUG: should be task.status === filter
      task.status !== filter,
    );
  }

  if (searchQuery.trim().length > 0) {
    const query = searchQuery.trim().toLowerCase();
    filtered = filtered.filter(
      task =>
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query) ||
        task.tags.some(tag => tag.toLowerCase().includes(query)),
    );
  }

  return filtered;
}

// ─── Sorting ──────────────────────────────────────────────────────────────────

export type SortField = 'createdAt' | 'updatedAt' | 'title' | 'dueDate';
export type SortDirection = 'asc' | 'desc';

export function sortTasks(
  tasks: Task[],
  field: SortField,
  direction: SortDirection = 'desc',
): Task[] {
  return [...tasks].sort((a, b) => {
    let comparison = 0;

    if (field === 'title') {
      comparison = a.title.localeCompare(b.title);
    } else if (field === 'dueDate') {
      // Tasks with no due date go to the end
      if (!a.dueDate && !b.dueDate) comparison = 0;
      else if (!a.dueDate) comparison = 1;
      else if (!b.dueDate) comparison = -1;
      else comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    } else {
      comparison =
        new Date(a[field]).getTime() - new Date(b[field]).getTime();
    }

    return direction === 'asc' ? comparison : -comparison;
  });
}

// ─── Stats ───────────────────────────────────────────────────────────────────

export interface TaskStats {
  total: number;
  active: number;
  completed: number;
  archived: number;
  completionRate: number; // 0-100
}

export function getTaskStats(tasks: Task[]): TaskStats {
  const counts = tasks.reduce(
    (acc, task) => {
      acc[task.status] = (acc[task.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<TaskStatus, number>,
  );

  const active = counts.active ?? 0;
  const completed = counts.completed ?? 0;
  const archived = counts.archived ?? 0;
  const total = active + completed + archived;
  const completionRate =
    total > 0 ? Math.round((completed / (active + completed)) * 100) : 0;

  return { total, active, completed, archived, completionRate };
}

// ─── Formatting ───────────────────────────────────────────────────────────────

export function formatDueDate(dueDate: string | null): string {
  if (!dueDate) return '';

  const due = new Date(dueDate);
  const now = new Date();
  const diffMs = due.getTime() - now.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'Overdue';
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays <= 7) return `Due in ${diffDays} days`;

  return due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function isDueSoon(dueDate: string | null, thresholdDays = 3): boolean {
  if (!dueDate) return false;
  const diffMs = new Date(dueDate).getTime() - Date.now();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= thresholdDays;
}

export function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false;
  return new Date(dueDate).getTime() < Date.now();
}
