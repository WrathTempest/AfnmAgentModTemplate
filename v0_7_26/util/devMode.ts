declare const __DEV_BUILD__: boolean;

/** True only when running from `npm run dev` (development mode). */
export const isDevBuild: boolean = typeof __DEV_BUILD__ !== 'undefined' ? __DEV_BUILD__ : false;
