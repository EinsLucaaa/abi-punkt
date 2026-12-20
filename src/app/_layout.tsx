import React from 'react';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Urbanist_500Medium, Urbanist_600SemiBold, Urbanist_700Bold, Urbanist_800ExtraBold } from '@expo-google-fonts/urbanist';
import { View } from 'react-native';
import { Provider } from '../store';
import { C } from '../theme';

export default function RootLayout() {
  const [loaded] = useFonts({ Urbanist_500Medium, Urbanist_600SemiBold, Urbanist_700Bold, Urbanist_800ExtraBold });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return (
    <Provider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="fach" />
        <Stack.Screen name="halbjahr" />
        <Stack.Screen name="whatif" />
        <Stack.Screen name="goal" />
        <Stack.Screen name="coach" />
        <Stack.Screen name="verlauf" />
        <Stack.Screen name="optimize" />
        <Stack.Screen name="klausuren" />
      </Stack>
    </Provider>
  );
}
