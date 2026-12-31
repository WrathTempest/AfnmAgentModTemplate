/**
 * Builds a glow halo (text-shadow / box-shadow) for pillar-dialog UI. `alpha`
 * is the 2-character hex suffix taken from `theme.palette.pillar.glowAlpha`, so
 * the halo dims correctly in light mode rather than blooming. Semantic colors
 * (gold, jade, ember, crimson, parchment, ...) live on `theme.palette.pillar`.
 */
export const glow = (color: string, alpha: string): string => `0 0 10px ${color}${alpha}`;
