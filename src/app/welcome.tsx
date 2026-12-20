import React from 'react';
import { router } from 'expo-router';
import { useStore } from '../store';
import { Welcome } from '../screens/Onboarding';

export default function WelcomeRoute() {
  const { stateId, cfg, dispatch } = useStore();
  const finish = () => { dispatch({ t: 'onboarded', v: true }); router.replace('/overview'); };
  return (
    <Welcome
      onStart={() => router.push('/onb-state')}
      onSkip={() => { if (!stateId) dispatch({ t: 'state', id: 'by' }); finish(); }}
      onDemo={() => { dispatch({ t: 'state', id: stateId ?? 'by' }); dispatch({ t: 'demo', lkCount: cfg?.lkCount ?? 2, examCount: cfg?.exams.length }); finish(); }}
    />
  );
}
