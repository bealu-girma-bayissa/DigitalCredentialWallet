import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, Animated } from 'react-native';
import { appTheme, normalize } from '@/holderapp/src/constants/design';

interface ProgressIndicatorProps {
    steps: string[];
    currentStep: number; // 1-indexed
    style?: any;
    theme?: 'light' | 'dark';
}

/**
 * Elite Visual Progress Indicator.
 * node-based design with connecting lines and glassmorphic accents.
 */
export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ 
    steps, 
    currentStep, 
    style,
    theme = 'light'
}) => {
    const isDark = theme === 'dark';
    const textColor = isDark ? '#FFF' : appTheme.colors.text;
    const mutedColor = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(15,23,42,0.1)';

    return (
        <View style={[styles.container, style]}>
            {steps.map((label, index) => {
                const stepNum = index + 1;
                const isActive = stepNum === currentStep;
                const isCompleted = stepNum < currentStep;
                const isLast = index === steps.length - 1;

                return (
                    <View key={label} style={[styles.stepWrapper, !isLast && { flex: 1 }]}>
                        {/* THE NODE */}
                        <View style={styles.nodeContainer}>
                            <View style={[
                                styles.node,
                                isCompleted && { backgroundColor: appTheme.colors.success, borderColor: 'transparent' },
                                isActive && { backgroundColor: appTheme.colors.accent, borderColor: 'transparent', transform: [{ scale: 1.1 }] },
                                !isActive && !isCompleted && { backgroundColor: mutedColor, borderColor: 'transparent' }
                            ]}>
                                {isCompleted ? (
                                    <Ionicons name="checkmark-sharp" size={12} color="#FFF" />
                                ) : (
                                    <Text style={[
                                        styles.nodeText, 
                                        isActive && { color: '#FFF' },
                                        !isActive && { color: isDark ? 'rgba(255,255,255,0.4)' : appTheme.colors.textSubtle }
                                    ]}>
                                        {stepNum}
                                    </Text>
                                )}
                                
                                {isActive && <View style={styles.pulseRing} />}
                            </View>
                            
                            <Text 
                                style={[
                                    styles.label, 
                                    { color: textColor },
                                    isActive && { fontWeight: '700', color: isDark ? appTheme.colors.accent : appTheme.colors.primary },
                                    !isActive && !isCompleted && { opacity: 0.5 }
                                ]}
                                numberOfLines={1}
                            >
                                {label}
                            </Text>
                        </View>

                        {/* THE CONNECTOR */}
                        {!isLast && (
                            <View style={[styles.connector, { backgroundColor: mutedColor }]}>
                                {isCompleted && (
                                    <View style={[styles.connectorFill, { backgroundColor: appTheme.colors.success }]} />
                                )}
                                {isActive && (
                                    <View style={[styles.connectorFill, { backgroundColor: appTheme.colors.accent, width: '50%' }]} />
                                )}
                            </View>
                        )}
                    </View>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        paddingVertical: normalize(10),
        marginBottom: normalize(30),
    },
    stepWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    nodeContainer: {
        alignItems: 'center',
        position: 'relative',
        zIndex: 2,
    },
    node: {
        width: normalize(28),
        height: normalize(28),
        borderRadius: normalize(14),
        justifyContent: 'center',
        alignItems: 'center',
    },
    nodeText: {
        fontSize: normalize(12),
        fontWeight: '800',
    },
    pulseRing: {
        position: 'absolute',
        width: normalize(36),
        height: normalize(36),
        borderRadius: normalize(18),
        borderWidth: 1,
        borderColor: appTheme.colors.accent,
        opacity: 0.3,
    },
    label: {
        marginTop: 8,
        fontSize: normalize(10),
        fontWeight: '700',
        position: 'absolute',
        top: 30,
        width: normalize(90),
        textAlign: 'center',
        letterSpacing: 0.2,
    },
    connector: {
        flex: 1,
        height: 2.5,
        minWidth: 30,
        marginHorizontal: -2,
        zIndex: 1,
        overflow: 'hidden',
        borderRadius: 1.5,
    },
    connectorFill: {
        height: '100%',
        width: '100%',
    }
});
