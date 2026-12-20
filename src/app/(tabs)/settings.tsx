import React from 'react';
import { router } from 'expo-router';
import { Settings } from '../../screens/Settings';
export default function R() { return <Settings onIntro={() => router.push('/welcome')} />; }
