import { flag } from './flag';

/**
 * Generates a flag name for checking the realm a character currently stands at.
 *
 * Usage in conditions: `${getCharacterRealmFlag('Lingxi Gian')} == qiCondensation`
 * Expands to: `Lingxi_Gian_realm == qiCondensation`
 *
 * These flags are auto-generated in getFlags() from the character's active
 * definition, so they move with the character as they advance. The value is the
 * realm's index in `realms`, which is what the bare realm names in a condition
 * (`qiCondensation`, `coreFormation`) evaluate to as well.
 */
export const getCharacterRealmFlag = (characterName: string): string => {
  return `${flag(characterName)}_realm`;
};
