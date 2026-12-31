declare const __PATREON_BUILD__: string;

/** 'patreon' | 'nightly' | '' (empty string = not a patreon build) */
export const patreonBuildMode: string =
  typeof __PATREON_BUILD__ !== 'undefined' ? __PATREON_BUILD__ : '';

/** True when this binary requires Patreon authentication to play */
export const isPatreonBuild: boolean = patreonBuildMode !== '';

/** The minimum Patreon tier name required for this build (only meaningful when isPatreonBuild is true) */
export const patreonRequiredTier: string =
  patreonBuildMode === 'nightly' ? 'Core Disciple' : 'Inner Disciple';
