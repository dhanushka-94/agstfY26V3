// Persist the full contact snapshot outside AsyncStorage on native.
// Android AsyncStorage cannot read a single row larger than the SQLite
// CursorWindow (~2 MB), so a file cache is required for offline use.
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';

import type { Contact } from '@/constants/api';
import {
  CONTACTS_CACHE_KEY,
  LEGACY_CONTACTS_CACHE_KEYS,
} from '@/constants/contacts-sync';

export interface ContactsCachePayload {
  contacts: Contact[];
  totalCount?: number;
  updatedAt?: string;
  versionLabel?: string | null;
}

const CACHE_FILE_NAME = 'agriStaffContactsCacheV2.json';

function nativeCacheFile(): File {
  return new File(Paths.document, CACHE_FILE_NAME);
}

function parseCachePayload(raw: string | null): ContactsCachePayload | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as ContactsCachePayload;
    if (!Array.isArray(parsed.contacts)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function readAsyncStorageCache(): Promise<ContactsCachePayload | null> {
  try {
    const raw = await AsyncStorage.getItem(CONTACTS_CACHE_KEY);
    return parseCachePayload(raw);
  } catch {
    return null;
  }
}

async function clearAsyncStorageCache(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([CONTACTS_CACHE_KEY, ...LEGACY_CONTACTS_CACHE_KEYS]);
  } catch {
    // Ignore leftover AsyncStorage cleanup errors.
  }
}

export async function readContactsCache(): Promise<ContactsCachePayload | null> {
  if (Platform.OS === 'web') {
    return readAsyncStorageCache();
  }

  try {
    const file = nativeCacheFile();
    if (file.exists) {
      const parsed = parseCachePayload(await file.text());
      if (parsed) {
        return parsed;
      }
    }
  } catch {
    // Fall through to any older AsyncStorage snapshot.
  }

  const legacy = await readAsyncStorageCache();
  if (legacy) {
    try {
      await writeContactsCache(legacy);
    } catch {
      // Keep the parsed legacy snapshot even if migration fails.
    }
  }
  return legacy;
}

export async function writeContactsCache(payload: ContactsCachePayload): Promise<void> {
  const raw = JSON.stringify(payload);

  if (Platform.OS === 'web') {
    await AsyncStorage.multiRemove(LEGACY_CONTACTS_CACHE_KEYS);
    await AsyncStorage.setItem(CONTACTS_CACHE_KEY, raw);
    return;
  }

  nativeCacheFile().write(raw);
  await clearAsyncStorageCache();
}

export async function clearContactsCache(): Promise<void> {
  if (Platform.OS !== 'web') {
    try {
      const file = nativeCacheFile();
      if (file.exists) {
        file.delete();
      }
    } catch {
      // Ignore missing-file errors while clearing.
    }
  }

  await clearAsyncStorageCache();
}

export async function getContactsCacheSizeBytes(): Promise<number | null> {
  try {
    if (Platform.OS !== 'web') {
      const file = nativeCacheFile();
      if (file.exists) {
        return file.size;
      }
    }

    const raw = await AsyncStorage.getItem(CONTACTS_CACHE_KEY);
    return raw ? raw.length : 0;
  } catch {
    return null;
  }
}
