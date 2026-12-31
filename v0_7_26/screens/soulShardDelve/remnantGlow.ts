/** Glow colour for an unopened remnant. Increased-rarity remnants get a golden glow
 *  to mark the better reward; ordinary remnants get a muted soul tone. A remnant's
 *  item rarity is rolled from delve progress when it is opened, so the glow reflects
 *  only the increased-rarity flag, never a fixed rarity. */
export const getRemnantGlowColour = (increasedRarity: boolean): string =>
  increasedRarity ? '#ffcf3f' : '#8a93a8';
