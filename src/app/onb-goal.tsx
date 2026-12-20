import React from 'react';
import { router } from 'expo-router';
import { useStore } from '../store';
import { PickGoal } from '../screens/Onboarding';
export default function R() {
  const { dispatch } = useStore();
  return <PickGoal onBack={() => router.back()} onDone={() => { dispatch({ t: 'onboarded', v: true }); router.replace('/overview'); }} />;
}
