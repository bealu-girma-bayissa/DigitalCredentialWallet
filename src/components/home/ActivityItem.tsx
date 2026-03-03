import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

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
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  border: {
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  date: {
    marginTop: 2,
    fontSize: 12,
    color: '#64748b',
  },
});
