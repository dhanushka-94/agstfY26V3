import { Ionicons } from '@expo/vector-icons';
import { DrawerContentScrollView, DrawerItem, DrawerToggleButton } from '@react-navigation/drawer';
import { Drawer } from 'expo-router/drawer';
import React, { useEffect, useState } from 'react';
import { Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { fetchLatestVersionLabel } from '@/constants/api';
import { useAppLayout } from '@/constants/layout';
import { Colors } from '@/constants/theme';

function CustomDrawerContent(props: any) {
  const [versionLabel, setVersionLabel] = useState<string | null>(null);
  const currentYear = new Date().getFullYear();
  const currentRouteName =
    props.state?.routes?.[props.state.index]?.name ?? 'contacts/index';

  useEffect(() => {
    (async () => {
      const v = await fetchLatestVersionLabel();
      setVersionLabel(v);
    })();
  }, []);

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={styles.drawerContent}
      alwaysBounceVertical={false}>
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => props.navigation.closeDrawer()}>
        <Ionicons name="close-outline" size={22} color={Colors.light.icon} />
      </TouchableOpacity>
      <View style={styles.mainContent}>
        <View style={styles.brandingContainer}>
          <Image
            source={require('@/assets/images/agristaff-logo-color.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.appName}>Agri Staff</Text>
          <Text style={styles.appSubtitle}>Contact Directory</Text>
          <Text style={styles.appOrg}>Department of Agriculture</Text>
          <Text style={styles.appCountry}>Sri Lanka</Text>
        </View>

        <View style={styles.sectionDivider} />

        <View style={styles.menuContainer}>
          <DrawerItem
            label="Home"
            labelStyle={[
              styles.linkItemLabel,
              currentRouteName === 'contacts/index' && styles.menuItemLabelActive,
            ]}
            style={[
              styles.menuItem,
              currentRouteName === 'contacts/index' && styles.menuItemActive,
            ]}
            icon={({ color, size }) => (
              <Ionicons name="home-outline" color={color} size={size} />
            )}
            onPress={() => props.navigation.navigate('contacts/index')}
          />
          <View style={styles.menuDivider} />
          <DrawerItem
            label="About Us"
            labelStyle={[
              styles.linkItemLabel,
              currentRouteName === 'about' && styles.menuItemLabelActive,
            ]}
            style={[styles.menuItem, currentRouteName === 'about' && styles.menuItemActive]}
            icon={({ color, size }) => (
              <Ionicons name="information-circle-outline" color={color} size={size} />
            )}
            onPress={() => props.navigation.navigate('about')}
          />
          <View style={styles.menuDivider} />
          <DrawerItem
            label="Contact Us"
            labelStyle={[
              styles.linkItemLabel,
              currentRouteName === 'contact-us' && styles.menuItemLabelActive,
            ]}
            style={[
              styles.menuItem,
              currentRouteName === 'contact-us' && styles.menuItemActive,
            ]}
            icon={({ color, size }) => (
              <Ionicons name="call-outline" color={color} size={size} />
            )}
            onPress={() => props.navigation.navigate('contact-us')}
          />
          <View style={styles.menuDivider} />
          <DrawerItem
            label="Settings"
            labelStyle={[
              styles.linkItemLabel,
              currentRouteName === 'settings' && styles.menuItemLabelActive,
            ]}
            style={[
              styles.menuItem,
              currentRouteName === 'settings' && styles.menuItemActive,
            ]}
            icon={({ color, size }) => (
              <Ionicons name="settings-outline" color={color} size={size} />
            )}
            onPress={() => props.navigation.navigate('settings')}
          />
          <View style={styles.menuDivider} />
          <DrawerItem
            label="Update Contacts"
            labelStyle={[
              styles.linkItemLabel,
              currentRouteName === 'update-contacts' && styles.menuItemLabelActive,
            ]}
            style={[
              styles.menuItem,
              currentRouteName === 'update-contacts' && styles.menuItemActive,
            ]}
            icon={({ color, size }) => (
              <Ionicons name="cloud-download-outline" color={color} size={size} />
            )}
            onPress={() => props.navigation.navigate('update-contacts')}
          />
          <View style={styles.menuDivider} />
          <DrawerItem
            label="Privacy Policy"
            labelStyle={styles.linkItemLabel}
            style={styles.menuItem}
            icon={({ color, size }) => (
              <Ionicons name="document-text-outline" color={color} size={size} />
            )}
            onPress={() =>
              Linking.openURL('https://agristaff.doa.gov.lk/mobile-privacy-policy')
            }
          />
          <View style={styles.menuDivider} />
          <DrawerItem
            label="Visit Agri Staff Website"
            labelStyle={styles.linkItemLabel}
            style={styles.menuItem}
            icon={({ color, size }) => (
              <Ionicons name="globe-outline" color={color} size={size} />
            )}
            onPress={() => Linking.openURL('https://agristaff.doa.gov.lk/')}
          />
        </View>

        <View style={styles.sectionDivider} />

        <View style={styles.footerContainer}>
          {versionLabel ? (
            <Text style={styles.footerVersion}>Version: {versionLabel}</Text>
          ) : null}
          <View style={styles.footerSpacer} />
          <Text style={styles.footerHeading}>Developed by</Text>
          <Text style={styles.footerText}>Television and Farm Broadcasting Service</Text>

          <View style={styles.footerSpacer} />

          <Text style={styles.footerHeading}>Data provided by</Text>
          <Text style={styles.footerText}>Graphics Communication and Training Unit</Text>

          <View style={styles.footerSpacer} />

          <Text style={styles.footerText}>
            © 2016 - {currentYear} Department of Agriculture, Sri Lanka
          </Text>
          <Text style={styles.footerText}>All rights reserved.</Text>
        </View>
      </View>
    </DrawerContentScrollView>
  );
}

export default function DrawerLayout() {
  const { width, isCompact } = useAppLayout();

  return (
    <Drawer
      initialRouteName="contacts/index"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={({ navigation, route }) => {
        const isContactsPage = route.name === 'contacts/index';
        return {
          headerStyle: { backgroundColor: Colors.light.background },
          headerTintColor: Colors.light.text,
          headerTitleAlign: 'left',
          headerShadowVisible: false,
          headerTitle: () => (
            <View
              style={[
                styles.headerTitleContainer,
                { maxWidth: Math.max(width - (isContactsPage ? 96 : 128), 120) },
              ]}>
              <Image
                source={require('@/assets/images/agristaff-logo-color.png')}
                style={styles.headerLogo}
                resizeMode="contain"
              />
              <View style={styles.headerTextContainer}>
                <Text style={styles.headerTitleText} numberOfLines={1}>
                  Agri Staff
                </Text>
                <Text style={styles.headerSubtitleText} numberOfLines={1}>
                  {isCompact
                    ? 'Contact Directory'
                    : 'Contact Directory of Department of Agriculture'}
                </Text>
              </View>
            </View>
          ),
          headerLeft: () => (
            <View style={styles.headerMenuWrapper}>
              {isContactsPage ? null : (
                <TouchableOpacity
                  onPress={() => {
                    if (navigation.canGoBack()) {
                      navigation.goBack();
                      return;
                    }
                    navigation.navigate('contacts/index');
                  }}
                  style={styles.headerBackButton}
                  accessibilityRole="button"
                  accessibilityLabel="Go back">
                  <Ionicons name="arrow-back-outline" size={20} color={Colors.light.tint} />
                </TouchableOpacity>
              )}
              <View style={styles.headerMenuButton}>
                <DrawerToggleButton tintColor={Colors.light.tint} />
              </View>
            </View>
          ),
          drawerActiveTintColor: Colors.light.tint,
          drawerInactiveTintColor: Colors.light.icon,
          drawerType: width >= 600 ? 'front' : 'slide',
          drawerStyle: { width: Math.min(320, Math.max(260, width * 0.78)) },
          drawerItemStyle: {
            marginVertical: 0,
            paddingVertical: 0,
          },
        };
      }}>
      <Drawer.Screen
        name="contacts/index"
        options={{
          title: 'Home',
          drawerLabel: 'Home',
        }}
      />
      <Drawer.Screen
        name="about"
        options={{
          title: 'About Us',
          drawerLabel: 'About Us',
        }}
      />
      <Drawer.Screen
        name="contact-us"
        options={{
          title: 'Contact Us',
          drawerLabel: 'Contact Us',
        }}
      />
      <Drawer.Screen
        name="settings"
        options={{
          title: 'Settings',
          drawerLabel: 'Settings',
        }}
      />
      <Drawer.Screen
        name="update-contacts"
        options={{
          title: 'Update Contacts',
          drawerLabel: 'Update Contacts',
        }}
      />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  drawerContent: {
    paddingTop: 24,
    paddingBottom: 12,
    flexGrow: 1,
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 16,
    padding: 8,
    zIndex: 10,
  },
  mainContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  brandingContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    alignItems: 'flex-start',
  },
  logo: {
    width: 64,
    height: 64,
    marginBottom: 8,
  },
  appName: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
  },
  appSubtitle: {
    fontSize: 14,
    color: Colors.light.icon,
    marginTop: 2,
  },
  appOrg: {
    fontSize: 13,
    color: Colors.light.text,
    marginTop: 6,
  },
  appCountry: {
    fontSize: 13,
    color: Colors.light.text,
  },
  sectionDivider: {
    height: 1,
    marginHorizontal: 16,
    marginVertical: 4,
    backgroundColor: Colors.light.divider,
  },
  linkItemLabel: {
    fontSize: 14,
  },
  headerMenuWrapper: {
    paddingLeft: 8,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
  },
  headerBackButton: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: 'rgba(46,125,50,0.08)',
  },
  headerMenuButton: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 12,
    backgroundColor: 'rgba(46,125,50,0.08)',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
    flexShrink: 1,
  },
  headerTextContainer: {
    flexShrink: 1,
    minWidth: 0,
  },
  headerLogo: {
    width: 24,
    height: 24,
  },
  headerTitleText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
  },
  headerSubtitleText: {
    fontSize: 11,
    color: Colors.light.icon,
  },
  menuContainer: {
    marginTop: 4,
    marginBottom: 4,
  },
  menuItem: {
    marginVertical: 0,
    paddingVertical: 2,
    borderRadius: 8,
  },
  menuItemActive: {
    backgroundColor: '#E8F5E9',
  },
  menuItemLabelActive: {
    fontWeight: '600',
    color: Colors.light.tint,
  },
  menuDivider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 16,
    backgroundColor: Colors.light.divider,
    opacity: 0.6,
  },
  footerContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  footerHeading: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.light.text,
  },
  footerText: {
    fontSize: 12,
    color: Colors.light.icon,
    marginTop: 2,
  },
  footerVersion: {
    fontSize: 12,
    color: Colors.light.icon,
    marginTop: 0,
  },
  footerSpacer: {
    height: 8,
  },
});

