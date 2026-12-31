declare const __GAME_VERSION__: string;

/**
 * The current game version, injected at compile time from the root package.json.
 * Mod authors can use this as the `gameVersion` field in `getMetadata()`.
 *
 * @example
 * import { GAME_VERSION } from 'afnm-types';
 *
 * export function getMetadata() {
 *   return {
 *     name: 'My Mod',
 *     version: '1.0.0',
 *     description: 'My awesome mod',
 *     author: { name: 'Me' },
 *     gameVersion: GAME_VERSION,
 *   };
 * }
 */
export const GAME_VERSION: string = typeof __GAME_VERSION__ !== 'undefined' ? __GAME_VERSION__ : '';
