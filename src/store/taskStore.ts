import { create } from 'zustand';
import type { Task, TaskStore, TaskFilter, UpdateTaskPayload } from '@/types';

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  filter: 'all',
  searchQuery: '',

  setFilter: (filter: TaskFilter) => set({ filter }),

  setSearchQuery: (searchQuery: string) => set({ searchQuery }),

  setTasks: (tasks: Task[]) => set({ tasks }),

  addTask: (task: Task) =>
    set(state => ({ tasks: [...state.tasks, task] })),

  updateTask: (id: string, payload: UpdateTaskPayload) =>
    set(state => ({
      tasks: state.tasks.map(task =>
        task.id === id ? { ...task, ...payload } : task,
      ),
    })),

  removeTask: (id: string) =>
    set(state => ({
      tasks: state.tasks.filter(task => task.id !== id),
    })),

  toggleTaskStatus: (id: string) => {
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;

    const nextStatus = task.status === 'active' ? 'completed' : 'active';
    set(state => ({
      tasks: state.tasks.map(t =>
        t.id === id
          ? { ...t, status: nextStatus, updatedAt: new Date().toISOString() }
          : t,
      ),
    }));
  },
}));
