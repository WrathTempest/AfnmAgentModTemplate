declare const __STEAM_RELEASE_BUILD__: boolean;

/** True only when this binary is a Steam release build (not patreon, not itch, not demo) */
export const isSteamReleaseBuild: boolean =
  typeof __STEAM_RELEASE_BUILD__ !== 'undefined' ? __STEAM_RELEASE_BUILD__ : false;
