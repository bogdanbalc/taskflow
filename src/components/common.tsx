import React, { memo } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/theme';

// ─── EmptyState ───────────────────────────────────────────────────────────────

interface EmptyStateProps {
  title: string;
  subtitle?: string;
  icon?: string;
  testID?: string;
}

export const EmptyState = memo(function EmptyState({
  title,
  subtitle,
  icon = '📋',
  testID,
}: EmptyStateProps) {
  return (
    <View style={emptyStyles.container} testID={testID ?? 'empty-state'}>
      <Text style={emptyStyles.icon}>{icon}</Text>
      <Text style={emptyStyles.title}>{title}</Text>
      {subtitle && <Text style={emptyStyles.subtitle}>{subtitle}</Text>}
    </View>
  );
});

const emptyStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  icon: {
    fontSize: 48,
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.neutral700,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.neutral400,
    textAlign: 'center',
    lineHeight: 22,
  },
});

// ─── SearchBar ────────────────────────────────────────────────────────────────

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  testID?: string;
}

export const SearchBar = memo(function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search tasks…',
  testID,
}: SearchBarProps) {
  return (
    <View style={searchStyles.wrapper}>
      <Text style={searchStyles.icon}>🔍</Text>
      <TextInput
        style={searchStyles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.neutral400}
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCapitalize="none"
        autoCorrect={false}
        testID={testID ?? 'search-bar'}
        accessibilityLabel="Search tasks"
      />
    </View>
  );
});

const searchStyles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutral100,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.xs,
    paddingHorizontal: Spacing.md,
    height: 44,
    gap: Spacing.sm,
  },
  icon: {
    fontSize: 15,
  },
  input: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.neutral800,
    padding: 0,
  },
});
