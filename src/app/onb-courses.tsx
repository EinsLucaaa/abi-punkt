import React from 'react';
import { router } from 'expo-router';
import { PickCourses } from '../screens/Onboarding';
export default function R() { return <PickCourses onBack={() => router.back()} onNext={() => router.push('/onb-goal')} />; }
