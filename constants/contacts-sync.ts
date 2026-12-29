// Shared contact cache and manual-reload state.
// Drawer screens stay mounted, so update actions must be readable when
// the contacts screen is focused again, not only on first mount.

export const CONTACTS_CACHE_KEY = 'agriStaffContactsCacheV2';
export const LEGACY_CONTACTS_CACHE_KEYS = ['agriStaffContactsCacheV1'];
export const FORCE_RELOAD_KEY = 'agriStaffForceReload';

let hasFetchedContactsOnce = false;
let forceManualReloadOnce = false;

export function requestManualContactsReload() {
  hasFetchedContactsOnce = false;
  forceManualReloadOnce = true;
}

export function isManualContactsReloadRequested() {
  return forceManualReloadOnce;
}

export function clearManualContactsReloadRequest() {
  forceManualReloadOnce = false;
}

export function hasFetchedContactsThisSession() {
  return hasFetchedContactsOnce;
}

export function markContactsFetchedThisSession() {
  hasFetchedContactsOnce = true;
}
