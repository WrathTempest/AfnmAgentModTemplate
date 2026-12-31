import { t } from './translation';
import { combatStatToName } from '../types/stat';

export const realmFilterSkipKeys: ReadonlySet<string> = new Set(['realm', 'realmProgress']);

const displayNameBySearchKey: Readonly<Record<string, string>> = {
  charisma: 'Charisma:',
  explorationBonus: 'Exploration Speed:',
  masteryPoints: 'Mastery Points:',
  qiAbsorption: 'Qi Absorption:',
  speed: 'Travel Speed:',
};

export function limitedStringify(
  obj: unknown,
  maxDepth: number = 3,
  skipKeys: ReadonlySet<string> = new Set(),
  currDepth: number = 0,
  space: number | string = 2,
): string {
  // Return a placeholder for objects exceeding max depth
  if (currDepth >= maxDepth) {
    if (Array.isArray(obj)) {
      return '';
    } else if (typeof obj === 'object' && obj !== null) {
      return '';
    }
  }

  // Handle Translatable objects by translating them first
  if (typeof obj === 'object' && obj !== null && '_translatable' in obj) {
    return JSON.stringify(t(obj as Parameters<typeof t>[0]));
  }

  // Handle primitive values
  if (obj === null) return '';

  // Translate all strings (they may be translation keys)
  if (typeof obj === 'string') {
    return JSON.stringify(t(obj));
  }

  if (typeof obj !== 'object') return JSON.stringify(obj);

  // Handle arrays
  if (Array.isArray(obj)) {
    // Return placeholder for max depth
    if (currDepth >= maxDepth - 1) {
      return '';
    }

    const items = obj.map((item) =>
      limitedStringify(item, maxDepth, skipKeys, currDepth + 1, space),
    );

    // Format with or without indentation
    if (typeof space === 'number' && space > 0) {
      const indent = ' '.repeat(space * (currDepth + 1));
      const closingIndent = ' '.repeat(space * currDepth);
      return `[\n${indent}${items.join(`,\n${indent}`)}\n${closingIndent}]`;
    } else {
      return `[${items.join(',')}]`;
    }
  }

  // Handle objects
  // Return placeholder for max depth
  if (currDepth >= maxDepth - 1) {
    return '';
  }

  const pairs = Object.entries(obj)
    .filter(([key]) => !skipKeys.has(key))
    .map(([key, value]) => {
      const valueStr = limitedStringify(value, maxDepth, skipKeys, currDepth + 1, space);
      // Include display name for known stat keys so users can search by them
      const displayName =
        (combatStatToName as Record<string, string>)[key] ?? displayNameBySearchKey[key];
      const keyStr = displayName ? `"${t(displayName)}"` : `"${key}"`;
      return `${keyStr}: ${valueStr}`;
    });

  // Format with or without indentation
  if (typeof space === 'number' && space > 0) {
    const indent = ' '.repeat(space * (currDepth + 1));
    const closingIndent = ' '.repeat(space * currDepth);
    return `{\n${indent}${pairs.join(`,\n${indent}`)}\n${closingIndent}}`;
  } else {
    return `{${pairs.join(',')}}`;
  }
}
