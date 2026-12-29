import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

import { ContactDetailView } from '@/components/contact-detail-view';
import { Colors } from '@/constants/theme';
import { Contact, fetchContacts, fetchLatestVersionLabel } from '@/constants/api';
import { useAppLayout } from '@/constants/layout';
import {
  CONTACTS_CACHE_KEY,
  LEGACY_CONTACTS_CACHE_KEYS,
  FORCE_RELOAD_KEY,
  clearManualContactsReloadRequest,
  hasFetchedContactsThisSession,
  isManualContactsReloadRequested,
  markContactsFetchedThisSession,
} from '@/constants/contacts-sync';

const PAGE_SIZE = 100;
const CONTACTS_LIST_NATIVE_ID = 'agri-contacts-list';

function hideContactsListScrollbarOnWeb() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return;
  }

  const styleId = 'agri-contacts-list-scrollbar-style';
  if (document.getElementById(styleId)) {
    return;
  }

  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    #${CONTACTS_LIST_NATIVE_ID},
    #${CONTACTS_LIST_NATIVE_ID} * {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    #${CONTACTS_LIST_NATIVE_ID}::-webkit-scrollbar,
    #${CONTACTS_LIST_NATIVE_ID} *::-webkit-scrollbar {
      display: none;
      width: 0;
      height: 0;
    }
  `;
  document.head.appendChild(style);
}
const SEARCH_DEBOUNCE_MS = 400;
const CACHE_KEY = CONTACTS_CACHE_KEY;

export default function ContactsScreen() {
  const router = useRouter();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const { isWideLayout, isCompact, horizontalPadding } = useAppLayout();
  const wasWideLayoutRef = useRef(isWideLayout);

  useEffect(() => {
    hideContactsListScrollbarOnWeb();
  }, []);

  const [allContacts, setAllContacts] = useState<Contact[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState('');
  const [designationFilter, setDesignationFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [isLoadingAll, setIsLoadingAll] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [loadedCount, setLoadedCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [initialFetchDone, setInitialFetchDone] = useState(false);
  const [loadMode, setLoadMode] = useState<'idle' | 'initial' | 'update'>('idle');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSyncingRef = useRef(false);

  const applySearchFilter = useCallback(
    (source: Contact[], mainTerm: string, designationTerm: string, locationTerm: string) => {
      const main = mainTerm.trim().toLowerCase();
      const desig = designationTerm.trim().toLowerCase();
      const loc = locationTerm.trim().toLowerCase();

      return source.filter((c) => {
        const name = c.fullName?.toLowerCase() ?? '';
        const designation = c.designation?.name?.toLowerCase() ?? '';
        const institute = c.institute?.name?.toLowerCase() ?? '';
        const address = c.address?.toLowerCase() ?? '';
        const regionalStation = c.regional_station?.name?.toLowerCase() ?? '';
        const regionalSub = c.regional_sub_station?.toLowerCase() ?? '';
        const unit = c.unit?.name?.toLowerCase() ?? '';
        const statusName = c.contactStatus?.name?.toLowerCase().trim() ?? '';

        // Only show contacts whose status is On-Duty or Operational.
        const isAllowedStatus =
          statusName === 'on-duty' || statusName === 'operational';
        if (!isAllowedStatus) {
          return false;
        }

        const mainMatch =
          !main ||
          name.includes(main) ||
          designation.includes(main) ||
          institute.includes(main) ||
          address.includes(main);

        const desigMatch = !desig || designation.includes(desig);

        const locMatch =
          !loc ||
          institute.includes(loc) ||
          regionalStation.includes(loc) ||
          regionalSub.includes(loc) ||
          unit.includes(loc);

        return mainMatch && desigMatch && locMatch;
      });
    },
    [],
  );

  const loadFromCache = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(CACHE_KEY);
      if (!raw) {
        return { hasCache: false, versionLabel: null as string | null };
      }
      const parsed = JSON.parse(raw) as {
        contacts: Contact[];
        totalCount?: number;
        versionLabel?: string | null;
      };
      if (Array.isArray(parsed.contacts)) {
        const baseContacts = parsed.contacts;
        // Keep full list for filtering and also apply current filters/status rules.
        setAllContacts(baseContacts);
        const filtered = applySearchFilter(
          baseContacts,
          search,
          designationFilter,
          locationFilter,
        );
        setContacts(filtered);
        setLoadedCount(filtered.length);
        if (parsed.totalCount != null) {
          setTotalCount(parsed.totalCount);
        } else {
          setTotalCount(filtered.length);
        }
        return { hasCache: true, versionLabel: parsed.versionLabel ?? null };
      }
    } catch {
      // Ignore cache errors and continue.
    }
    return { hasCache: false, versionLabel: null as string | null };
  }, [applySearchFilter, search, designationFilter, locationFilter]);

  const loadAllContacts = useCallback(async () => {
    setIsLoadingAll(true);
    setIsRefreshing(false);
    setError(null);
    setAllContacts([]);
    setContacts([]);
    setLoadedCount(0);
    setTotalCount(null);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      let currentPage = 1;
      let accumulated: Contact[] = [];
      let totalFromMeta: number | null = null;
      let totalPagesFromMeta: number | null = null;

      // Load all pages sequentially, updating progress as we go.
      // The API returns meta.total and meta.total_pages.
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { contacts: pageContacts, meta } = await fetchContacts({
          page: currentPage,
          perPage: PAGE_SIZE,
          search,
          signal: controller.signal,
        });

        if (!pageContacts.length) {
          break;
        }

        accumulated = accumulated.concat(pageContacts);
        setAllContacts([...accumulated]);
        setContacts(applySearchFilter(accumulated, search, designationFilter, locationFilter));
        setLoadedCount(accumulated.length);

        if (meta) {
          if (meta.total != null) {
            totalFromMeta = meta.total;
            setTotalCount(meta.total);
          }
          if (meta.total_pages != null) {
            totalPagesFromMeta = meta.total_pages;
          }
        }

        if (meta?.total_pages && currentPage >= meta.total_pages) {
          break;
        }

        currentPage += 1;
      }

      if (totalFromMeta == null) {
        setTotalCount(accumulated.length);
      }

      if (!totalPagesFromMeta) {
        setTotalCount((prev) => prev ?? accumulated.length);
      }

      // Fetch latest version label and persist full contact list for offline use.
      let latestVersion: string | null = null;
      try {
        latestVersion = await fetchLatestVersionLabel();
      } catch {
        latestVersion = null;
      }

      try {
        // Drop the previous API cache first so the new snapshot can fit in storage.
        await AsyncStorage.multiRemove(LEGACY_CONTACTS_CACHE_KEYS);
        await AsyncStorage.setItem(
          CACHE_KEY,
          JSON.stringify({
            contacts: accumulated,
            totalCount: totalFromMeta ?? accumulated.length,
            updatedAt: new Date().toISOString(),
            versionLabel: latestVersion,
          }),
        );
      } catch {
        // Ignore cache write errors.
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        return;
      }
      setError((err as Error).message || 'Failed to load contacts');
      // On error, try to fall back to cached data.
      await loadFromCache();
    } finally {
      setIsLoadingAll(false);
      setIsRefreshing(false);
      setInitialFetchDone(true);
    }
  }, [search, designationFilter, locationFilter, loadFromCache, applySearchFilter]);

  const syncContacts = useCallback(async () => {
    if (isSyncingRef.current) {
      return;
    }
    isSyncingRef.current = true;

    try {
      const forceReloadFlag = await AsyncStorage.getItem(FORCE_RELOAD_KEY);
      const shouldForceReload =
        forceReloadFlag === 'true' || isManualContactsReloadRequested();

      if (shouldForceReload) {
        // Manual update: always download again, even if the cached version
        // already matches the server. Keep showing the update screen.
        setInitialFetchDone(false);
        setLoadMode('update');
        await loadAllContacts();
        clearManualContactsReloadRequest();
        try {
          await AsyncStorage.removeItem(FORCE_RELOAD_KEY);
        } catch {
          // ignore
        }
        markContactsFetchedThisSession();
        return;
      }

      if (hasFetchedContactsThisSession()) {
        // Drawer keeps this screen mounted; just restore cached contacts if needed.
        if (allContacts.length === 0) {
          await loadFromCache();
        }
        setInitialFetchDone(true);
        setLoadMode('idle');
        return;
      }

      const { hasCache, versionLabel } = await loadFromCache();
      let remoteVersion: string | null = null;
      try {
        remoteVersion = await fetchLatestVersionLabel();
      } catch {
        remoteVersion = null;
      }

      if (hasCache && (remoteVersion == null || remoteVersion === versionLabel)) {
        // Use cache: offline, or already on the latest version.
        setInitialFetchDone(true);
        setLoadMode('idle');
      } else {
        setLoadMode(hasCache ? 'update' : 'initial');
        await loadAllContacts();
      }

      markContactsFetchedThisSession();
    } finally {
      isSyncingRef.current = false;
    }
  }, [allContacts.length, loadAllContacts, loadFromCache]);

  useFocusEffect(
    useCallback(() => {
      syncContacts();
    }, [syncContacts]),
  );

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setIsRefreshing(false);
      setContacts(applySearchFilter(allContacts, search, designationFilter, locationFilter));
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [search, designationFilter, locationFilter, applySearchFilter, allContacts]);

  useEffect(() => {
    if (selectedContact && !contacts.some((contact) => contact.id === selectedContact.id)) {
      setSelectedContact(null);
    }
  }, [contacts, selectedContact]);

  useEffect(() => {
    // Folding a tablet/foldable should keep the open contact visible on the phone layout.
    if (wasWideLayoutRef.current && !isWideLayout && selectedContact && isFocused) {
      router.push({
        pathname: '/contacts/[id]',
        params: {
          id: String(selectedContact.id),
          contact: JSON.stringify(selectedContact),
        },
      });
    }
    wasWideLayoutRef.current = isWideLayout;
  }, [isFocused, isWideLayout, router, selectedContact]);

  const handlePressContact = (contact: Contact) => {
    if (isWideLayout) {
      setSelectedContact(contact);
    } else {
      router.push({
        pathname: '/contacts/[id]',
        params: {
          id: String(contact.id),
          contact: JSON.stringify(contact),
        },
      });
    }
  };

  const renderItem = ({ item }: { item: Contact }) => {
    const titlePrefix = item.title?.name ? `${item.title.name} ` : '';
    const typeNameRaw = item.contactType?.name ?? '';
    const typeName = typeNameRaw.toLowerCase();
    const isPerson = typeName === 'person';
    const isBuilding = typeName === 'building';

    const displayName =
      item.fullName && item.fullName.trim().length > 0 ? item.fullName : 'Unnamed contact';

    const designation = item.designation?.name ?? '';
    const instituteName = item.institute?.name ?? '';
    const address = item.address ?? '';

    const accentColor = isBuilding ? '#424242' : Colors.light.tint;
    const secondaryColor = isBuilding ? '#757575' : Colors.light.icon;

    const avatarIcon: keyof typeof Ionicons.glyphMap = isBuilding
      ? 'business-outline'
      : 'person-circle-outline';
    const avatarColor = isBuilding ? 'rgba(66,66,66,0.5)' : 'rgba(46,125,50,0.5)';

    let typeIcon: keyof typeof Ionicons.glyphMap | null = null;

    if (isPerson) {
      typeIcon = 'person-outline';
    } else if (isBuilding) {
      typeIcon = 'business-outline';
    } else if (typeName) {
      typeIcon = 'ellipse-outline';
    }

    const isSelected = isWideLayout && selectedContact?.id === item.id;

    return (
      <TouchableOpacity
        style={[
          styles.itemContainer,
          isCompact && styles.itemContainerCompact,
          isSelected && styles.itemContainerSelected,
        ]}
        onPress={() => handlePressContact(item)}>
        <View style={styles.avatarContainer}>
          <Ionicons name={avatarIcon} size={40} color={avatarColor} />
        </View>
        <View style={styles.itemContent}>
          <Text style={[styles.itemTitle, { color: accentColor }]} numberOfLines={1}>
            {titlePrefix}
            {displayName}
          </Text>
          {isPerson ? (
            <>
              {designation ? (
                <View style={styles.itemMetaRow}>
                  <Ionicons name="briefcase-outline" size={14} color={secondaryColor} />
                  <Text style={[styles.itemSubtitle, { color: secondaryColor }]} numberOfLines={1}>
                    {designation}
                  </Text>
                </View>
              ) : null}
              {instituteName ? (
                <View style={styles.itemMetaRow}>
                  <Ionicons name="business-outline" size={14} color={secondaryColor} />
                  <Text style={[styles.itemSubtitle, { color: secondaryColor }]} numberOfLines={1}>
                    {instituteName}
                  </Text>
                </View>
              ) : null}
            </>
          ) : (
            <>
              {address ? (
                <Text style={[styles.itemSubtitle, { color: secondaryColor }]} numberOfLines={2}>
                  {address}
                </Text>
              ) : null}
            </>
          )}
        </View>
        <View style={styles.typeIconContainer}>
          {typeIcon ? (
            <Ionicons
              name={typeIcon}
              size={18}
              color={isBuilding ? '#757575' : Colors.light.tint}
              style={{ opacity: 0.7 }}
            />
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  const keyExtractor = (item: Contact) => String(item.id);

  const totalForProgress = totalCount ?? (contacts.length || 1);
  const progressPercent =
    totalForProgress > 0 ? Math.min(100, Math.round((loadedCount / totalForProgress) * 100)) : 0;

  const showFullScreenLoading = !initialFetchDone || isLoadingAll;

  useEffect(() => {
    // Hide the navigation header while we are in the full-screen loading states
    navigation.setOptions({ headerShown: !showFullScreenLoading });
  }, [navigation, showFullScreenLoading]);

  if (showFullScreenLoading) {
    const title =
      loadMode === 'initial'
        ? 'Downloading contacts'
        : loadMode === 'update'
        ? 'Updating contacts'
        : 'Loading contacts';
    const subtitle =
      loadMode === 'initial'
        ? 'Please wait while all contacts are downloaded for offline use.'
        : loadMode === 'update'
        ? 'Please wait while contacts are updated to the latest version.'
        : 'Please wait while contacts are loading.';

    return (
      <View style={styles.container}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={Colors.light.tint} />
          <Text style={styles.loadingTitle}>{title}</Text>
          <Text style={styles.loadingText}>{`${progressPercent}%`}</Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${isNaN(progressPercent) ? 0 : progressPercent}%` },
              ]}
            />
          </View>
          <Text style={styles.loadingSubtitle}>{subtitle}</Text>
        </View>
      </View>
    );
  }

  const searchAndFilters = (
    <>
      <View style={[styles.searchContainer, { marginHorizontal: horizontalPadding }]}>
        <Ionicons name="search-outline" size={18} color={Colors.light.icon} style={styles.searchIcon} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search contacts"
          placeholderTextColor={Colors.light.icon}
          style={styles.searchInput}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={Colors.light.icon} />
          </TouchableOpacity>
        )}
      </View>

      <View style={[styles.filterContainer, { marginHorizontal: horizontalPadding }]}>
        <Ionicons name="briefcase-outline" size={18} color={Colors.light.icon} style={styles.filterIcon} />
        <TextInput
          value={designationFilter}
          onChangeText={setDesignationFilter}
          placeholder="Filter by designation"
          placeholderTextColor={Colors.light.icon}
          style={styles.filterInput}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {designationFilter.length > 0 && (
          <TouchableOpacity onPress={() => setDesignationFilter('')}>
            <Ionicons name="close-circle" size={18} color={Colors.light.icon} />
          </TouchableOpacity>
        )}
      </View>

      <View style={[styles.filterContainer, { marginHorizontal: horizontalPadding }]}>
        <Ionicons name="location-outline" size={18} color={Colors.light.icon} style={styles.filterIcon} />
        <TextInput
          value={locationFilter}
          onChangeText={setLocationFilter}
          placeholder="Filter by institute / station / unit"
          placeholderTextColor={Colors.light.icon}
          style={styles.filterInput}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {locationFilter.length > 0 && (
          <TouchableOpacity onPress={() => setLocationFilter('')}>
            <Ionicons name="close-circle" size={18} color={Colors.light.icon} />
          </TouchableOpacity>
        )}
      </View>
    </>
  );

  if (!isWideLayout) {
    return (
      <View style={styles.container}>
        {searchAndFilters}
        <FlatList
          nativeID={CONTACTS_LIST_NATIVE_ID}
          data={contacts}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          refreshing={false}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          ListEmptyComponent={
            !isLoadingAll ? (
              <View style={styles.messageContainer}>
                <Text style={styles.emptyText}>No contacts found.</Text>
              </View>
            ) : null
          }
          contentContainerStyle={
            contacts.length === 0 && !isLoadingAll ? styles.flatListEmpty : undefined
          }
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {searchAndFilters}
      <View style={styles.tabletContent}>
        <View style={styles.tabletListPane}>
          <FlatList
            nativeID={CONTACTS_LIST_NATIVE_ID}
            data={contacts}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            extraData={selectedContact?.id}
            refreshing={false}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            ListEmptyComponent={
              !isLoadingAll ? (
                <View style={styles.messageContainer}>
                  <Text style={styles.emptyText}>No contacts found.</Text>
                </View>
              ) : null
            }
            contentContainerStyle={
              contacts.length === 0 && !isLoadingAll ? styles.flatListEmpty : undefined
            }
          />
        </View>
        <View style={styles.tabletDetailPane}>
          {selectedContact ? (
            <ContactDetailView contact={selectedContact} />
          ) : (
            <View style={styles.tabletDetailPlaceholder}>
              <Text style={styles.tabletPlaceholderTitle}>Select a contact</Text>
              <Text style={styles.tabletPlaceholderSubtitle}>
                Choose a contact from the list to view details here.
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  tabletContent: {
    flex: 1,
    flexDirection: 'row',
    minWidth: 0,
  },
  tabletListPane: {
    flex: 1,
    minWidth: 0,
    maxWidth: '46%',
    borderRightWidth: 1,
    borderRightColor: Colors.light.divider,
    overflow: 'hidden',
  },
  tabletDetailPane: {
    flex: 1.2,
    minWidth: 0,
    overflow: 'hidden',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.light.divider,
    backgroundColor: '#ffffff',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: Colors.light.text,
    paddingVertical: 4,
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.light.divider,
    backgroundColor: '#ffffff',
  },
  filterIcon: {
    marginRight: 8,
  },
  filterInput: {
    flex: 1,
    color: Colors.light.text,
    paddingVertical: 2,
    fontSize: 13,
  },
  summaryRow: {
    marginHorizontal: 16,
    marginBottom: 4,
  },
  summaryText: {
    fontSize: 12,
    color: Colors.light.icon,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 12,
    marginVertical: 6,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.light.divider,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 1,
  },
  itemContainerCompact: {
    marginHorizontal: 8,
    paddingHorizontal: 10,
  },
  itemContainerSelected: {
    borderColor: Colors.light.tint,
    backgroundColor: '#F1F8F2',
  },
  typeIconContainer: {
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarContainer: {
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 2,
  },
  itemSubtitle: {
    fontSize: 13,
    color: Colors.light.icon,
    marginBottom: 4,
  },
  itemMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  itemMetaText: {
    fontSize: 13,
    color: Colors.light.icon,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingTitle: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
    opacity: 0.6,
  },
  progressBar: {
    marginTop: 12,
    width: '70%',
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.light.divider,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.light.tint,
    borderRadius: 3,
  },
  loadingSubtitle: {
    marginTop: 8,
    fontSize: 12,
    color: Colors.light.icon,
    paddingHorizontal: 32,
    textAlign: 'center',
  },
  messageContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorText: {
    color: '#d32f2f',
  },
  emptyText: {
    color: Colors.light.icon,
  },
  flatListEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabletDetailPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  tabletPlaceholderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  tabletPlaceholderSubtitle: {
    fontSize: 13,
    color: Colors.light.icon,
    textAlign: 'center',
  },
});

