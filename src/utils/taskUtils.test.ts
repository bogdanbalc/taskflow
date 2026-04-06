import { filterTasks, sortTasks, getTaskStats, formatDueDate, isDueSoon, isOverdue } from './taskUtils';
import type { Task } from '@/types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const makeMockTask = (overrides: Partial<Task> = {}): Task => ({
  id: '1',
  title: 'Test task',
  description: 'A test task',
  status: 'active',
  createdAt: '2024-01-10T09:00:00.000Z',
  updatedAt: '2024-01-10T09:00:00.000Z',
  dueDate: null,
  tags: [],
  ...overrides,
});

const MOCK_TASKS: Task[] = [
  makeMockTask({ id: '1', title: 'Alpha', status: 'active', tags: ['engineering'] }),
  makeMockTask({ id: '2', title: 'Beta', status: 'completed', tags: ['design'] }),
  makeMockTask({ id: '3', title: 'Gamma', status: 'active', description: 'Some important work' }),
  makeMockTask({ id: '4', title: 'Delta', status: 'archived' }),
];

// ─── filterTasks ─────────────────────────────────────────────────────────────

describe('filterTasks', () => {
  describe('filter: all', () => {
    it('returns all tasks when filter is "all"', () => {
      const result = filterTasks(MOCK_TASKS, 'all');
      expect(result).toHaveLength(4);
    });
  });

  describe('filter: active', () => {
    it('returns only active tasks', () => {
      const result = filterTasks(MOCK_TASKS, 'active');
      expect(result).toHaveLength(2);
      expect(result.every(t => t.status === 'active')).toBe(true);
    });

    it('does not include completed or archived tasks in active filter', () => {
      const result = filterTasks(MOCK_TASKS, 'active');
      expect(result.some(t => t.status === 'completed')).toBe(false);
      expect(result.some(t => t.status === 'archived')).toBe(false);
    });
  });

  describe('filter: completed', () => {
    it('returns only completed tasks', () => {
      const result = filterTasks(MOCK_TASKS, 'completed');
      expect(result).toHaveLength(1);
      expect(result[0].status).toBe('completed');
    });
  });

  describe('filter: archived', () => {
    it('returns only archived tasks', () => {
      const result = filterTasks(MOCK_TASKS, 'archived');
      expect(result).toHaveLength(1);
      expect(result[0].status).toBe('archived');
    });
  });

  describe('search', () => {
    it('filters by title (case-insensitive)', () => {
      const result = filterTasks(MOCK_TASKS, 'all', 'alpha');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });

    it('filters by description', () => {
      const result = filterTasks(MOCK_TASKS, 'all', 'important');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('3');
    });

    it('filters by tag', () => {
      const result = filterTasks(MOCK_TASKS, 'all', 'engineering');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });

    it('returns empty array when no match', () => {
      const result = filterTasks(MOCK_TASKS, 'all', 'zzznomatch');
      expect(result).toHaveLength(0);
    });

    it('ignores whitespace-only search queries', () => {
      const result = filterTasks(MOCK_TASKS, 'all', '   ');
      expect(result).toHaveLength(4);
    });

    it('combines filter and search correctly', () => {
      const result = filterTasks(MOCK_TASKS, 'active', 'alpha');
      expect(result).toHaveLength(1);
      expect(result[0].status).toBe('active');
    });
  });
});

// ─── sortTasks ────────────────────────────────────────────────────────────────

describe('sortTasks', () => {
  const tasks: Task[] = [
    makeMockTask({ id: '1', title: 'Charlie', createdAt: '2024-01-01T00:00:00.000Z' }),
    makeMockTask({ id: '2', title: 'Alice', createdAt: '2024-01-03T00:00:00.000Z' }),
    makeMockTask({ id: '3', title: 'Bob', createdAt: '2024-01-02T00:00:00.000Z' }),
  ];

  it('sorts by title ascending', () => {
    const result = sortTasks(tasks, 'title', 'asc');
    expect(result.map(t => t.title)).toEqual(['Alice', 'Bob', 'Charlie']);
  });

  it('sorts by title descending', () => {
    const result = sortTasks(tasks, 'title', 'desc');
    expect(result.map(t => t.title)).toEqual(['Charlie', 'Bob', 'Alice']);
  });

  it('sorts by createdAt descending by default', () => {
    const result = sortTasks(tasks, 'createdAt');
    expect(result[0].id).toBe('2'); // most recent
  });

  it('places tasks without due date at the end', () => {
    const withDueDates: Task[] = [
      makeMockTask({ id: '1', dueDate: null }),
      makeMockTask({ id: '2', dueDate: '2024-01-15T00:00:00.000Z' }),
      makeMockTask({ id: '3', dueDate: '2024-01-10T00:00:00.000Z' }),
    ];
    const result = sortTasks(withDueDates, 'dueDate', 'asc');
    expect(result[result.length - 1].id).toBe('1');
  });

  it('does not mutate the original array', () => {
    const original = [...tasks];
    sortTasks(tasks, 'title', 'asc');
    expect(tasks).toEqual(original);
  });
});

// ─── getTaskStats ─────────────────────────────────────────────────────────────

describe('getTaskStats', () => {
  it('returns correct counts', () => {
    const stats = getTaskStats(MOCK_TASKS);
    expect(stats.active).toBe(2);
    expect(stats.completed).toBe(1);
    expect(stats.archived).toBe(1);
    expect(stats.total).toBe(4);
  });

  it('calculates completionRate correctly', () => {
    const stats = getTaskStats(MOCK_TASKS);
    // 1 completed out of 3 (active + completed), archived excluded
    expect(stats.completionRate).toBe(33);
  });

  it('returns 0 completionRate for empty list', () => {
    const stats = getTaskStats([]);
    expect(stats.completionRate).toBe(0);
  });

  it('returns 100 completionRate when all tasks are completed', () => {
    const allCompleted = MOCK_TASKS.map(t => ({ ...t, status: 'completed' as const }));
    const stats = getTaskStats(allCompleted);
    expect(stats.completionRate).toBe(100);
  });
});

// ─── formatDueDate ────────────────────────────────────────────────────────────

describe('formatDueDate', () => {
  it('returns empty string for null due date', () => {
    expect(formatDueDate(null)).toBe('');
  });

  it('returns "Overdue" for past dates', () => {
    const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    expect(formatDueDate(pastDate)).toBe('Overdue');
  });

  it('returns "Due today" for today', () => {
    const today = new Date(Date.now() + 1000 * 60 * 30).toISOString(); // 30min from now
    expect(formatDueDate(today)).toBe('Due today');
  });
});

// ─── isDueSoon / isOverdue ────────────────────────────────────────────────────

describe('isDueSoon', () => {
  it('returns true when due within threshold', () => {
    const soon = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
    expect(isDueSoon(soon)).toBe(true);
  });

  it('returns false for null due date', () => {
    expect(isDueSoon(null)).toBe(false);
  });

  it('returns false when due far in the future', () => {
    const far = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    expect(isDueSoon(far)).toBe(false);
  });
});

describe('isOverdue', () => {
  it('returns true for past due dates', () => {
    const past = new Date(Date.now() - 1000).toISOString();
    expect(isOverdue(past)).toBe(true);
  });

  it('returns false for null', () => {
    expect(isOverdue(null)).toBe(false);
  });

  it('returns false for future dates', () => {
    const future = new Date(Date.now() + 1000 * 60 * 60).toISOString();
    expect(isOverdue(future)).toBe(false);
  });
});
