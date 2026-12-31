import type { ItemDesc } from '../types/item';

/** Default corruptions are registered while building the item catalogue. */
export const innateItemCorruptions = new Map<string, string>();

/** Store only the definition name when a resolved item is returned to saved state. */
export const getCorruptionName = (corruption: ItemDesc['corruption']): string | null | undefined =>
  corruption === null ? null : typeof corruption === 'string' ? corruption : corruption?.name;
