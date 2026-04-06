import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react-native';
import { TaskCard } from './TaskCard';
import type { Task } from '@/types';

// ─── Mock expo-router ────────────────────────────────────────────────────────

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const BASE_TASK: Task = {
  id: '1',
  title: 'Test task title',
  description: 'Test description',
  status: 'active',
  createdAt: '2024-01-10T09:00:00.000Z',
  updatedAt: '2024-01-10T09:00:00.000Z',
  dueDate: null,
  tags: [],
};

const mockOnToggle = jest.fn();
const mockOnDelete = jest.fn();

function renderCard(overrides: Partial<Task> = {}) {
  const task = { ...BASE_TASK, ...overrides };
  return render(
    <TaskCard
      task={task}
      onToggle={mockOnToggle}
      onDelete={mockOnDelete}
    />,
  );
}

// ─── Tests ────────────────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
});

describe('TaskCard', () => {
  it('renders the task title', () => {
    renderCard();
    expect(screen.getByTestId('task-title')).toHaveTextContent('Test task title');
  });

  it('renders the task description', () => {
    renderCard();
    expect(screen.getByTestId('task-description')).toHaveTextContent('Test description');
  });

  it('does not render description when empty', () => {
    renderCard({ description: '' });
    expect(screen.queryByTestId('task-description')).toBeNull();
  });

  describe('checkbox', () => {
    it('renders unchecked for active tasks', () => {
      renderCard({ status: 'active' });
      const checkbox = screen.getByTestId('task-checkbox');
      expect(checkbox).toHaveAccessibilityState({ checked: false });
    });

    it('renders checked for completed tasks', () => {
      renderCard({ status: 'completed' });
      const checkbox = screen.getByTestId('task-checkbox');
      expect(checkbox).toHaveAccessibilityState({ checked: true });
    });

    it('calls onToggle with task id when pressed', () => {
      renderCard({ status: 'active' });
      fireEvent.press(screen.getByTestId('task-checkbox'));
      expect(mockOnToggle).toHaveBeenCalledWith('1');
    });

    it('does not call onToggle for archived tasks', () => {
      renderCard({ status: 'archived' });
      fireEvent.press(screen.getByTestId('task-checkbox'));
      expect(mockOnToggle).not.toHaveBeenCalled();
    });
  });

  describe('navigation', () => {
    it('navigates to task detail on press', () => {
      renderCard();
      fireEvent.press(screen.getByTestId('task-card'));
      expect(mockPush).toHaveBeenCalledWith('/task/1');
    });
  });

  describe('delete button', () => {
    it('renders delete button for non-archived tasks', () => {
      renderCard({ status: 'active' });
      expect(screen.getByTestId('task-delete-button')).toBeTruthy();
    });

    it('does not render delete button for archived tasks', () => {
      renderCard({ status: 'archived' });
      expect(screen.queryByTestId('task-delete-button')).toBeNull();
    });

    it('calls onDelete with task id when pressed', () => {
      renderCard();
      fireEvent.press(screen.getByTestId('task-delete-button'));
      expect(mockOnDelete).toHaveBeenCalledWith('1');
    });
  });

  describe('due date badge', () => {
    it('renders due date badge when dueDate is set', () => {
      const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();
      renderCard({ dueDate: futureDate });
      expect(screen.getByTestId('due-date-badge')).toBeTruthy();
    });

    it('does not render due date badge when dueDate is null', () => {
      renderCard({ dueDate: null });
      expect(screen.queryByTestId('due-date-badge')).toBeNull();
    });
  });

  describe('accessibility', () => {
    it('has correct accessibility label', () => {
      renderCard({ title: 'My task' });
      expect(screen.getByLabelText('Task: My task')).toBeTruthy();
    });

    it('has correct accessibility role', () => {
      renderCard();
      expect(screen.getByRole('button', { name: /test task title/i })).toBeTruthy();
    });
  });
});
