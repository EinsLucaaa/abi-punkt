import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Halbjahr } from '../screens/Halbjahr';
export default function R() { const p = useLocalSearchParams<{ term?: string }>(); return <Halbjahr term={Number(p.term ?? 0)} />; }
