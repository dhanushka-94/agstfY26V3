import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '@/constants/theme';
import { Contact } from '@/constants/api';

const PREF_DEFAULT_ACTION_KEY = 'agriStaffDefaultPhoneAction';
const PREF_ASK_BEFORE_CALL_KEY = 'agriStaffAskBeforeCall';

export function normalizeSriLankaPhone(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const cleaned = trimmed.replace(/[\s-]/g, '');

  if (cleaned.startsWith('+94')) {
    return cleaned;
  }

  if (cleaned.startsWith('+')) {
    return cleaned;
  }

  if (/^\d+$/.test(cleaned)) {
    if (cleaned.startsWith('94')) {
      return `+94${cleaned.slice(2)}`;
    }
    if (cleaned.startsWith('0')) {
      return `+94${cleaned.slice(1)}`;
    }
    if (cleaned.length === 9) {
      return `+94${cleaned}`;
    }
    return `+94${cleaned}`;
  }

  return cleaned;
}

function showMessage(title: string, message: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

function confirmCall(normalized: string, onConfirm: () => void) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if (window.confirm(`Do you want to call ${normalized}?`)) {
      onConfirm();
    }
    return;
  }

  Alert.alert(
    'Confirm call',
    `Do you want to call ${normalized}?`,
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Call', style: 'default', onPress: onConfirm },
    ],
    { cancelable: true },
  );
}

async function shareContactMessage(message: string) {
  try {
    if (Platform.OS === 'web') {
      const webNavigator = typeof navigator !== 'undefined' ? navigator : null;
      if (webNavigator && typeof webNavigator.share === 'function') {
        await webNavigator.share({ text: message });
        return;
      }
      await Clipboard.setStringAsync(message);
      showMessage('Copied', 'Contact details copied to the clipboard.');
      return;
    }

    await Share.share({ message });
  } catch {
    try {
      await Clipboard.setStringAsync(message);
      showMessage('Copied', 'Contact details copied to the clipboard.');
    } catch {
      showMessage('Share unavailable', 'Could not share or copy this contact.');
    }
  }
}

interface ContactDetailViewProps {
  contact: Contact;
}

