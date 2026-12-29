import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Constants from 'expo-constants';

import { Colors } from '@/constants/theme';
import { fetchLatestVersionLabel } from '@/constants/api';
import { CONTENT_MAX_WIDTH, useAppLayout } from '@/constants/layout';

export default function AboutScreen() {
  const [databaseVersion, setDatabaseVersion] = useState<string | null>(null);
  const { horizontalPadding } = useAppLayout();

  const appVersion =
    (Constants.expoConfig && Constants.expoConfig.version) ||
    // fallback for older Expo runtimes
    // @ts-ignore
    (Constants.manifest && Constants.manifest.version) ||
    null;

  useEffect(() => {
    (async () => {
      const v = await fetchLatestVersionLabel();
      setDatabaseVersion(v);
    })();
  }, []);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.header}>
        <Text style={styles.heading}>About Agri Staff</Text>
        <Text style={styles.description}>
          The Agri Staff Contact Directory is the official contact management system for the
          Department of Agriculture, Sri Lanka.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Our Mission</Text>
        <Text style={styles.line}>
          To provide a comprehensive and up-to-date contact directory for all staff members,
          departments, institutes, and regional stations under the Department of Agriculture.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>About Department of Agriculture</Text>
        <Text style={styles.line}>
          The Department of Agriculture (DOA) functions under the Ministry of Agriculture and is one
          of the largest government departments with a highly disciplined workforce of over 5000.
          The DOA is one of the main institutions coming under the purview of the Ministry of
          Agriculture.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Versions</Text>
        <Text style={styles.value}>
          App version:{' '}
          <Text style={styles.valueStrong}>{appVersion ? appVersion : 'Not available'}</Text>
        </Text>
        <Text style={styles.value}>
          Contacts database version:{' '}
          <Text style={styles.valueStrong}>
            {databaseVersion ? databaseVersion : 'Not available'}
          </Text>
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>More Information</Text>
        <TouchableOpacity onPress={() => Linking.openURL('https://agristaff.doa.gov.lk/')}>
          <Text style={styles.link}>Visit Agri Staff Website</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() =>
            Linking.openURL('https://agristaff.doa.gov.lk/mobile-privacy-policy')
          }>
          <Text style={styles.link}>Privacy Policy</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    paddingVertical: 16,
    paddingBottom: 28,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: Colors.light.icon,
    textAlign: 'center',
  },
  card: {
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: Colors.light.divider,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  line: {
    fontSize: 13,
    color: Colors.light.text,
  },
  value: {
    fontSize: 13,
    color: Colors.light.text,
    marginTop: 4,
  },
  valueStrong: {
    fontWeight: '600',
    color: Colors.light.tint,
  },
  link: {
    fontSize: 13,
    color: Colors.light.tint,
    marginTop: 4,
  },
});


