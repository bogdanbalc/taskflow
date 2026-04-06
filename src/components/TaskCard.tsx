import React, { memo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadow } from '@/constants/theme';
import { formatDueDate, isDueSoon, isOverdue } from '@/utils/taskUtils';
import type { Task } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  testID?: string;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusCheckbox({
  status,
  onToggle,
}: {
  status: Task['status'];
  onToggle: () => void;
}) {
  const isCompleted = status === 'completed';
  return (
    <TouchableOpacity
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isCompleted }}
      accessibilityLabel={isCompleted ? 'Mark as active' : 'Mark as completed'}
      onPress={onToggle}
      style={[styles.checkbox, isCompleted && styles.checkboxCompleted]}
      testID="task-checkbox"
    >
      {isCompleted && <Text style={styles.checkmark}>✓</Text>}
    </TouchableOpacity>
  );
}

function DueDateBadge({ dueDate }: { dueDate: string | null }) {
  if (!dueDate) return null;

  const overdue = isOverdue(dueDate);
  const dueSoon = isDueSoon(dueDate);
  const label = formatDueDate(dueDate);

  const badgeStyle = overdue
    ? styles.badgeDanger
    : dueSoon
    ? styles.badgeWarning
    : styles.badgeNeutral;

  const textStyle = overdue
    ? styles.badgeDangerText
    : dueSoon
    ? styles.badgeWarningText
    : styles.badgeNeutralText;

  return (
    <View style={[styles.badge, badgeStyle]} testID="due-date-badge">
      <Text style={[styles.badgeText, textStyle]}>{label}</Text>
    </View>
  );
}

function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <View style={styles.tagList}>
      {tags.slice(0, 3).map(tag => (
        <View key={tag} style={styles.tag}>
          <Text style={styles.tagText}>#{tag}</Text>
        </View>
      ))}
      {tags.length > 3 && (
        <Text style={styles.tagOverflow}>+{tags.length - 3}</Text>
      )}
    </View>
  );
}

// ─── TaskCard ─────────────────────────────────────────────────────────────────

export const TaskCard = memo(function TaskCard({
  task,
  onToggle,
  onDelete,
  testID,
}: TaskCardProps) {
  const router = useRouter();
  const isCompleted = task.status === 'completed';
  const isArchived = task.status === 'archived';

  const handleToggle = useCallback(() => {
    if (!isArchived) onToggle(task.id);
  }, [task.id, isArchived, onToggle]);

  const handlePress = useCallback(() => {
    router.push(`/task/${task.id}`);
  }, [task.id, router]);

  const handleDelete = useCallback(() => {
    onDelete(task.id);
  }, [task.id, onDelete]);

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      testID={testID ?? 'task-card'}
      accessibilityRole="button"
      accessibilityLabel={`Task: ${task.title}`}
    >
      <View style={styles.row}>
        <StatusCheckbox status={task.status} onToggle={handleToggle} />

        <View style={styles.content}>
          <Text
            style={[styles.title, isCompleted && styles.titleCompleted]}
            numberOfLines={2}
            testID="task-title"
          >
            {task.title}
          </Text>

          {task.description.length > 0 && (
            <Text style={styles.description} numberOfLines={2} testID="task-description">
              {task.description}
            </Text>
          )}

          <View style={styles.meta}>
            <DueDateBadge dueDate={task.dueDate} />
            <TagList tags={task.tags} />
          </View>
        </View>

        {!isArchived && (
          <TouchableOpacity
            onPress={handleDelete}
            style={styles.deleteButton}
            testID="task-delete-button"
            accessibilityLabel="Delete task"
            accessibilityRole="button"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.deleteIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    </Pressable>
  );
});

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderColor: Colors.neutral300,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxCompleted: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkmark: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: FontWeight.bold,
    lineHeight: 14,
  },
  content: {
    flex: 1,
    gap: Spacing.xs,
  },
  title: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.neutral800,
    lineHeight: 22,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.neutral400,
  },
  description: {
    fontSize: FontSize.sm,
    color: Colors.neutral500,
    lineHeight: 18,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: 2,
  },
  badge: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  badgeDanger: { backgroundColor: Colors.dangerLight },
  badgeWarning: { backgroundColor: Colors.warningLight },
  badgeNeutral: { backgroundColor: Colors.neutral100 },
  badgeText: { fontSize: FontSize.xs, fontWeight: FontWeight.medium },
  badgeDangerText: { color: Colors.danger },
  badgeWarningText: { color: Colors.warning },
  badgeNeutralText: { color: Colors.neutral500 },
  tagList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  tag: {
    backgroundColor: Colors.primaryLight + '20',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  tagOverflow: {
    fontSize: FontSize.xs,
    color: Colors.neutral400,
    alignSelf: 'center',
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.neutral100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIcon: {
    fontSize: 11,
    color: Colors.neutral500,
    fontWeight: FontWeight.bold,
  },
});