export function ContactDetailView({ contact }: ContactDetailViewProps) {
  const [defaultPhoneAction, setDefaultPhoneAction] = useState<'call' | 'sms' | 'whatsapp'>('call');
  const [askBeforeCall, setAskBeforeCall] = useState<boolean>(true);
  const [paneWidth, setPaneWidth] = useState(0);
  const isCompactPane = paneWidth > 0 && paneWidth < 380;

  useEffect(() => {
    (async () => {
      try {
        const storedAction = await AsyncStorage.getItem(PREF_DEFAULT_ACTION_KEY);
        if (storedAction === 'call' || storedAction === 'sms' || storedAction === 'whatsapp') {
          setDefaultPhoneAction(storedAction);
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
    })();
  }, [contact.id]);

  const openPhone = (phone?: string | null) => {
    const normalized = normalizeSriLankaPhone(phone);
    if (!normalized) return;
    Linking.openURL(`tel:${normalized}`);
  };

  const openSms = (phone?: string | null) => {
    const normalized = normalizeSriLankaPhone(phone);
    if (!normalized) return;
    Linking.openURL(`sms:${normalized}`);
  };

  const copyToClipboard = async (value?: string | null) => {
    if (!value) return;
    await Clipboard.setStringAsync(value);
  };

  const openEmail = (email?: string | null) => {
    if (!email) return;
    Linking.openURL(`mailto:${email}`);
  };

  const isBuilding = (contact.contactType?.name ?? '').toLowerCase().trim() === 'building';
  const accentColor = isBuilding ? '#424242' : Colors.light.tint;
  const primaryTextColor = isBuilding ? '#424242' : Colors.light.text;

  const titlePrefix = contact.title?.name ? `${contact.title.name} ` : '';
  const mobilePrimary = normalizeSriLankaPhone(contact.mobile?.mobileNo1);
  const mobileSecondary = normalizeSriLankaPhone(contact.mobile?.mobileNo2);
  const mobileWhatsApp = normalizeSriLankaPhone(contact.mobile?.whatsAppNo);
  const office1 = normalizeSriLankaPhone(contact.office?.officeNo1);
  const office2 = normalizeSriLankaPhone(contact.office?.officeNo2);
  const fax1 = normalizeSriLankaPhone(contact.fax?.faxNo1);
  const fax2 = normalizeSriLankaPhone(contact.fax?.faxNo2);

  const designationText = contact.designation?.name ?? '';
  const departmentText = contact.department?.name ?? '';
  const instituteText = contact.institute?.name ?? '';
  const regionUnitText = [contact.regional_station?.name, contact.unit?.name]
    .filter(Boolean)
    .join(' • ');

  const hasMobileSection = mobilePrimary || mobileSecondary || mobileWhatsApp;
  const hasOfficeSection = office1 || office2;
  const hasFaxSection = fax1 || fax2;
  const hasEmailSection = contact.email?.personalEmail || contact.email?.officialEmail;
  const hasAddressSection = !!contact.address;
  const hasTypeStatusSection = contact.contactType?.name || contact.contactStatus?.name;

  const handleDefaultPhonePress = (phone?: string | null) => {
    const normalized = normalizeSriLankaPhone(phone);
    if (!normalized) return;

    if (defaultPhoneAction === 'call') {
      const doCall = () => Linking.openURL(`tel:${normalized}`);
      if (askBeforeCall) {
        confirmCall(normalized, doCall);
      } else {
        doCall();
      }
    } else if (defaultPhoneAction === 'sms') {
      Linking.openURL(`sms:${normalized}`);
    } else if (defaultPhoneAction === 'whatsapp') {
      const digits = normalized.replace(/^\+/, '');
      Linking.openURL(`https://wa.me/${digits}`);
    }
  };

  const shareContact = useCallback(async () => {
    const lines: string[] = [];
    lines.push(`Name: ${titlePrefix}${contact.fullName}`);
    if (designationText) lines.push(`Designation: ${designationText}`);
    if (departmentText) lines.push(`Department: ${departmentText}`);
    if (instituteText) lines.push(`Institute: ${instituteText}`);
    if (regionUnitText) lines.push(`Location: ${regionUnitText}`);

    if (mobilePrimary) lines.push(`Mobile (Primary): ${mobilePrimary}`);
    if (mobileSecondary) lines.push(`Mobile (Secondary): ${mobileSecondary}`);
    if (mobileWhatsApp) lines.push(`WhatsApp: ${mobileWhatsApp}`);
    if (office1) lines.push(`Office 1: ${office1}`);
    if (office2) lines.push(`Office 2: ${office2}`);
    if (fax1) lines.push(`Fax 1: ${fax1}`);
    if (fax2) lines.push(`Fax 2: ${fax2}`);

    if (contact.email?.personalEmail) lines.push(`Email (Personal): ${contact.email.personalEmail}`);
    if (contact.email?.officialEmail) lines.push(`Email (Official): ${contact.email.officialEmail}`);
    if (contact.address) lines.push(`Address: ${contact.address}`);
    if (contact.description) lines.push(`Description: ${contact.description}`);
    if (contact.contactType?.name) lines.push(`Type: ${contact.contactType.name}`);
    if (contact.contactStatus?.name) lines.push(`Status: ${contact.contactStatus.name}`);

    const message = lines.join('\n');
    if (!message.trim()) return;
    await shareContactMessage(message);
  }, [
    contact,
    departmentText,
    designationText,
    fax1,
    fax2,
    instituteText,
    mobilePrimary,
    mobileSecondary,
    mobileWhatsApp,
    office1,
    office2,
    regionUnitText,
    titlePrefix,
  ]);

  const handleReportIssue = () => {
    const subject = encodeURIComponent(
      `Agri Staff directory - Issue with contact ID ${contact.id} (${titlePrefix}${contact.fullName})`,
    );
    const bodyLines: string[] = [];
    bodyLines.push('Please describe the issue with this contact below:');
    bodyLines.push('');
    bodyLines.push(`Contact ID: ${contact.id}`);
    bodyLines.push(`Name: ${titlePrefix}${contact.fullName}`);
    if (designationText) bodyLines.push(`Designation: ${designationText}`);
    if (instituteText) bodyLines.push(`Institute: ${instituteText}`);
    bodyLines.push('');
    bodyLines.push('Issue description:');
    bodyLines.push('');
    const body = encodeURIComponent(bodyLines.join('\n'));

    Linking.openURL(`mailto:agristaff@doa.gov.lk?subject=${subject}&body=${body}`);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.contentContainer,
        isCompactPane && styles.contentContainerCompact,
      ]}
      onLayout={(event) => setPaneWidth(event.nativeEvent.layout.width)}>
      <View style={styles.header}>
        <Ionicons
          name={isBuilding ? 'business-outline' : 'person-circle-outline'}
          size={isCompactPane ? 56 : 72}
          color={accentColor}
        />
        <Text style={[styles.nameText, { color: primaryTextColor }]}>
          {titlePrefix}
          {contact.fullName}
        </Text>
        {designationText ? (
          <View style={styles.headerRow}>
            <Ionicons name="briefcase-outline" size={16} color={Colors.light.icon} />
            <Text style={styles.subtitleText}>{designationText}</Text>
          </View>
        ) : null}
        {departmentText ? (
          <View style={styles.headerRow}>
            <Ionicons name="layers-outline" size={16} color={Colors.light.icon} />
            <Text style={styles.subtitleText}>{departmentText}</Text>
          </View>
        ) : null}
        {instituteText ? (
          <View style={styles.headerRow}>
            <Ionicons name="business-outline" size={16} color={Colors.light.icon} />
            <Text style={styles.subtitleText}>{instituteText}</Text>
          </View>
        ) : null}
        {regionUnitText ? (
          <View style={styles.headerRow}>
            <Ionicons name="location-outline" size={16} color={Colors.light.icon} />
            <Text style={styles.subtitleText}>{regionUnitText}</Text>
          </View>
        ) : null}
      </View>

      {hasMobileSection && (
        <View style={styles.section}>
          <SectionHeader
            icon="call-outline"
            label="Mobile"
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="Primary"
            value={mobilePrimary}
            icon="call-outline"
            onPress={() => handleDefaultPhonePress(contact.mobile?.mobileNo1)}
            trailingIcons={[
              { name: 'chatbubble-ellipses-outline', onPress: () => openSms(contact.mobile?.mobileNo1) },
              { name: 'call-outline', onPress: () => openPhone(contact.mobile?.mobileNo1) },
              { name: 'copy-outline', onPress: () => copyToClipboard(mobilePrimary), color: '#B0BEC5' },
            ]}
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="Secondary"
            value={mobileSecondary}
            icon="call-outline"
            onPress={() => handleDefaultPhonePress(contact.mobile?.mobileNo2)}
            trailingIcons={[
              {
                name: 'chatbubble-ellipses-outline',
                onPress: () => openSms(contact.mobile?.mobileNo2),
              },
              { name: 'call-outline', onPress: () => openPhone(contact.mobile?.mobileNo2) },
              { name: 'copy-outline', onPress: () => copyToClipboard(mobileSecondary), color: '#B0BEC5' },
            ]}
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="WhatsApp"
            value={mobileWhatsApp}
            icon="logo-whatsapp"
            onPress={() => {
              const normalized = normalizeSriLankaPhone(contact.mobile?.whatsAppNo);
              if (!normalized) return;
              const digits = normalized.replace(/^\+/, '');
              Linking.openURL(`https://wa.me/${digits}`);
            }}
            trailingIcons={[
              { name: 'logo-whatsapp', onPress: undefined },
              { name: 'copy-outline', onPress: () => copyToClipboard(mobileWhatsApp), color: '#B0BEC5' },
            ]}
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
        </View>
      )}

      {hasOfficeSection && (
        <View style={styles.section}>
          <SectionHeader
            icon="business-outline"
            label="Office"
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="Office 1"
            value={office1}
            icon="call-outline"
            onPress={() => openPhone(contact.office?.officeNo1)}
            trailingIcons={[
              { name: 'call-outline', onPress: () => openPhone(contact.office?.officeNo1) },
              { name: 'copy-outline', onPress: () => copyToClipboard(office1), color: '#B0BEC5' },
            ]}
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="Office 2"
            value={office2}
            icon="call-outline"
            onPress={() => openPhone(contact.office?.officeNo2)}
            trailingIcons={[
              { name: 'call-outline', onPress: () => openPhone(contact.office?.officeNo2) },
              { name: 'copy-outline', onPress: () => copyToClipboard(office2), color: '#B0BEC5' },
            ]}
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
        </View>
      )}

      {hasFaxSection && (
        <View style={styles.section}>
          <SectionHeader
            icon="print-outline"
            label="Fax"
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="Fax 1"
            value={fax1}
            icon="print-outline"
            trailingIcons={[
              { name: 'print-outline', onPress: undefined },
              { name: 'copy-outline', onPress: () => copyToClipboard(fax1), color: '#B0BEC5' },
            ]}
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="Fax 2"
            value={fax2}
            icon="print-outline"
            trailingIcons={[
              { name: 'print-outline', onPress: undefined },
              { name: 'copy-outline', onPress: () => copyToClipboard(fax2), color: '#B0BEC5' },
            ]}
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
        </View>
      )}

      {hasEmailSection && (
        <View style={styles.section}>
          <SectionHeader
            icon="mail-outline"
            label="Email"
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="Personal"
            value={contact.email?.personalEmail}
            icon="mail-outline"
            onPress={() => openEmail(contact.email?.personalEmail)}
            trailingIcons={[
              { name: 'mail-outline', onPress: () => openEmail(contact.email?.personalEmail) },
              {
                name: 'copy-outline',
                onPress: () => copyToClipboard(contact.email?.personalEmail),
                color: '#B0BEC5',
              },
            ]}
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="Official"
            value={contact.email?.officialEmail}
            icon="mail-outline"
            onPress={() => openEmail(contact.email?.officialEmail)}
            trailingIcons={[
              { name: 'mail-outline', onPress: () => openEmail(contact.email?.officialEmail) },
              {
                name: 'copy-outline',
                onPress: () => copyToClipboard(contact.email?.officialEmail),
                color: '#B0BEC5',
              },
            ]}
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
        </View>
      )}

      {hasAddressSection && (
        <View style={styles.section}>
          <SectionHeader
            icon="location-outline"
            label="Address"
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="Address"
            value={contact.address}
            icon="location-outline"
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
            trailingIcons={[
              { name: 'copy-outline', onPress: () => copyToClipboard(contact.address), color: '#B0BEC5' },
            ]}
          />
        </View>
      )}

      {contact.description ? (
        <View style={styles.section}>
          <SectionHeader
            icon="information-circle-outline"
            label="Description"
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <Text style={[styles.bodyText, { color: primaryTextColor }]}>{contact.description}</Text>
        </View>
      ) : null}

      {hasTypeStatusSection && (
        <View style={styles.section}>
          <SectionHeader
            icon="person-outline"
            label="Type & Status"
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="Type"
            value={contact.contactType?.name}
            icon="person-outline"
            trailingIcons={[{ name: 'person-outline', onPress: undefined }]}
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
          <ContactRow
            label="Status"
            value={contact.contactStatus?.name}
            icon="checkmark-circle-outline"
            trailingIcons={[{ name: 'checkmark-circle-outline', onPress: undefined }]}
            accentColor={accentColor}
            primaryTextColor={primaryTextColor}
          />
        </View>
      )}
      <View style={styles.bottomShareContainer}>
        <TouchableOpacity style={styles.shareButton} onPress={shareContact}>
          <Ionicons name="share-social-outline" size={18} color={accentColor} />
          <Text style={[styles.shareText, { color: accentColor }]}>Share contact</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.reportButton} onPress={handleReportIssue}>
          <Ionicons name="alert-circle-outline" size={18} color="#d32f2f" />
          <Text style={styles.reportText}>Report issue for this contact</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

export function useContactShareAction(contact: Contact | null) {
  const titlePrefix = contact?.title?.name ? `${contact.title.name} ` : '';
  const designationText = contact?.designation?.name ?? '';
  const departmentText = contact?.department?.name ?? '';
  const instituteText = contact?.institute?.name ?? '';
  const regionUnitText = [contact?.regional_station?.name, contact?.unit?.name]
    .filter(Boolean)
    .join(' • ');
  const mobilePrimary = normalizeSriLankaPhone(contact?.mobile?.mobileNo1);
  const mobileSecondary = normalizeSriLankaPhone(contact?.mobile?.mobileNo2);
  const mobileWhatsApp = normalizeSriLankaPhone(contact?.mobile?.whatsAppNo);
  const office1 = normalizeSriLankaPhone(contact?.office?.officeNo1);
  const office2 = normalizeSriLankaPhone(contact?.office?.officeNo2);
  const fax1 = normalizeSriLankaPhone(contact?.fax?.faxNo1);
  const fax2 = normalizeSriLankaPhone(contact?.fax?.faxNo2);
  const isBuilding = (contact?.contactType?.name ?? '').toLowerCase().trim() === 'building';
  const accentColor = isBuilding ? '#424242' : Colors.light.tint;
  const primaryTextColor = isBuilding ? '#424242' : Colors.light.text;

  const shareContact = useCallback(async () => {
    if (!contact) return;
    const lines: string[] = [];
    lines.push(`Name: ${titlePrefix}${contact.fullName}`);
    if (designationText) lines.push(`Designation: ${designationText}`);
    if (departmentText) lines.push(`Department: ${departmentText}`);
    if (instituteText) lines.push(`Institute: ${instituteText}`);
    if (regionUnitText) lines.push(`Location: ${regionUnitText}`);
    if (mobilePrimary) lines.push(`Mobile (Primary): ${mobilePrimary}`);
    if (mobileSecondary) lines.push(`Mobile (Secondary): ${mobileSecondary}`);
    if (mobileWhatsApp) lines.push(`WhatsApp: ${mobileWhatsApp}`);
    if (office1) lines.push(`Office 1: ${office1}`);
    if (office2) lines.push(`Office 2: ${office2}`);
    if (fax1) lines.push(`Fax 1: ${fax1}`);
    if (fax2) lines.push(`Fax 2: ${fax2}`);
    if (contact.email?.personalEmail) lines.push(`Email (Personal): ${contact.email.personalEmail}`);
    if (contact.email?.officialEmail) lines.push(`Email (Official): ${contact.email.officialEmail}`);
    if (contact.address) lines.push(`Address: ${contact.address}`);
    if (contact.description) lines.push(`Description: ${contact.description}`);
    if (contact.contactType?.name) lines.push(`Type: ${contact.contactType.name}`);
    if (contact.contactStatus?.name) lines.push(`Status: ${contact.contactStatus.name}`);
    const message = lines.join('\n');
    if (!message.trim()) return;
    await shareContactMessage(message);
  }, [
    contact,
    departmentText,
    designationText,
    fax1,
    fax2,
    instituteText,
    mobilePrimary,
    mobileSecondary,
    mobileWhatsApp,
    office1,
    office2,
    regionUnitText,
    titlePrefix,
  ]);

  return { shareContact, accentColor, primaryTextColor };
}

interface ContactRowProps {
  label: string;
  value?: string | null;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
}

function ContactRow({
  label,
  value,
  icon,
  onPress,
  accentColor,
  primaryTextColor,
  trailingIcons,
}: ContactRowProps & {
  accentColor: string;
  primaryTextColor: string;
  trailingIcons?: { name: keyof typeof Ionicons.glyphMap; onPress?: () => void; color?: string }[];
}) {
  if (!value) return null;

  const content = (
    <View style={styles.rowInner}>
      <View style={styles.rowIconContainer}>
        <Ionicons name={icon} size={18} color={accentColor} />
      </View>
      <View style={styles.rowTextContainer}>
        <Text style={[styles.rowLabel, { color: accentColor }]}>{label}</Text>
        <Text style={[styles.rowValue, { color: primaryTextColor }]} selectable>
          {value}
        </Text>
      </View>
      <View style={styles.rowActionContainer}>
        {trailingIcons?.map((ti, index) => (
          <TouchableOpacity
            key={`${ti.name}-${index}`}
            onPress={ti.onPress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.rowActionIcon}>
            <Ionicons name={ti.name} size={20} color={ti.color ?? accentColor} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity style={styles.rowContainer} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={styles.rowContainer}>{content}</View>;
}

interface SectionHeaderProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  accentColor: string;
  primaryTextColor: string;
}

function SectionHeader({ icon, label, accentColor, primaryTextColor }: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <Ionicons name={icon} size={18} color={accentColor} />
      <Text style={[styles.sectionHeaderText, { color: primaryTextColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    backgroundColor: Colors.light.background,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 24,
    width: '100%',
  },
  contentContainerCompact: {
    paddingHorizontal: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
    width: '100%',
  },
  nameText: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  subtitleText: {
    marginTop: 2,
    fontSize: 13,
    color: Colors.light.icon,
    textAlign: 'center',
    flexShrink: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 6,
    marginTop: 2,
    paddingHorizontal: 8,
    maxWidth: '100%',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.light.divider,
    backgroundColor: '#E8F5E9',
  },
  shareText: {
    fontSize: 13,
    fontWeight: '500',
  },
  reportButton: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.light.divider,
    backgroundColor: '#FFEBEE',
  },
  reportText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#d32f2f',
  },
  bottomShareContainer: {
    marginTop: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  section: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: Colors.light.divider,
    width: '100%',
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    columnGap: 8,
  },
  sectionHeaderText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
  },
  rowContainer: {
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.light.divider,
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
    width: '100%',
    minWidth: 0,
    flexWrap: 'wrap',
  },
  rowIconContainer: {
    width: 28,
    alignItems: 'center',
    flexShrink: 0,
  },
  rowTextContainer: {
    flex: 1,
    minWidth: 96,
    flexShrink: 1,
  },
  rowActionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
    flexShrink: 0,
    marginLeft: 'auto',
  },
  rowActionIcon: {
    paddingHorizontal: 2,
  },
  rowLabel: {
    fontSize: 12,
    color: Colors.light.icon,
  },
  rowValue: {
    fontSize: 14,
    color: Colors.light.text,
    flexShrink: 1,
  },
  bodyText: {
    fontSize: 14,
    color: Colors.light.text,
  },
});
