/** The main menu's shared gold-on-dark vocabulary. */
export const GOLD = '#e3c27a';
export const GOLD_DEEP = '#b8862a';
export const PARCHMENT = '#f3e7cf';

/** Mix a hex colour toward white (amt > 0) or black (amt < 0), amt in [-1, 1].
 *  Used to derive the highlight and shade stops of a glossy gradient. */
export const shadeColour = (hex: string, amt: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const channel = (c: number) =>
    Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))
      .toString(16)
      .padStart(2, '0');
  return `#${channel((n >> 16) & 0xff)}${channel((n >> 8) & 0xff)}${channel(n & 0xff)}`;
};
