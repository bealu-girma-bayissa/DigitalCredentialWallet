import { useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, Text, View } from 'react-native';

import { Button, FadeInSection, ScreenBackground } from '../../components/common';
import { WalletActivityRow } from './components/WalletActivityRow';
import { useWallet } from './hooks/useWallet';
import { styles } from './styles';

export default function WalletScreen() {
    const router = useRouter();
    const {
        isLoading, errorMessage, recentActivity, qrByOrganization, holderDid, loadCredentials
    } = useWallet();

    return (
        <ScreenBackground>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <FadeInSection>
                    <View style={styles.headerRow}>
                        <Image
                            source={require('../../../assets/images/icon.png')}
                            style={styles.headerLogo}
                            resizeMode="contain"
                        />
                        <View>
                            <Text style={styles.title}>My Digital Wallet</Text>
                            <Text style={styles.subtitle}>Secure identity management</Text>
                        </View>
                    </View>
                </FadeInSection>

                <FadeInSection delay={40} style={styles.actions}>
                    <Button title="Add Document" variant="secondary" style={styles.actionButton} onPress={() => router.push('/scan')} />
                    <Button title="Refresh" style={styles.actionButton} onPress={() => void loadCredentials()} loading={isLoading} />
                </FadeInSection>

                <FadeInSection delay={80}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Documents</Text>
                        <Text style={styles.sectionSubtitle}>Holder DID: {holderDid}</Text>
                    </View>
                    <View style={styles.listCard}>
                        {errorMessage ? (
                            <View style={styles.messageRow}><Text style={styles.errorText}>{errorMessage}</Text></View>
                        ) : recentActivity.length === 0 && !isLoading ? (
                            <View style={styles.messageRow}><Text style={styles.emptyText}>No credentials found.</Text></View>
                        ) : (
                            recentActivity.map((item, index) => (
                                <WalletActivityRow
                                    key={item.id}
                                    item={item}
                                    isLast={index === recentActivity.length - 1}
                                    qrUrl={qrByOrganization[item.organizationId]}
                                />
                            ))
                        )}
                    </View>
                </FadeInSection>
            </ScrollView>
        </ScreenBackground>
    );
}
