import React, { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { Colors } from '@/constants/theme';
import { CONTACTS_CACHE_KEY, LEGACY_CONTACTS_CACHE_KEYS } from '@/constants/contacts-sync';
import { CONTENT_MAX_WIDTH, useAppLayout } from '@/constants/layout';

const PREF_DEFAULT_ACTION_KEY = 'agriStaffDefaultPhoneAction';
const PREF_ASK_BEFORE_CALL_KEY = 'agriStaffAskBeforeCall';
const CACHE_KEY = CONTACTS_CACHE_KEY;

type DefaultAction = 'call' | 'sms' | 'whatsapp';

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { horizontalPadding } = useAppLayout();

  const [defaultAction, setDefaultAction] = useState<DefaultAction>('call');
  const [askBeforeCall, setAskBeforeCall] = useState<boolean>(true);
  const [cacheSizeBytes, setCacheSizeBytes] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const storedAction = await AsyncStorage.getItem(PREF_DEFAULT_ACTION_KEY);
        if (storedAction === 'call' || storedAction === 'sms' || storedAction === 'whatsapp') {
          setDefaultAction(storedAction);
        }
      } catch {
        // ignore
      }

      try {
        const storedAsk = await AsyncStorage.getItem(PREF_ASK_BEFORE_CALL_KEY);
        if (storedAsk === 'true' || storedAsk === 'false') {
          setAskBeforeCall(storedAsk === 'true');
        }
      } catch {
        // ignore
      }

      await updateCacheSize();
    })();
  }, []);

  const updateCacheSize = async () => {
    try {
      const raw = await AsyncStorage.getItem(CACHE_KEY);
      setCacheSizeBytes(raw ? raw.length : 0);
    } catch {
      setCacheSizeBytes(null);
    }
  };

  const handleChangeDefaultAction = async (value: DefaultAction) => {
    setDefaultAction(value);
    try {
      await AsyncStorage.setItem(PREF_DEFAULT_ACTION_KEY, value);
    } catch {
      // ignore
    }
  };

  const handleToggleAskBeforeCall = async () => {
    const next = !askBeforeCall;
    setAskBeforeCall(next);
    try {
      await AsyncStorage.setItem(PREF_ASK_BEFORE_CALL_KEY, next ? 'true' : 'false');
    } catch {
      // ignore
    }
  };

  const handleClearCacheAndRedownload = async () => {
    try {
      await AsyncStorage.multiRemove([CACHE_KEY, ...LEGACY_CONTACTS_CACHE_KEYS]);
      await updateCacheSize();
      const clearedMessage =
        'Cached contacts have been removed. They will be downloaded again when you open the contacts list.';
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.alert(`Cache cleared\n\n${clearedMessage}`);
      } else {
        Alert.alert('Cache cleared', clearedMessage);
      }
    } catch {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.alert('Error\n\nCould not clear cached data. Please try again.');
      } else {
        Alert.alert('Error', 'Could not clear cached data. Please try again.');
      }
    }
  };

  const cacheSizeLabel = (() => {
    if (cacheSizeBytes == null) return 'Not available';
    if (cacheSizeBytes === 0) return '0 KB';
    const kb = cacheSizeBytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    return `${mb.toFixed(2)} MB`;
  })();

  const openFeedbackEmail = () => {
    const subject = encodeURIComponent('Agri Staff - Feedback / Issue');
    const body = encodeURIComponent('');
    Linking.openURL(`mailto:agristaff@doa.gov.lk?subject=${subject}&body=${body}`);
  };

  const openPrivacyPolicy = () => {
    Linking.openURL('https://agristaff.doa.gov.lk/mobile-privacy-policy');
  };

  const goToAbout = () => {
    navigation.navigate('about');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
      <Text style={styles.heading}>Settings</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact actions</Text>

        <Text style={styles.sectionSubtitle}>Default action when tapping a phone number</Text>

        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => handleChangeDefaultAction('call')}>
          <View style={styles.optionLeft}>
            <Ionicons
              name={defaultAction === 'call' ? 'radio-button-on-outline' : 'radio-button-off-outline'}
              size={18}
              color={Colors.light.tint}
            />
            <Text style={styles.optionLabel}>Call</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => handleChangeDefaultAction('sms')}>
          <View style={styles.optionLeft}>
            <Ionicons
              name={defaultAction === 'sms' ? 'radio-button-on-outline' : 'radio-button-off-outline'}
              size={18}
              color={Colors.light.tint}
            />
            <Text style={styles.optionLabel}>SMS</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => handleChangeDefaultAction('whatsapp')}>
          <View style={styles.optionLeft}>
            <Ionicons
              name={
                defaultAction === 'whatsapp'
                  ? 'radio-button-on-outline'
                  : 'radio-button-off-outline'
              }
              size={18}
              color={Colors.light.tint}
            />
            <Text style={styles.optionLabel}>WhatsApp</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.optionRow} onPress={handleToggleAskBeforeCall}>
          <View style={styles.optionLeft}>
            <Ionicons
              name={askBeforeCall ? 'checkbox-outline' : 'square-outline'}
              size={18}
              color={Colors.light.tint}
            />
            <View>
              <Text style={styles.optionLabel}>Ask before calling</Text>
              <Text style={styles.optionDescription}>
                Show a confirmation dialog before starting a phone call.
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data management</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Cached contacts data</Text>
          <Text style={styles.infoValue}>{cacheSizeLabel}</Text>
        </View>

        <TouchableOpacity
          style={styles.dangerButton}
          onPress={handleClearCacheAndRedownload}>
          <Ionicons name="trash-outline" size={16} color="#ffffff" />
          <Text style={styles.dangerButtonText}>Clear cached contacts</Text>
        </TouchableOpacity>

        <Text style={styles.sectionNote}>
          Clearing the cache will remove downloaded contacts. They will be fetched again the next
          time you open the contacts list.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support & feedback</Text>

        <TouchableOpacity style={styles.linkRow} onPress={openFeedbackEmail}>
          <Ionicons name="mail-outline" size={18} color={Colors.light.tint} />
          <Text style={styles.linkLabel}>Send feedback / report an issue</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkRow} onPress={goToAbout}>
          <Ionicons name="information-circle-outline" size={18} color={Colors.light.tint} />
          <Text style={styles.linkLabel}>About Agri Staff</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkRow} onPress={openPrivacyPolicy}>
          <Ionicons name="document-text-outline" size={18} color={Colors.light.tint} />
          <Text style={styles.linkLabel}>Privacy Policy</Text>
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
    paddingBottom: 24,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 12,
  },
  section: {
    marginTop: 12,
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
    marginBottom: 6,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: Colors.light.icon,
    marginBottom: 8,
  },
  optionRow: {
    paddingVertical: 6,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
  },
  optionLabel: {
    fontSize: 14,
    color: Colors.light.text,
  },
  optionDescription: {
    fontSize: 11,
    color: Colors.light.icon,
    marginTop: 2,
  },
  divider: {
    marginTop: 8,
    marginBottom: 6,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.light.divider,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 13,
    color: Colors.light.text,
  },
  infoValue: {
    fontSize: 13,
    color: Colors.light.icon,
  },
  sectionNote: {
    marginTop: 6,
    fontSize: 11,
    color: Colors.light.icon,
  },
  dangerButton: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#d32f2f',
  },
  dangerButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
    paddingVertical: 6,
  },
  linkLabel: {
    fontSize: 13,
    color: Colors.light.text,
  },
});


