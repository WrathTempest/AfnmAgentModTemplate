import { Realm, realms } from '../types/realm';

declare const __DEMO_REALM_INDEX__: number | undefined;
declare const __DEMO_INTEGRITY__: string | undefined;

// Custom FNV-1a variant - not a standard API, harder to identify in minified output
function computeCheck(idx: number, salt: string): string {
  let h = 0x811c9dc5;
  const s = salt + String(idx) + salt.slice(0, 17);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return ((h >>> 0) ^ (idx * 0x45d9f3b)).toString(36);
}

const SALT = 'k8Fj2mNx9pQw4vLa7cHd5sRt3bYe6gUi';

const realmIdx: number | undefined =
  typeof __DEMO_REALM_INDEX__ !== 'undefined' ? __DEMO_REALM_INDEX__ : undefined;
const integrityToken: string | undefined =
  typeof __DEMO_INTEGRITY__ !== 'undefined' ? __DEMO_INTEGRITY__ : undefined;

const tampered: boolean =
  realmIdx !== undefined &&
  (integrityToken === undefined || computeCheck(realmIdx, SALT) !== integrityToken);

export const isDemoMode: boolean = realmIdx !== undefined;

export const demoMaxRealm: Realm | undefined =
  realmIdx !== undefined && !tampered ? realms[realmIdx] : undefined;

/** If tampered, locks everything. If not demo, locks nothing. */
export function isRealmLockedByDemo(realm: Realm): boolean {
  if (!isDemoMode) return false;
  if (tampered) return true;
  return realms.indexOf(realm) > realmIdx!;
}

/** Independent redundant check using realm numeric index directly. */
export function verifyDemoAccess(realmIndex: number): boolean {
  if (realmIdx === undefined) return true;
  if (computeCheck(realmIdx, SALT) !== integrityToken) return false;
  return realmIndex <= realmIdx;
}
