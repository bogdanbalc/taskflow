import React, { useCallback } from 'react';
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTasks, useDeleteTask, useToggleTask, useTaskFilter } from '@/hooks/useTasks';
import { getTaskStats } from '@/utils/taskUtils';
import { TaskCard } from '@/components/TaskCard';
import { FilterBar } from '@/components/FilterBar';
import { EmptyState, SearchBar } from '@/components/common';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/theme';
import type { Task, TaskFilter } from '@/types';

export default function TasksScreen() {
  const router = useRouter();
  const { tasks, allTasks, isLoading, isError, refetch } = useTasks();
  const { filter, setFilter, searchQuery, setSearchQuery } = useTaskFilter();
  const { mutate: deleteTask } = useDeleteTask();
  const toggleTask = useToggleTask();

  const stats = getTaskStats(allTasks);

  const taskCounts: Partial<Record<TaskFilter, number>> = {
    all: allTasks.length,
    active: stats.active,
    completed: stats.completed,
    archived: stats.archived,
  };

  const handleDelete = useCallback(
    (id: string) => {
      Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteTask(id),
        },
      ]);
    },
    [deleteTask],
  );

  const handleToggle = useCallback(
    (id: string) => {
      toggleTask(id);
    },
    [toggleTask],
  );

  const renderTask = useCallback(
    ({ item }: { item: Task }) => (
      <TaskCard
        task={item}
        onToggle={handleToggle}
        onDelete={handleDelete}
        testID={`task-card-${item.id}`}
      />
    ),
    [handleToggle, handleDelete],
  );

  const keyExtractor = useCallback((item: Task) => item.id, []);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.centered}>
        <EmptyState
          icon="⚠️"
          title="Something went wrong"
          subtitle="Failed to load tasks. Tap to retry."
        />
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
      <FilterBar
        activeFilter={filter}
        onFilterChange={setFilter}
        taskCounts={taskCounts}
      />

      <FlatList
        data={tasks}
        keyExtractor={keyExtractor}
        renderItem={renderTask}
        contentContainerStyle={[
          styles.list,
          tasks.length === 0 && styles.listEmpty,
        ]}
        ListEmptyComponent={
          <EmptyState
            icon={searchQuery ? '🔍' : '🎉'}
            title={
              searchQuery
                ? 'No results found'
                : filter === 'all'
                ? 'No tasks yet'
                : `No ${filter} tasks`
            }
            subtitle={
              searchQuery
                ? 'Try a different search term'
                : 'Tap + to create your first task'
            }
          />
        }
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={5}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/task/new')}
        accessibilityRole="button"
        accessibilityLabel="Create new task"
        testID="create-task-fab"
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

TasksScreen.options = {
  title: 'Tasks',
  headerRight: () => null,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral50,
    paddingTop: Spacing.sm,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 100,
  },
  listEmpty: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  fabIcon: {
    fontSize: 28,
    color: Colors.white,
    lineHeight: 32,
  },
  retryButton: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
  },
  retryText: {
    color: Colors.white,
    fontWeight: FontWeight.semibold,
    fontSize: FontSize.md,
  },
});
