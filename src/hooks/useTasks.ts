import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTasks, createTask, updateTask, deleteTask } from '@/services/api';
import { useTaskStore } from '@/store/taskStore';
import { filterTasks, sortTasks } from '@/utils/taskUtils';
import type { Task, CreateTaskPayload, TaskFilter } from '@/types';

export const TASKS_QUERY_KEY = ['tasks'] as const;

// ─── Query Hooks ──────────────────────────────────────────────────────────────

export function useTasks() {
  const { setTasks, tasks, filter, searchQuery } = useTaskStore();

  const query = useQuery({
    queryKey: TASKS_QUERY_KEY,
    queryFn: fetchTasks,
  });

  // Sync remote data into local store
  useEffect(() => {
    if (query.data?.data) {
      setTasks(query.data.data);
    }
  }, [query.data, setTasks]);

  const filteredTasks = filterTasks(tasks, filter, searchQuery);
  const sortedTasks = sortTasks(filteredTasks, 'createdAt', 'desc');

  return {
    tasks: sortedTasks,
    allTasks: tasks,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

// ─── Mutation Hooks ───────────────────────────────────────────────────────────

export function useCreateTask() {
  const queryClient = useQueryClient();
  const { addTask } = useTaskStore();

  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => createTask(payload),
    onSuccess: ({ data }) => {
      addTask(data);
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  const { updateTask: updateLocalTask } = useTaskStore();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<Omit<Task, 'id' | 'createdAt'>>;
    }) => updateTask(id, payload),
    onSuccess: ({ data }) => {
      updateLocalTask(data.id, { ...data, updatedAt: data.updatedAt });
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  const { removeTask } = useTaskStore();

  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: (_, id) => {
      removeTask(id);
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
    },
  });
}

export function useToggleTask() {
  const { toggleTaskStatus, tasks } = useTaskStore();
  const { mutate: updateRemote } = useUpdateTask();

  return (id: string) => {
    // Optimistic local update
    toggleTaskStatus(id);

    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const nextStatus = task.status === 'active' ? 'completed' : 'active';
    updateRemote({ id, payload: { status: nextStatus } });
  };
}

// ─── Filter Hook ──────────────────────────────────────────────────────────────

export function useTaskFilter() {
  const { filter, setFilter, searchQuery, setSearchQuery } = useTaskStore();
  return { filter, setFilter, searchQuery, setSearchQuery };
}

export type { TaskFilter };
