import { Onest_400Regular, Onest_500Medium, Onest_600SemiBold, Onest_800ExtraBold } from '@expo-google-fonts/onest';
import { Unbounded_500Medium, Unbounded_700Bold } from '@expo-google-fonts/unbounded';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeOut, FadeInDown } from 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { LogoMark } from '@/brand/Logo';
import { BRAND, C, F } from '@/brand/theme';
import { STRINGS } from '@/lib/i18n';
import { AppProvider, useApp } from '@/lib/store';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Onest_400Regular, Onest_500Medium, Onest_600SemiBold, Onest_800ExtraBold, Unbounded_500Medium, Unbounded_700Bold });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded]);

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: C.night }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: C.night }}>
      <AppProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.night }, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="food/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        </Stack>
        <IntroOverlay />
      </AppProvider>
    </GestureHandlerRootView>
  );
}

/** Branded launch moment: the orange-globe assembles itself, then the wordmark rises. */
function IntroOverlay() {
  const { lang } = useApp();
  const [show, setShow] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setShow(false), 2300);
    return () => clearTimeout(id);
  }, []);
  if (!show) return null;
  return (
    <Animated.View exiting={FadeOut.duration(450)} style={[StyleSheet.absoluteFill, styles.intro]}>
      <LogoMark size={148} animate />
      <Animated.Text entering={FadeInDown.delay(750).springify().damping(14)} style={styles.word}>
        {BRAND.name.toLowerCase()}
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(1000).springify().damping(14)} style={styles.tag}>
        {STRINGS[lang].tagline}
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  intro: { backgroundColor: C.night, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  word: { fontFamily: F.display, fontSize: 44, color: C.ink, marginTop: 22, letterSpacing: -1.5 },
  tag: { fontFamily: F.medium, fontSize: 15, color: C.mute, marginTop: 6 },
});
