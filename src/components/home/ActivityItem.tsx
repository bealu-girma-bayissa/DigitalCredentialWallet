import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { appTheme } from '../../constants/design';
import { Badge } from '../common/Badge';

interface ActivityItemProps {
  title: string;
  date: string;
  status: 'Completed' | 'Pending';
  border?: boolean;
}

export default function ActivityItem({ title, date, status, border = false }: ActivityItemProps) {
  return (
    <View style={[styles.row, border && styles.border]}>
      <View style={styles.info}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
      <Badge label={status} tone={status === 'Completed' ? 'success' : 'warning'} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: appTheme.spacing.lg,
    paddingVertical: appTheme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  border: {
    borderBottomWidth: 1,
    borderBottomColor: appTheme.colors.border,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: appTheme.typography.size.body,
    fontWeight: appTheme.typography.weight.semibold,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
  },
  date: {
    marginTop: 2,
    fontSize: appTheme.typography.size.caption,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
});
