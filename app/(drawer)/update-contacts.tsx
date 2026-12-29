import React, { useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

import { Colors } from '@/constants/theme';
import { fetchLatestVersionLabel } from '@/constants/api';
import {
  CONTACTS_CACHE_KEY,
  FORCE_RELOAD_KEY,
  requestManualContactsReload,
} from '@/constants/contacts-sync';
import { CONTENT_MAX_WIDTH, useAppLayout } from '@/constants/layout';

const CACHE_KEY = CONTACTS_CACHE_KEY;

export default function UpdateContactsScreen() {
  const router = useRouter();
  const { horizontalPadding } = useAppLayout();

  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);
  const [cachedVersion, setCachedVersion] = useState<string | null>(null);
  const [remoteVersion, setRemoteVersion] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('Checking version…');

  const refreshVersionInfo = async (showPopup?: boolean) => {
    let cachedV: string | null = null;
    try {
      const raw = await AsyncStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          updatedAt?: string;
          versionLabel?: string | null;
        };
        if (parsed.updatedAt) {
          const dateOnly = parsed.updatedAt.split('T')[0];
          setLastUpdatedAt(dateOnly);
        }
        if (parsed.versionLabel) {
          cachedV = parsed.versionLabel;
          setCachedVersion(parsed.versionLabel);
        }
      }
    } catch {
      // ignore cache errors
    }

    let remoteV: string | null = null;
    try {
      remoteV = await fetchLatestVersionLabel();
      setRemoteVersion(remoteV);
    } catch {
      remoteV = null;
    }

    let popupTitle = '';
    let popupMessage = '';

    if (!remoteV) {
      const msg = 'Could not check the latest version. Please check your internet connection.';
      setStatus(msg);
      popupTitle = 'Check failed';
      popupMessage = msg;
    } else if (!cachedV) {
      const msg = `Latest version on server is ${remoteV}. Contacts have not been downloaded yet.`;
      setStatus(msg);
      popupTitle = 'New data available';
      popupMessage = msg;
    } else if (remoteV === cachedV) {
      const msg = `Contacts are up to date (version ${remoteV}). No update is required.`;
      setStatus(msg);
      popupTitle = 'Up to date';
      popupMessage = msg;
    } else {
      const msg = `New data version available.\nCurrent: ${cachedV}\nServer: ${remoteV}\nYou can update contacts now.`;
      setStatus(
        `New data version available. Current: ${cachedV}, server: ${remoteV}. You can update now.`,
      );
      popupTitle = 'Update available';
      popupMessage = msg;
    }

    if (showPopup && popupTitle && popupMessage) {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.alert(`${popupTitle}\n\n${popupMessage}`);
      } else {
        Alert.alert(popupTitle, popupMessage);
      }
    }
  };

  useEffect(() => {
    refreshVersionInfo(false);
  }, []);

  const handleUpdate = async () => {
    // Keep the existing cache until the new download succeeds, so a failed
    // update does not wipe offline data. The force-reload flag makes the
    // contacts screen download again even if the version is unchanged.
    try {
      await AsyncStorage.setItem(FORCE_RELOAD_KEY, 'true');
    } catch {
      // ignore
    }

    requestManualContactsReload();
    router.navigate('/contacts');
  };

  const handleCheckNow = () => {
    refreshVersionInfo(true);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
      <Text style={styles.heading}>Update Contacts</Text>
      <Text style={styles.text}>
        Tap the button below to refresh all contacts from the server. This will fetch the latest
        contact data into the app.
      </Text>

      {lastUpdatedAt ? (
        <Text style={styles.info}>Last updated: {lastUpdatedAt}</Text>
      ) : (
        <Text style={styles.info}>Last updated: Not available</Text>
      )}

      {cachedVersion ? (
        <Text style={styles.info}>Current data version: {cachedVersion}</Text>
      ) : null}

      {remoteVersion && remoteVersion !== cachedVersion ? (
        <Text style={[styles.info, { color: Colors.light.tint }]}>
          New version available on server: {remoteVersion}
        </Text>
      ) : null}

      <Text style={styles.status}>{status}</Text>

      <View style={styles.buttonsRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleCheckNow}>
          <Text style={styles.secondaryButtonText}>Check for updates now</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.manualUpdateBlock}>
        <Text style={styles.manualUpdateTitle}>Manual contact update</Text>
        <Text style={styles.manualUpdateText}>
          Use this if you know new data is available and want to download it now. The app will show
          a full-screen progress view while updating.
        </Text>
        <TouchableOpacity style={styles.primaryButton} onPress={handleUpdate}>
          <Text style={styles.primaryButtonText}>Manual update contact database</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.note}>
        Note: An internet connection is required. After updating, the data will be available
        offline.
      </Text>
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
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 8,
  },
  text: {
    fontSize: 14,
    color: Colors.light.text,
    marginBottom: 16,
  },
  info: {
    fontSize: 12,
    color: Colors.light.icon,
    marginBottom: 4,
  },
  status: {
    fontSize: 12,
    color: Colors.light.text,
    marginBottom: 12,
  },
  note: {
    marginTop: 12,
    fontSize: 12,
    color: Colors.light.icon,
  },
  buttonsRow: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  secondaryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.light.divider,
    backgroundColor: '#ffffff',
  },
  secondaryButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.light.text,
  },
  manualUpdateBlock: {
    marginTop: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.light.divider,
  },
  manualUpdateTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  manualUpdateText: {
    fontSize: 12,
    color: Colors.light.icon,
    marginBottom: 10,
  },
  primaryButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: Colors.light.tint,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
});

