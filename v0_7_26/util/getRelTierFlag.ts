import { flag } from './flag';

/**
 * Generates a flag name for checking whether a character has completed a relationship tier.
 *
 * Usage in conditions: `${getRelTierFlag('Jiaohua Lin', 'Confidant')} == 1`
 * Expands to: `Jiaohua_Lin_Confidant == 1`
 *
 * These flags are auto-generated in getFlags() from the character's relationship array.
 * A flag equals 1 when the character is currently on that tier.
 */
export const getRelTierFlag = (characterName: string, tierName: string): string => {
  return `${flag(characterName)}_${flag(tierName)}`;
};
