import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appTheme, palette } from '../../constants/design';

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
    width: 280,
    height: 280,
    borderRadius: 999,
    backgroundColor: palette.auraBlue,
    top: -130,
    right: -110,
  },
  layerMid: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 999,
    backgroundColor: palette.auraTeal,
    top: 100,
    left: -120,
  },
  layerBottom: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: palette.auraSlate,
    bottom: 80,
    right: -130,
  },
});
