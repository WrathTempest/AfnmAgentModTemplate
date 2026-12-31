import { Realm, realms } from '../types/realm';
import { isDevBuild } from './devMode';
import { isPatreonBuild } from './patreonMode';

/** Highest realm available in standard public (Steam/itch/demo) builds. */
export const maxRealm: Realm = 'lifeFlourishing';

/**
 * Highest realm available in Patreon builds. Patreon supporters get early
 * access to content beyond the public release cap. Bump this as additional
 * realms are readied for Patreon.
 */
export const patreonMaxRealm: Realm = 'lifeFlourishing';

/**
 * The highest realm whose content is unlocked for the build that is running.
 * Dev builds unlock every realm, Patreon builds extend to patreonMaxRealm, and
 * public builds stop at maxRealm.
 */
export const buildMaxRealm: Realm = isDevBuild
  ? realms[realms.length - 1]
  : isPatreonBuild
    ? patreonMaxRealm
    : maxRealm;
