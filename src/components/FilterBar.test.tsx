import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react-native';
import { FilterBar, FILTER_OPTIONS } from './FilterBar';
import type { TaskFilter } from '@/types';

const mockOnFilterChange = jest.fn();

function renderFilterBar(
  activeFilter: TaskFilter = 'all',
  taskCounts?: Partial<Record<TaskFilter, number>>,
) {
  return render(
    <FilterBar
      activeFilter={activeFilter}
      onFilterChange={mockOnFilterChange}
      taskCounts={taskCounts}
    />,
  );
}

beforeEach(() => jest.clearAllMocks());

describe('FilterBar', () => {
  it('renders all filter options', () => {
    renderFilterBar();
    FILTER_OPTIONS.forEach(option => {
      expect(screen.getByTestId(`filter-option-${option.value}`)).toBeTruthy();
    });
  });

  it('marks the active filter as selected', () => {
    renderFilterBar('active');
    const activeChip = screen.getByTestId('filter-option-active');
    expect(activeChip).toHaveAccessibilityState({ selected: true });
  });

  it('marks inactive filters as not selected', () => {
    renderFilterBar('active');
    const allChip = screen.getByTestId('filter-option-all');
    expect(allChip).toHaveAccessibilityState({ selected: false });
  });

  it('calls onFilterChange with the correct value when a filter is pressed', () => {
    renderFilterBar('all');
    fireEvent.press(screen.getByTestId('filter-option-active'));
    expect(mockOnFilterChange).toHaveBeenCalledWith('active');
    expect(mockOnFilterChange).toHaveBeenCalledTimes(1);
  });

  describe('task counts', () => {
    it('renders count badges when taskCounts are provided', () => {
      renderFilterBar('all', { all: 5, active: 3, completed: 2, archived: 0 });
      expect(screen.getByTestId('filter-count-all')).toHaveTextContent('5');
      expect(screen.getByTestId('filter-count-active')).toHaveTextContent('3');
    });

    it('does not render count badges when taskCounts are not provided', () => {
      renderFilterBar('all');
      expect(screen.queryByTestId('filter-count-all')).toBeNull();
    });

    it('renders 0 count badge when count is 0', () => {
      renderFilterBar('all', { archived: 0 });
      expect(screen.getByTestId('filter-count-archived')).toHaveTextContent('0');
    });
  });

  describe('accessibility', () => {
    it('includes count in accessibility label when provided', () => {
      renderFilterBar('all', { active: 3 });
      expect(
        screen.getByLabelText('Filter by Active, 3 tasks'),
      ).toBeTruthy();
    });

    it('has button accessibility role for each option', () => {
      renderFilterBar();
      const allButtons = screen.getAllByRole('button');
      expect(allButtons.length).toBeGreaterThanOrEqual(FILTER_OPTIONS.length);
    });
  });
});
