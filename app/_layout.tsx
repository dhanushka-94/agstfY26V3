import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import 'react-native-reanimated';

import { BrandedSplash } from '@/components/branded-splash';

export const unstable_settings = {
  initialRouteName: 'index',
};

const BRANDED_SPLASH_MS = 2600;

SplashScreen.preventAutoHideAsync().catch(() => {
  // Native splash may already be hidden on web or Fast Refresh.
});

export default function RootLayout() {
  const [showBrandedSplash, setShowBrandedSplash] = useState(true);

  const hideNativeSplash = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {
      // Ignore hide errors on web.
    });
  }, []);

  useEffect(() => {
    const splashTimer = setTimeout(() => {
      setShowBrandedSplash(false);
    }, BRANDED_SPLASH_MS);
    const nativeFallback = setTimeout(() => {
      hideNativeSplash();
    }, 800);

    return () => {
      clearTimeout(splashTimer);
      clearTimeout(nativeFallback);
    };
  }, [hideNativeSplash]);

  return (
    <ThemeProvider value={DefaultTheme}>
      <View style={styles.root}>
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
        </Stack>
        {showBrandedSplash ? (
          <View style={styles.splashOverlay}>
            <BrandedSplash onReady={hideNativeSplash} />
          </View>
        ) : null}
      </View>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  splashOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
  },
});
