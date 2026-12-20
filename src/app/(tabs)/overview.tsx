import React from 'react';
import { router } from 'expo-router';
import { Overview } from '../../screens/Overview';
export default function R() { return <Overview go={(t) => router.navigate(`/${t}` as never)} />; }
