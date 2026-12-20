import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Fach } from '../screens/Fach';
export default function R() { const p = useLocalSearchParams<{ sid: string; term?: string }>(); return <Fach sid={String(p.sid)} term={Number(p.term ?? 0)} />; }
