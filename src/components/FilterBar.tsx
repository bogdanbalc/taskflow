import React, { memo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';
import type { TaskFilter, SelectOption } from '@/types';

// ─── Constants ────────────────────────────────────────────────────────────────

export const FILTER_OPTIONS: SelectOption<TaskFilter>[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Completed', value: 'completed' },
  { label: 'Archived', value: 'archived' },
];

// ─── Props ────────────────────────────────────────────────────────────────────

interface FilterBarProps {
  activeFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  taskCounts?: Partial<Record<TaskFilter, number>>;
  testID?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const FilterBar = memo(function FilterBar({
  activeFilter,
  onFilterChange,
  taskCounts,
  testID,
}: FilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      testID={testID ?? 'filter-bar'}
    >
      {FILTER_OPTIONS.map(option => {
        const isActive = activeFilter === option.value;
        const count =
          taskCounts?.[option.value] !== undefined
            ? taskCounts[option.value]
            : undefined;

        return (
          <TouchableOpacity
            key={option.value}
            onPress={() => onFilterChange(option.value)}
            style={[styles.chip, isActive && styles.chipActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Filter by ${option.label}${count !== undefined ? `, ${count} tasks` : ''}`}
            testID={`filter-option-${option.value}`}
          >
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
              {option.label}
            </Text>
            {count !== undefined && (
              <View style={[styles.countBadge, isActive && styles.countBadgeActive]}>
                <Text
                  style={[styles.countText, isActive && styles.countTextActive]}
                  testID={`filter-count-${option.value}`}
                >
                  {count}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.neutral100,
    borderWidth: 1.5,
    borderColor: Colors.transparent,
  },
  chipActive: {
    backgroundColor: Colors.primary + '15',
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.neutral500,
  },
  chipTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  countBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.neutral200,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  countBadgeActive: {
    backgroundColor: Colors.primary,
  },
  countText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: Colors.neutral500,
  },
  countTextActive: {
    color: Colors.white,
  },
});
