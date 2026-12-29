import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { ContactDetailView, useContactShareAction } from '@/components/contact-detail-view';
import { Colors } from '@/constants/theme';
import { Contact } from '@/constants/api';
import { CONTACTS_CACHE_KEY } from '@/constants/contacts-sync';

export default function ContactDetailScreen() {
  const params = useLocalSearchParams<{ id?: string; contact?: string }>();
  const navigation = useNavigation<any>();
  const [cachedContact, setCachedContact] = useState<Contact | null>(null);
  const [cacheLookupDone, setCacheLookupDone] = useState(false);

  const parsedContact: Contact | null = useMemo(() => {
    if (!params.contact) return null;
    try {
      return JSON.parse(String(params.contact)) as Contact;
    } catch {
      return null;
    }
  }, [params.contact]);

  useEffect(() => {
    if (parsedContact || !params.id) {
      setCachedContact(null);
      setCacheLookupDone(true);
      return;
    }

    let cancelled = false;
    setCacheLookupDone(false);

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(CONTACTS_CACHE_KEY);
        if (!raw) {
          if (!cancelled) setCachedContact(null);
          return;
        }
        const parsed = JSON.parse(raw) as { contacts?: Contact[] };
        const match = parsed.contacts?.find((item) => String(item.id) === String(params.id)) ?? null;
        if (!cancelled) setCachedContact(match);
      } catch {
        if (!cancelled) setCachedContact(null);
      } finally {
        if (!cancelled) setCacheLookupDone(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [params.id, parsedContact]);

  const contact = parsedContact ?? cachedContact;
  const { shareContact, accentColor, primaryTextColor } = useContactShareAction(contact);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: 'Contact Details',
      headerTitleAlign: 'left',
      headerLeft: () => (
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerIconButton}>
          <Ionicons name="chevron-back" size={22} color={primaryTextColor} />
        </TouchableOpacity>
      ),
      headerRight: () =>
        contact ? (
          <TouchableOpacity onPress={shareContact} style={styles.headerShareButton}>
            <Ionicons name="share-social-outline" size={20} color={accentColor} />
          </TouchableOpacity>
        ) : null,
    });
  }, [navigation, shareContact, primaryTextColor, accentColor, contact]);

  if (!contact && !cacheLookupDone) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={Colors.light.tint} />
        <Text style={styles.loadingText}>Loading contact details…</Text>
      </View>
    );
  }

  if (!contact) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.errorText}>
          Contact details are not available. Please open this screen from the list.
        </Text>
      </View>
    );
  }

  return <ContactDetailView contact={contact} />;
}

const styles = StyleSheet.create({
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: Colors.light.background,
  },
  loadingText: {
    marginTop: 12,
    color: Colors.light.icon,
    textAlign: 'center',
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
  },
  headerIconButton: {
    paddingHorizontal: 8,
    marginLeft: 4,
  },
  headerShareButton: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginRight: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(46,125,50,0.08)',
  },
});
