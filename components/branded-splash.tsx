import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppLayout } from '@/constants/layout';
import { Colors } from '@/constants/theme';

export function BrandedSplash({ onReady }: { onReady?: () => void }) {
  const insets = useSafeAreaInsets();
  const { isCompact, isWideLayout, isLandscape, height } = useAppLayout();
  const currentYear = new Date().getFullYear();
  const appVersion = Constants.expoConfig?.version ?? null;

  const shortLandscape = isLandscape && height < 520;
  const compactHeight = height < 700 || isLandscape;
  const logoSize = shortLandscape
    ? 84
    : isCompact
      ? 108
      : isWideLayout
        ? compactHeight
          ? 132
          : 168
        : compactHeight
          ? 120
          : 148;

  return (
    <View
      style={[
        styles.container,
        shortLandscape && styles.containerLandscape,
        {
          paddingTop: Math.max(insets.top, shortLandscape ? 10 : 16),
          paddingBottom: Math.max(insets.bottom, shortLandscape ? 10 : 16),
        },
      ]}
      accessibilityRole="summary"
      accessibilityLabel="Agri Staff splash screen">
      <View style={[styles.brandBlock, shortLandscape && styles.brandBlockLandscape]}>
        <Image
          source={require('@/assets/images/agristaff-logo-color.png')}
          style={{ width: logoSize, height: logoSize }}
          resizeMode="contain"
          onLoad={onReady}
          onError={onReady}
        />
        <Text
          style={[
            styles.appName,
            isCompact && styles.appNameCompact,
            shortLandscape && styles.appNameLandscape,
          ]}>
          Agri Staff
        </Text>
        <Text style={styles.tagline}>Contact Directory</Text>
        <View style={[styles.brandDivider, shortLandscape && styles.brandDividerLandscape]} />
        <Text style={styles.orgName}>Department of Agriculture</Text>
        <Text style={styles.orgCountry}>Sri Lanka</Text>
      </View>

      <View style={[styles.creditsBlock, shortLandscape && styles.creditsBlockLandscape]}>
        <Text style={styles.creditHeading}>Developed by</Text>
        <Text style={styles.creditText}>Television and Farm Broadcasting Service</Text>

        <Text style={[styles.creditHeading, styles.creditHeadingSpaced]}>Data provided by</Text>
        <Text style={styles.creditText}>Graphics Communication and Training Unit</Text>

        {appVersion ? <Text style={styles.versionText}>App version {appVersion}</Text> : null}
        <Text style={styles.copyrightText}>
          © 2016 - {currentYear} Department of Agriculture, Sri Lanka
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  containerLandscape: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 24,
    paddingHorizontal: 28,
  },
  brandBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 12,
  },
  brandBlockLandscape: {
    flex: 1,
    paddingBottom: 0,
  },
  appName: {
    marginTop: 18,
    fontSize: 32,
    fontWeight: '700',
    color: Colors.light.text,
    letterSpacing: 0.3,
  },
  appNameCompact: {
    fontSize: 28,
  },
  appNameLandscape: {
    marginTop: 10,
    fontSize: 26,
  },
  tagline: {
    marginTop: 6,
    fontSize: 16,
    color: Colors.light.icon,
    textAlign: 'center',
  },
  brandDivider: {
    marginTop: 16,
    width: 56,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.light.tint,
  },
  brandDividerLandscape: {
    marginTop: 10,
  },
  orgName: {
    marginTop: 16,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.light.text,
    textAlign: 'center',
  },
  orgCountry: {
    marginTop: 2,
    fontSize: 14,
    color: Colors.light.icon,
    textAlign: 'center',
  },
  creditsBlock: {
    alignItems: 'center',
    paddingBottom: 8,
  },
  creditsBlockLandscape: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 0,
    paddingHorizontal: 8,
  },
  creditHeading: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: Colors.light.icon,
    textAlign: 'center',
  },
  creditHeadingSpaced: {
    marginTop: 12,
  },
  creditText: {
    marginTop: 4,
    fontSize: 13,
    color: Colors.light.text,
    textAlign: 'center',
    lineHeight: 18,
  },
  versionText: {
    marginTop: 16,
    fontSize: 12,
    color: Colors.light.icon,
    textAlign: 'center',
  },
  copyrightText: {
    marginTop: 6,
    fontSize: 11,
    color: Colors.light.icon,
    textAlign: 'center',
    lineHeight: 16,
  },
});
