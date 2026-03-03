import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { FadeInSection, ScreenBackground } from '../components/common';
import { appTheme } from '../constants/design';

const items = [
  { id: '1', title: 'What is a Verifiable Credential?', text: 'A tamper-evident digital credential.' },
  { id: '2', title: 'How wallet backup works', text: 'Encrypted backup with recovery options.' },
  { id: '3', title: 'Sharing credentials safely', text: 'Selective disclosure and consent-first sharing.' },
];

export default function ExploreScreen() {
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) {
      return items;
    }

    return items.filter((item) => item.title.toLowerCase().includes(term) || item.text.toLowerCase().includes(term));
  }, [query]);

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeInSection>
          <Text style={styles.title}>Explore</Text>
          <Text style={styles.subtitle}>Learning resources and insights for verifiable credentials.</Text>
        </FadeInSection>

        <FadeInSection delay={40}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search credentials and topics..."
            placeholderTextColor={appTheme.colors.textSubtle}
            style={styles.searchInput}
            autoCorrect={false}
            autoCapitalize="none"
          />
        </FadeInSection>

        {filteredItems.length === 0 ? (
          <FadeInSection delay={80} style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No results found</Text>
            <Text style={styles.emptyText}>Try another keyword.</Text>
          </FadeInSection>
        ) : (
          filteredItems.map((item, index) => (
            <FadeInSection key={item.id} delay={80 + index * 40} style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardText}>{item.text}</Text>
            </FadeInSection>
          ))
        )}
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: appTheme.spacing.screenH,
    paddingTop: appTheme.spacing.screenTop,
    paddingBottom: 132,
    gap: 12,
  },
  title: {
    fontSize: appTheme.typography.size.hero,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  subtitle: {
    marginTop: 4,
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  searchInput: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: appTheme.typography.size.body,
    fontFamily: appTheme.typography.familyBody,
    color: appTheme.colors.text,
    ...appTheme.shadow.soft,
  },
  card: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.lg,
    gap: 6,
    ...appTheme.shadow.soft,
  },
  cardTitle: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  cardText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textMuted,
    fontFamily: appTheme.typography.familyBody,
  },
  emptyCard: {
    backgroundColor: appTheme.colors.surface,
    borderRadius: appTheme.radius.xl,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: appTheme.spacing.lg,
    gap: 4,
    ...appTheme.shadow.soft,
  },
  emptyTitle: {
    fontSize: appTheme.typography.size.bodyLg,
    fontWeight: appTheme.typography.weight.bold,
    color: appTheme.colors.text,
    fontFamily: appTheme.typography.familyHeading,
  },
  emptyText: {
    fontSize: appTheme.typography.size.body,
    color: appTheme.colors.textSubtle,
    fontFamily: appTheme.typography.familyBody,
  },
});
