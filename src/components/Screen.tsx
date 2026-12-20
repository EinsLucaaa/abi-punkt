import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme';

export function Screen({ children, bottomPad = 130 }: { children: React.ReactNode; bottomPad?: number }) {
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <LinearGradient pointerEvents="none" colors={['rgba(139,108,255,0.28)', 'rgba(139,108,255,0)']} style={st.glowA} />
      <LinearGradient pointerEvents="none" colors={['rgba(34,211,238,0.16)', 'rgba(34,211,238,0)']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={st.glowB} />
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: ins.top + 14, paddingHorizontal: 20, paddingBottom: bottomPad, maxWidth: 640, width: '100%', alignSelf: 'center' }}>
        {children}
      </ScrollView>
    </View>
  );
}
const st = StyleSheet.create({
  glowA: { position: 'absolute', top: 0, left: 0, right: 0, height: 380 },
  glowB: { position: 'absolute', top: 0, right: 0, width: 300, height: 300 },
});
