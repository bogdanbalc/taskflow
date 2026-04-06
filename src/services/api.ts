import type { Task, CreateTaskPayload, ApiResponse, PaginatedResponse } from '@/types';

// ─── Mock Data ───────────────────────────────────────────────────────────────

const MOCK_TASKS: Task[] = [
  {
    id: '1',
    title: 'Finalize Q1 roadmap',
    description: 'Review and finalize the product roadmap for Q1 with the team leads.',
    status: 'active',
    createdAt: '2024-01-10T09:00:00.000Z',
    updatedAt: '2024-01-10T09:00:00.000Z',
    dueDate: '2024-01-31T23:59:59.000Z',
    tags: ['planning', 'product'],
  },
  {
    id: '2',
    title: 'Code review: auth module',
    description: 'Review the new authentication module PR submitted by the backend team.',
    status: 'completed',
    createdAt: '2024-01-08T14:00:00.000Z',
    updatedAt: '2024-01-09T11:30:00.000Z',
    dueDate: null,
    tags: ['engineering', 'security'],
  },
  {
    id: '3',
    title: 'Update onboarding flow',
    description: 'Redesign the user onboarding screens based on the new design system.',
    status: 'active',
    createdAt: '2024-01-09T08:00:00.000Z',
    updatedAt: '2024-01-09T08:00:00.000Z',
    dueDate: '2024-01-25T23:59:59.000Z',
    tags: ['design', 'ux'],
  },
  {
    id: '4',
    title: 'Set up EAS build pipeline',
    description: 'Configure Expo Application Services for automated iOS and Android builds.',
    status: 'active',
    createdAt: '2024-01-11T10:00:00.000Z',
    updatedAt: '2024-01-11T10:00:00.000Z',
    dueDate: null,
    tags: ['devops', 'ci-cd'],
  },
  {
    id: '5',
    title: 'Write unit tests for TaskCard',
    description: 'Achieve >80% coverage on the TaskCard component and its hooks.',
    status: 'completed',
    createdAt: '2024-01-07T09:00:00.000Z',
    updatedAt: '2024-01-08T16:00:00.000Z',
    dueDate: null,
    tags: ['testing', 'engineering'],
  },
  {
    id: '6',
    title: 'Performance audit',
    description: 'Profile the task list screen and identify re-render bottlenecks.',
    status: 'archived',
    createdAt: '2024-01-05T09:00:00.000Z',
    updatedAt: '2024-01-06T15:00:00.000Z',
    dueDate: null,
    tags: ['performance'],
  },
];

// ─── Simulate network delay ───────────────────────────────────────────────────

const delay = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

// In-memory store for demo
let taskStore: Task[] = [...MOCK_TASKS];

// ─── API Functions ────────────────────────────────────────────────────────────

export async function fetchTasks(): Promise<PaginatedResponse<Task>> {
  await delay(600);
  return {
    data: taskStore,
    total: taskStore.length,
    page: 1,
    pageSize: 50,
  };
}

export async function fetchTaskById(id: string): Promise<ApiResponse<Task>> {
  await delay(300);
  const task = taskStore.find(t => t.id === id);
  if (!task) {
    return { data: null as unknown as Task, error: 'Task not found' };
  }
  return { data: task, error: null };
}

export async function createTask(
  payload: CreateTaskPayload,
): Promise<ApiResponse<Task>> {
  await delay(500);
  const newTask: Task = {
    ...payload,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  taskStore = [...taskStore, newTask];
  return { data: newTask, error: null };
}

export async function updateTask(
  id: string,
  payload: Partial<Omit<Task, 'id' | 'createdAt'>>,
): Promise<ApiResponse<Task>> {
  await delay(400);
  const index = taskStore.findIndex(t => t.id === id);
  if (index === -1) {
    return { data: null as unknown as Task, error: 'Task not found' };
  }
  const updated: Task = {
    ...taskStore[index],
    ...payload,
    updatedAt: new Date().toISOString(),
  };
  taskStore = taskStore.map(t => (t.id === id ? updated : t));
  return { data: updated, error: null };
}

export async function deleteTask(id: string): Promise<ApiResponse<boolean>> {
  await delay(400);
  const exists = taskStore.some(t => t.id === id);
  if (!exists) {
    return { data: false, error: 'Task not found' };
  }
  taskStore = taskStore.filter(t => t.id !== id);
  return { data: true, error: null };
}
