import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useStore } from '../store';
import { C } from '../theme';

export default function Index() {
  const { hydrated, onboarded } = useStore();
  if (!hydrated) return <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={C.ink} /></View>;
  return <Redirect href={onboarded ? '/overview' : '/welcome'} />;
}
