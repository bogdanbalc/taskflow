import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchTaskById } from '@/services/api';
import { useUpdateTask, useDeleteTask, useToggleTask } from '@/hooks/useTasks';
import { formatDueDate, isOverdue } from '@/utils/taskUtils';
import {
  Colors,
  Spacing,
  FontSize,
  FontWeight,
  BorderRadius,
  Shadow,
} from '@/constants/theme';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { mutate: updateTask, isPending: isUpdating } = useUpdateTask();
  const { mutate: deleteTask } = useDeleteTask();
  const toggleTask = useToggleTask();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['task', id],
    queryFn: () => fetchTaskById(id),
    enabled: !!id && id !== 'new',
  });

  const task = data?.data;

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const handleEditStart = () => {
    if (!task) return;
    setEditTitle(task.title);
    setEditDescription(task.description);
    setIsEditing(true);
  };

  const handleEditSave = () => {
    if (!task) return;
    updateTask(
      { id: task.id, payload: { title: editTitle, description: editDescription } },
      { onSuccess: () => setIsEditing(false) },
    );
  };

  const handleDelete = () => {
    if (!task) return;
    Alert.alert('Delete Task', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteTask(task.id);
          router.back();
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (isError || !task) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Task not found.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>← Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const overdue = isOverdue(task.dueDate);
  const dueDateLabel = formatDueDate(task.dueDate);
  const isCompleted = task.status === 'completed';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Status Banner */}
      <View
        style={[
          styles.statusBanner,
          isCompleted ? styles.bannerCompleted : overdue ? styles.bannerOverdue : styles.bannerActive,
        ]}
      >
        <Text style={styles.statusBannerText}>
          {isCompleted ? '✅ Completed' : overdue ? '⚠️ Overdue' : '🔵 Active'}
        </Text>
      </View>

      {/* Title */}
      {isEditing ? (
        <TextInput
          style={styles.titleInput}
          value={editTitle}
          onChangeText={setEditTitle}
          multiline
          autoFocus
          testID="edit-title-input"
        />
      ) : (
        <Text
          style={[styles.title, isCompleted && styles.titleCompleted]}
          testID="detail-title"
        >
          {task.title}
        </Text>
      )}

      {/* Description */}
      {isEditing ? (
        <TextInput
          style={styles.descriptionInput}
          value={editDescription}
          onChangeText={setEditDescription}
          multiline
          placeholder="Add a description…"
          placeholderTextColor={Colors.neutral400}
          testID="edit-description-input"
        />
      ) : (
        <Text style={styles.description} testID="detail-description">
          {task.description || 'No description provided.'}
        </Text>
      )}

      {/* Meta */}
      <View style={styles.metaCard}>
        <MetaRow label="Status" value={task.status} />
        {task.dueDate && (
          <MetaRow
            label="Due"
            value={dueDateLabel}
            valueColor={overdue ? Colors.danger : undefined}
          />
        )}
        <MetaRow label="Created" value={new Date(task.createdAt).toLocaleDateString()} />
        <MetaRow label="Updated" value={new Date(task.updatedAt).toLocaleDateString()} />
        {task.tags.length > 0 && (
          <MetaRow label="Tags" value={task.tags.map(t => `#${t}`).join('  ')} />
        )}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        {isEditing ? (
          <>
            <ActionButton
              label={isUpdating ? 'Saving…' : 'Save Changes'}
              onPress={handleEditSave}
              variant="primary"
              disabled={isUpdating}
              testID="save-button"
            />
            <ActionButton
              label="Cancel"
              onPress={() => setIsEditing(false)}
              variant="ghost"
              testID="cancel-button"
            />
          </>
        ) : (
          <>
            {task.status !== 'archived' && (
              <ActionButton
                label={isCompleted ? 'Mark as Active' : 'Mark as Completed'}
                onPress={() => toggleTask(task.id)}
                variant="primary"
                testID="toggle-button"
              />
            )}
            <ActionButton
              label="Edit"
              onPress={handleEditStart}
              variant="secondary"
              testID="edit-button"
            />
            <ActionButton
              label="Delete"
              onPress={handleDelete}
              variant="danger"
              testID="delete-button"
            />
          </>
        )}
      </View>
    </ScrollView>
  );
}

function MetaRow({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={metaStyles.row}>
      <Text style={metaStyles.label}>{label}</Text>
      <Text style={[metaStyles.value, valueColor ? { color: valueColor } : undefined]}>
        {value}
      </Text>
    </View>
  );
}

const metaStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.neutral200,
  },
  label: { fontSize: FontSize.sm, color: Colors.neutral400, fontWeight: FontWeight.medium },
  value: { fontSize: FontSize.sm, color: Colors.neutral700, fontWeight: FontWeight.medium, flexShrink: 1, textAlign: 'right' },
});

function ActionButton({
  label,
  onPress,
  variant,
  disabled,
  testID,
}: {
  label: string;
  onPress: () => void;
  variant: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  testID?: string;
}) {
  const variantStyle = {
    primary: { bg: Colors.primary, text: Colors.white },
    secondary: { bg: Colors.neutral100, text: Colors.neutral700 },
    ghost: { bg: Colors.transparent, text: Colors.neutral500 },
    danger: { bg: Colors.dangerLight, text: Colors.danger },
  }[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.actionButton,
        { backgroundColor: variantStyle.bg },
        disabled && styles.actionButtonDisabled,
      ]}
      testID={testID}
      accessibilityRole="button"
    >
      <Text style={[styles.actionButtonText, { color: variantStyle.text }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.neutral50 },
  content: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xxl },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  statusBanner: {
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
  },
  bannerActive: { backgroundColor: Colors.primary + '15' },
  bannerCompleted: { backgroundColor: Colors.successLight },
  bannerOverdue: { backgroundColor: Colors.dangerLight },
  statusBannerText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.neutral700 },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.neutral800,
    lineHeight: 32,
  },
  titleCompleted: { textDecorationLine: 'line-through', color: Colors.neutral400 },
  titleInput: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.neutral800,
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
    paddingVertical: Spacing.xs,
  },
  description: { fontSize: FontSize.md, color: Colors.neutral500, lineHeight: 24 },
  descriptionInput: {
    fontSize: FontSize.md,
    color: Colors.neutral700,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  metaCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    ...Shadow.sm,
  },
  actions: { gap: Spacing.sm },
  actionButton: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  actionButtonDisabled: { opacity: 0.5 },
  actionButtonText: { fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  errorText: { fontSize: FontSize.lg, color: Colors.neutral500 },
  backLink: { fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.medium },
});
