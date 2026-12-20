import React from 'react';
import { router } from 'expo-router';
import { PickState } from '../screens/Onboarding';
export default function R() { return <PickState onBack={() => router.back()} onNext={() => router.push('/onb-courses')} />; }
