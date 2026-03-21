import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appTheme } from '../../constants/design';

interface ScreenBackgroundProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function ScreenBackground({ children, style }: ScreenBackgroundProps) {
  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, style]}>
      <View pointerEvents="none" style={styles.layerTop} />
      <View pointerEvents="none" style={styles.layerMid} />
      <View pointerEvents="none" style={styles.layerBottom} />
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
  },
  layerTop: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(0, 109, 119, 0.04)',
    top: -120,
    right: -100,
  },
  layerMid: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(17, 138, 178, 0.03)',
    top: 200,
    left: -120,
  },
  layerBottom: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(255, 183, 3, 0.02)',
    bottom: 40,
    right: -140,
  },
});
