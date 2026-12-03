import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { C } from '@/brand/theme';
import { useApp } from '@/lib/store';

export default function Entry() {
  const { ready, profile } = useApp();
  if (!ready) return <View style={{ flex: 1, backgroundColor: C.night }} />;
  return <Redirect href={profile ? '/(tabs)' : '/onboarding'} />;
}
