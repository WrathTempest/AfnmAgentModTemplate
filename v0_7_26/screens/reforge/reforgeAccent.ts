export const UPGRADE_ACCENT: [number, number, number] = [255, 235, 146];
export const REFORGE_ACCENT: [number, number, number] = [184, 134, 11];
export const RETARGET_ACCENT: [number, number, number] = [126, 179, 224];

export const toRgba = (rgb: [number, number, number], alpha: number): string =>
  `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
