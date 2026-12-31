import { ScreenType } from '../types/GameScreen';

// Screens that paint their own full-screen opaque backdrop, fully hiding the
// root's persistent ambient background (the location image and its animated
// screen effect).
//
// The root keeps a single persistent background that survives screen swaps; a
// screen only replaces it by rendering its own <BackgroundImage>. Screens that
// instead cover the viewport with an opaque overlay (and render no
// <BackgroundImage>) inherit whatever effect the previous screen set, then hide
// it. That effect keeps rendering full-screen every frame through the shared
// WebGL loop even though no pixel of it is visible, so its fragment overdraw
// steals GPU budget from the screen on top. This is why the pillar grid
// stuttered unless VFX quality was lowered: the cultivation chamber's `sparkle`
// glow field was still rendering behind its opaque overlay.
const FULL_SCREEN_OPAQUE_SCREENS: ReadonlySet<ScreenType> = new Set<ScreenType>([
  'battles',
  'pillarGrid',
  'soulShardDelve',
  'formationPuzzle',
]);

/**
 * True when the given screen fully occludes the persistent ambient background,
 * so the root can skip rendering it (and its animated screen effect) entirely.
 */
export const screenOccludesAmbientBackground = (screen: ScreenType): boolean =>
  FULL_SCREEN_OPAQUE_SCREENS.has(screen);
