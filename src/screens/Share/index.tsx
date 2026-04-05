import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { getCredentialClaims } from '../../utils/uiHelpers';
import { Button, EmptyState, FadeInSection, ScreenBackground, SkeletonLoader, ProgressIndicator } from '../../components/common';
import { appTheme } from '@/src/constants/design';
import { ShareClaimItem } from './components/ShareClaimItem';
import { ShareCredentialItem } from './components/ShareCredentialItem';
import { ShareResultContent } from './components/ShareResultContent';
import { useShare } from './hooks/useShare';
import { styles } from './styles';

export default function ShareScreen() {
    const params = useLocalSearchParams<{ verificationRequestId?: string | string[]; requestId?: string | string[] }>();
    const verificationRequestId = typeof params.verificationRequestId === 'string'
        ? params.verificationRequestId
        : typeof params.requestId === 'string'
            ? params.requestId
            : undefined;

    const {
        credentials, isLoading, selectedCredential, selectedClaims, setSelectedClaims, claimsError,
        requiredClaims, verificationRequestDetails, isLoadingRequest, requestError,
        isGenerating, generateError, result, copiedLink, copiedCode,
        loadCredentials, resetState, handleSelectCredential, toggleClaim, handleGenerate,
        handleCopyLink, handleCopyCode, handleNativeShare, handleOpenLink
    } = useShare({ verificationRequestId });

    useFocusEffect(
        React.useCallback(() => {
            loadCredentials();
            resetState();
        }, [])
    );

    if (result) {
        return (
            <ScreenBackground>
                <ShareResultContent
                    result={result}
                    copiedLink={copiedLink}
                    copiedCode={copiedCode}
                    onCopyLink={handleCopyLink}
                    onCopyCode={handleCopyCode}
                    onNativeShare={handleNativeShare}
                    onOpenLink={handleOpenLink}
                    onReset={resetState}
                />
            </ScreenBackground>
        );
    }

    const selectedCredentialClaims = selectedCredential ? getCredentialClaims(selectedCredential) : {};
    const claimKeys = Object.keys(selectedCredentialClaims);

    return (
        <ScreenBackground>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <FadeInSection>
                    <Text style={styles.title}>Share Credential</Text>
                    <Text style={styles.subtitle}>Choose what to disclose, then generate a QR code and share link.</Text>
                </FadeInSection>

                {verificationRequestId && (
                    <FadeInSection delay={20}>
                        <View style={styles.requestCard}>
                            <Text style={styles.requestTitle}>Verifier Request</Text>
                            {isLoadingRequest ? (
                                <Text style={styles.requestMeta}>Loading verification request…</Text>
                            ) : requestError ? (
                                <Text style={styles.errorText}>{requestError}</Text>
                            ) : verificationRequestDetails ? (
                                <>
                                    <Text style={styles.requestOrg}>{verificationRequestDetails.verifier_org_name}</Text>
                                    {!!verificationRequestDetails.purpose && (
                                        <Text style={styles.requestPurpose}>Purpose: {verificationRequestDetails.purpose}</Text>
                                    )}
                                    {!!verificationRequestDetails.expires_at && (
                                        <Text style={styles.requestMeta}>Expires: {new Date(verificationRequestDetails.expires_at).toLocaleString()}</Text>
                                    )}
                                </>
                            ) : (
                                <Text style={styles.requestMeta}>No verifier details found.</Text>
                            )}
                        </View>
                    </FadeInSection>
                )}

                <FadeInSection delay={30} style={{ paddingHorizontal: 20 }}>
                    <ProgressIndicator 
                        steps={['Select', 'Disclose', 'Finalize']} 
                        currentStep={!selectedCredential ? 1 : result ? 3 : 2} 
                        style={{ marginBottom: 40 }}
                    />
                </FadeInSection>

                <FadeInSection delay={40}>
                    <Text style={styles.sectionTitle}>1. Select Credential</Text>
                    {isLoading ? (
                        <View style={styles.skeletonList}>
                            {[0, 1, 2].map((i) => <SkeletonLoader key={i} width="100%" height={72} borderRadius={appTheme.radius.xl} />)}
                        </View>
                    ) : credentials.length === 0 ? (
                        <EmptyState icon="id-card-outline" title="No credentials" subtitle="You have no credentials to share yet" />
                    ) : (
                        <View style={styles.credentialList}>
                            {credentials.map((cred) => (
                                <ShareCredentialItem
                                    key={cred.id}
                                    credential={cred}
                                    isSelected={selectedCredential?.id === cred.id}
                                    onSelect={handleSelectCredential}
                                />
                            ))}
                        </View>
                    )}
                </FadeInSection>

                {selectedCredential && (
                    <FadeInSection delay={60}>
                        <View style={styles.stepBadgeRow}>
                            <Text style={styles.sectionTitle}>2. Choose Fields to Disclose</Text>
                            <View style={styles.selectionHelpers}>
                                <TouchableOpacity onPress={() => setSelectedClaims(claimKeys)}>
                                    <Text style={styles.helperText}>All</Text>
                                </TouchableOpacity>
                                <Text style={styles.helperSep}>|</Text>
                                <TouchableOpacity onPress={() => setSelectedClaims([])}>
                                    <Text style={styles.helperText}>None</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <Text style={styles.claimCount}>{selectedClaims.length} of {claimKeys.length} fields selected</Text>
                        {claimKeys.length === 0 ? (
                            <EmptyState icon="list-outline" title="No fields" subtitle="This credential has no data fields" />
                        ) : (
                            <View style={styles.claimList}>
                                {claimKeys.map((key) => (
                                    <ShareClaimItem
                                        key={key}
                                        claimKey={key}
                                        value={selectedCredentialClaims[key]}
                                        isChecked={selectedClaims.includes(key)}
                                        isRequired={requiredClaims.includes(key)}
                                        disabled={requiredClaims.includes(key) && selectedClaims.includes(key)}
                                        onToggle={toggleClaim}
                                    />
                                ))}
                            </View>
                        )}
                        {claimsError && <Text style={styles.errorText}>{claimsError}</Text>}
                    </FadeInSection>
                )}

                {selectedCredential && (
                    <FadeInSection delay={80}>
                        {generateError && (
                            <View style={styles.errorBox}>
                                <Text style={styles.errorBoxText}>{generateError}</Text>
                            </View>
                        )}
                        <Button
                            title={isGenerating ? 'Generating…' : 'Generate QR Code & Link'}
                            onPress={handleGenerate}
                            disabled={isGenerating}
                            loading={isGenerating}
                            fullWidth
                            size="lg"
                        />
                    </FadeInSection>
                )}
            </ScrollView>
        </ScreenBackground>
    );
}
