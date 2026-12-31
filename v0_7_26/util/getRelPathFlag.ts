import { flag } from './flag';

/**
 * Generates a flag name for checking a character's relationship path.
 *
 * Usage in conditions: `${getRelPathFlag('Aei Ma', 'sworn')} == 1`
 * Expands to: `relPath_Aei_Ma_sworn == 1`
 *
 * These flags are auto-generated in getFlags() from characterState.relationshipPath.
 * A flag equals 1 when the character is on that specific path, 0 otherwise.
 */
export const getRelPathFlag = (characterName: string, path: string): string => {
  return `relPath_${flag(characterName)}_${path}`;
};
