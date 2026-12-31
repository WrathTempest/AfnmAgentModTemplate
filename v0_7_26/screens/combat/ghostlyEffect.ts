import type { GhostlyEffect } from '../../types/entity';

export const BEAST_PUPPET_FILTER = 'grayscale(1) sepia(0.8) contrast(1.2)';

// Shared by the avatar and its attached combat visuals so they form one apparition.
export const GHOSTLY_EFFECTS: Record<
  GhostlyEffect,
  { filter: string; opacity: number; maskImage: string; tint: string }
> = {
  blue: {
    filter:
      'brightness(0.95) sepia(1) hue-rotate(165deg) saturate(2.4) drop-shadow(0 0 10px rgba(150,205,255,0.7))',
    opacity: 0.7,
    maskImage: 'linear-gradient(to top, transparent 0%, rgba(0,0,0,0.4) 18%, #000 45%)',
    tint: 'linear-gradient(to top, rgba(110,170,255,0) 0%, rgba(140,195,255,0.4) 55%, rgba(200,230,255,0.65) 100%)',
  },
  gray: {
    filter:
      'grayscale(1) brightness(1.05) contrast(0.9) drop-shadow(0 0 10px rgba(205,205,205,0.6))',
    opacity: 0.9,
    maskImage: 'linear-gradient(to top, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.7) 18%, #000 40%)',
    tint: 'linear-gradient(to top, rgba(170,170,170,0) 0%, rgba(195,195,195,0.25) 55%, rgba(225,225,225,0.4) 100%)',
  },
};

// Default spectral treatment used by the isometric combat renderer.
export const GHOST_FILTER = GHOSTLY_EFFECTS.blue.filter;
export const GHOST_OPACITY = GHOSTLY_EFFECTS.blue.opacity;
