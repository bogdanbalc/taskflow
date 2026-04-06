import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTasks } from '@/hooks/useTasks';
import { getTaskStats } from '@/utils/taskUtils';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadow } from '@/constants/theme';

export default function StatsScreen() {
  const { allTasks, isLoading } = useTasks();
  const stats = getTaskStats(allTasks);

  const tagFrequency = allTasks
    .flatMap(t => t.tags)
    .reduce<Record<string, number>>((acc, tag) => {
      acc[tag] = (acc[tag] ?? 0) + 1;
      return acc;
    }, {});

  const topTags = Object.entries(tagFrequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.sectionTitle}>Overview</Text>

      <View style={styles.statsGrid}>
        <StatCard label="Total" value={stats.total} color={Colors.primary} />
        <StatCard label="Active" value={stats.active} color={Colors.warning} />
        <StatCard label="Completed" value={stats.completed} color={Colors.success} />
        <StatCard label="Archived" value={stats.archived} color={Colors.neutral400} />
      </View>

      <View style={styles.completionCard}>
        <View style={styles.completionHeader}>
          <Text style={styles.completionLabel}>Completion Rate</Text>
          <Text style={styles.completionValue}>{stats.completionRate}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${stats.completionRate}%` as `${number}%` },
            ]}
          />
        </View>
        <Text style={styles.completionSubtext}>
          {stats.completed} of {stats.active + stats.completed} tasks done
        </Text>
      </View>

      {topTags.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Top Tags</Text>
          <View style={styles.card}>
            {topTags.map(([tag, count]) => (
              <View key={tag} style={styles.tagRow}>
                <Text style={styles.tagName}>#{tag}</Text>
                <View style={styles.tagBarWrapper}>
                  <View
                    style={[
                      styles.tagBar,
                      {
                        width: `${(count / (topTags[0]?.[1] ?? 1)) * 100}%` as `${number}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.tagCount}>{count}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.neutral50 },
  content: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xxl },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.neutral800,
    marginTop: Spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderTopWidth: 3,
    alignItems: 'center',
    ...Shadow.sm,
  },
  statValue: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
  },
  statLabel: {
    fontSize: FontSize.sm,
    color: Colors.neutral500,
    fontWeight: FontWeight.medium,
    marginTop: 2,
  },
  completionCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  completionLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.neutral700,
  },
  completionValue: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  progressTrack: {
    height: 10,
    backgroundColor: Colors.neutral100,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },
  completionSubtext: {
    fontSize: FontSize.sm,
    color: Colors.neutral400,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  tagName: {
    width: 90,
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  tagBarWrapper: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.neutral100,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  tagBar: {
    height: '100%',
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.full,
  },
  tagCount: {
    width: 20,
    fontSize: FontSize.sm,
    color: Colors.neutral400,
    textAlign: 'right',
  },
});
