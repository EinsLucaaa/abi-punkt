import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { IconBtn, T } from './ui';

/** Kopfzeile für Stack-Screens: Zurück, Titel, optional Aktion rechts. */
export function Top({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 46 }}>
      <IconBtn icon="arrow-left" label="Zurück" onPress={() => router.back()} />
      <T w={800} size={28} style={{ flex: 1, letterSpacing: -0.9 }} numberOfLines={1}>{title}</T>
      {right}
    </View>
  );
}
