import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import { PlayfairDisplay_400Regular_Italic, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { configureNotificationHandler } from '@/lib/notifications';
import { useOrientationPolicy } from '@/lib/useLayout';
import { useReminderSync } from '@/lib/useReminderSync';
import { useAppStore } from '@/store/useAppStore';
import { usePalette } from '@/theme';

SplashScreen.preventAutoHideAsync().catch((error: unknown) => {
  console.warn('[duo] splash screen control unavailable', error);
});
configureNotificationHandler();

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={errorStyles.container}>
      <Text style={errorStyles.title}>Kutilmagan xatolik</Text>
      <Text style={errorStyles.message}>{error.message}</Text>
      <Pressable onPress={retry} style={errorStyles.button} accessibilityRole="button">
        <Text style={errorStyles.buttonText}>Qayta urinish</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    PlayfairDisplay_700Bold,
    PlayfairDisplay_400Regular_Italic,
    AmiriQuran_400Regular,
    Amiri_400Regular,
    Amiri_700Bold,
  });
  const hydrated = useAppStore((state) => state.hasHydrated);
  const palette = usePalette();
  const ready = (fontsLoaded || fontError !== null) && hydrated;
  useOrientationPolicy();
  useReminderSync(ready);

  useEffect(() => {
    if (fontError) console.warn('[duo] font loading failed, falling back to system fonts', fontError);
  }, [fontError]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(palette.background).catch((error: unknown) => {
      console.warn('[duo] could not set system background', error);
    });
  }, [palette.background]);

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch((error: unknown) => console.warn('[duo] splash hide failed', error));
    }
  }, [ready]);

  const navigationTheme = useMemo(() => {
    const base = palette.mode === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: palette.background,
        card: palette.tabBar,
        text: palette.text,
        border: palette.border,
        primary: palette.gold,
      },
    };
  }, [palette]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <ThemeProvider value={navigationTheme}>
          <StatusBar style={palette.mode === 'dark' ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              contentStyle: { backgroundColor: palette.background },
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="istighfar/[id]" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="journey/[id]" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="names/index" options={{ animation: 'fade' }} />
            <Stack.Screen name="quiz/play" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="onboarding" options={{ animation: 'fade', gestureEnabled: false }} />
          </Stack>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });

const errorStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A1411', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  title: { color: '#F4EFE1', fontSize: 20, fontWeight: '700' },
  message: { color: '#AEBBB3', fontSize: 14, textAlign: 'center' },
  button: { marginTop: 8, backgroundColor: '#D9B45A', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 999 },
  buttonText: { color: '#1C1608', fontWeight: '700' },
});
