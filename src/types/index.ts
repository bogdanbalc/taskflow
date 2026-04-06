// ─── Task Domain ────────────────────────────────────────────────────────────

export type TaskStatus = 'active' | 'completed' | 'archived';

export type TaskFilter = 'all' | TaskStatus;

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  dueDate: string | null;
  tags: string[];
}

export type CreateTaskPayload = Omit<Task, 'id' | 'createdAt' | 'updatedAt'>;

export type UpdateTaskPayload = Partial<Omit<Task, 'id' | 'createdAt'>> & {
  updatedAt: string;
};

// ─── API ────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  error: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ─── Store ───────────────────────────────────────────────────────────────────

export interface TaskStore {
  tasks: Task[];
  filter: TaskFilter;
  searchQuery: string;
  setFilter: (filter: TaskFilter) => void;
  setSearchQuery: (query: string) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, payload: UpdateTaskPayload) => void;
  removeTask: (id: string) => void;
  setTasks: (tasks: Task[]) => void;
  toggleTaskStatus: (id: string) => void;
}

// ─── UI ──────────────────────────────────────────────────────────────────────

export interface SelectOption<T extends string = string> {
  label: string;
  value: T;
}
