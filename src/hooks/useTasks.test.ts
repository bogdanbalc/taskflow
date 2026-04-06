import { renderHook, act } from '@testing-library/react-native';
import { useTaskStore } from '@/store/taskStore';
import type { Task } from '@/types';

// We test the store directly since it holds the core logic
// Integration tests for the hooks would require React Query wrapper setup

const makeMockTask = (overrides: Partial<Task> = {}): Task => ({
  id: '1',
  title: 'Test task',
  description: 'Description',
  status: 'active',
  createdAt: '2024-01-10T09:00:00.000Z',
  updatedAt: '2024-01-10T09:00:00.000Z',
  dueDate: null,
  tags: [],
  ...overrides,
});

describe('useTaskStore', () => {
  beforeEach(() => {
    // Reset store state between tests
    useTaskStore.setState({
      tasks: [],
      filter: 'all',
      searchQuery: '',
    });
  });

  describe('setTasks', () => {
    it('sets the task list', () => {
      const tasks = [makeMockTask({ id: '1' }), makeMockTask({ id: '2' })];
      act(() => useTaskStore.getState().setTasks(tasks));
      expect(useTaskStore.getState().tasks).toHaveLength(2);
    });
  });

  describe('addTask', () => {
    it('appends a task to the list', () => {
      const task = makeMockTask({ id: '1' });
      act(() => useTaskStore.getState().addTask(task));
      expect(useTaskStore.getState().tasks).toContainEqual(task);
    });
  });

  describe('removeTask', () => {
    it('removes a task by id', () => {
      const tasks = [makeMockTask({ id: '1' }), makeMockTask({ id: '2' })];
      act(() => useTaskStore.getState().setTasks(tasks));
      act(() => useTaskStore.getState().removeTask('1'));
      expect(useTaskStore.getState().tasks).toHaveLength(1);
      expect(useTaskStore.getState().tasks[0].id).toBe('2');
    });

    it('does nothing if task id does not exist', () => {
      const tasks = [makeMockTask({ id: '1' })];
      act(() => useTaskStore.getState().setTasks(tasks));
      act(() => useTaskStore.getState().removeTask('999'));
      expect(useTaskStore.getState().tasks).toHaveLength(1);
    });
  });

  describe('updateTask', () => {
    it('updates the correct task', () => {
      const tasks = [makeMockTask({ id: '1', title: 'Old title' })];
      act(() => useTaskStore.getState().setTasks(tasks));
      act(() =>
        useTaskStore.getState().updateTask('1', {
          title: 'New title',
          updatedAt: '2024-01-11T00:00:00.000Z',
        }),
      );
      expect(useTaskStore.getState().tasks[0].title).toBe('New title');
    });

    it('does not affect other tasks', () => {
      const tasks = [
        makeMockTask({ id: '1', title: 'Task 1' }),
        makeMockTask({ id: '2', title: 'Task 2' }),
      ];
      act(() => useTaskStore.getState().setTasks(tasks));
      act(() =>
        useTaskStore.getState().updateTask('1', {
          title: 'Updated',
          updatedAt: new Date().toISOString(),
        }),
      );
      expect(useTaskStore.getState().tasks[1].title).toBe('Task 2');
    });
  });

  describe('toggleTaskStatus', () => {
    it('toggles active task to completed', () => {
      const task = makeMockTask({ id: '1', status: 'active' });
      act(() => useTaskStore.getState().setTasks([task]));
      act(() => useTaskStore.getState().toggleTaskStatus('1'));
      expect(useTaskStore.getState().tasks[0].status).toBe('completed');
    });

    it('toggles completed task back to active', () => {
      const task = makeMockTask({ id: '1', status: 'completed' });
      act(() => useTaskStore.getState().setTasks([task]));
      act(() => useTaskStore.getState().toggleTaskStatus('1'));
      expect(useTaskStore.getState().tasks[0].status).toBe('active');
    });

    it('does nothing for non-existent id', () => {
      const task = makeMockTask({ id: '1', status: 'active' });
      act(() => useTaskStore.getState().setTasks([task]));
      act(() => useTaskStore.getState().toggleTaskStatus('999'));
      expect(useTaskStore.getState().tasks[0].status).toBe('active');
    });

    it('updates the updatedAt timestamp', () => {
      const task = makeMockTask({ id: '1', updatedAt: '2024-01-01T00:00:00.000Z' });
      act(() => useTaskStore.getState().setTasks([task]));
      act(() => useTaskStore.getState().toggleTaskStatus('1'));
      expect(useTaskStore.getState().tasks[0].updatedAt).not.toBe(
        '2024-01-01T00:00:00.000Z',
      );
    });
  });

  describe('filter', () => {
    it('defaults to "all"', () => {
      expect(useTaskStore.getState().filter).toBe('all');
    });

    it('updates filter', () => {
      act(() => useTaskStore.getState().setFilter('active'));
      expect(useTaskStore.getState().filter).toBe('active');
    });
  });

  describe('searchQuery', () => {
    it('defaults to empty string', () => {
      expect(useTaskStore.getState().searchQuery).toBe('');
    });

    it('updates search query', () => {
      act(() => useTaskStore.getState().setSearchQuery('hello'));
      expect(useTaskStore.getState().searchQuery).toBe('hello');
    });
  });
});
