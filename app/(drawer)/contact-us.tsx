import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '@/constants/theme';
import { CONTENT_MAX_WIDTH, useAppLayout } from '@/constants/layout';

const PHONE_NUMBER = '+94 81 2 388 388';
const EMAIL_ADDRESS = 'agristaff@doa.gov.lk';

export default function ContactUsScreen() {
  const { horizontalPadding } = useAppLayout();

  const openPhone = () => {
    Linking.openURL(`tel:${PHONE_NUMBER}`);
  };

  const openEmail = () => {
    Linking.openURL(`mailto:${EMAIL_ADDRESS}`);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.header}>
        <Text style={styles.heading}>Contact Us</Text>
        <Text style={styles.description}>
          Please contact us for any inquiries or to report incorrect information in the directory.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Organization</Text>
        <Text style={styles.line}>Television & Farm Broadcasting Service</Text>
        <Text style={styles.line}>National Agriculture Information and Communication Center</Text>
        <Text style={styles.line}>Gannoruwa, Peradeniya</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Phone Number</Text>
        <View style={styles.row}>
          <View style={styles.rowTextContainer}>
            <Text style={styles.value}>{PHONE_NUMBER}</Text>
          </View>
          <View style={styles.rowActions}>
            <TouchableOpacity onPress={openPhone} style={styles.actionIcon}>
              <Ionicons name="call-outline" size={18} color={Colors.light.tint} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Working Hours</Text>
        <Text style={styles.line}>Monday to Friday, 9 AM - 4 PM</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Email Address</Text>
        <View style={styles.row}>
          <View style={styles.rowTextContainer}>
            <Text style={styles.value}>{EMAIL_ADDRESS}</Text>
          </View>
          <View style={styles.rowActions}>
            <TouchableOpacity onPress={openEmail} style={styles.actionIcon}>
              <Ionicons name="mail-outline" size={18} color={Colors.light.tint} />
            </TouchableOpacity>
          </View>
        </View>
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
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  rowTextContainer: {
    flex: 1,
    minWidth: 0,
  },
  value: {
    fontSize: 14,
    color: Colors.light.text,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
  },
  actionIcon: {
    paddingHorizontal: 4,
  },
});

