import { SavedFormationLayout } from '../types/formation';
import { getStickyValue, setStickyValue } from './stickyState';

const FORMATION_LAYOUT_LIBRARY_KEY = 'formationPuzzleLayoutLibrary.v1';

interface FormationLayoutLibraryData {
  layoutsByPuzzle: Record<string, SavedFormationLayout[]>;
  migratedSavePuzzleKeys: string[];
  deletedLayoutIds: string[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isSavedFormationLayout = (value: unknown): value is SavedFormationLayout => {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.flagPrefix === 'string' &&
    (value.autoName === undefined || typeof value.autoName === 'boolean') &&
    Array.isArray(value.placements) &&
    value.placements.every((placement) => {
      if (!isRecord(placement)) return false;
      return (
        typeof placement.nodeId === 'string' &&
        typeof placement.x === 'number' &&
        Number.isFinite(placement.x) &&
        typeof placement.y === 'number' &&
        Number.isFinite(placement.y) &&
        typeof placement.rotation === 'number' &&
        Number.isFinite(placement.rotation)
      );
    })
  );
};

const readFormationLayoutLibrary = (): FormationLayoutLibraryData => {
  const stored: unknown = getStickyValue<unknown>(FORMATION_LAYOUT_LIBRARY_KEY, {});
  if (!isRecord(stored)) {
    return { layoutsByPuzzle: {}, migratedSavePuzzleKeys: [], deletedLayoutIds: [] };
  }

  const layoutsByPuzzle: Record<string, SavedFormationLayout[]> = {};
  if (isRecord(stored.layoutsByPuzzle)) {
    for (const [flagPrefix, layouts] of Object.entries(stored.layoutsByPuzzle)) {
      if (!Array.isArray(layouts)) continue;
      layoutsByPuzzle[flagPrefix] = layouts.filter(
        (layout): layout is SavedFormationLayout =>
          isSavedFormationLayout(layout) && layout.flagPrefix === flagPrefix,
      );
    }
  }

  return {
    layoutsByPuzzle,
    migratedSavePuzzleKeys: Array.isArray(stored.migratedSavePuzzleKeys)
      ? stored.migratedSavePuzzleKeys.filter((key): key is string => typeof key === 'string')
      : [],
    deletedLayoutIds: Array.isArray(stored.deletedLayoutIds)
      ? stored.deletedLayoutIds.filter((id): id is string => typeof id === 'string')
      : [],
  };
};

const mergeLayoutsById = (
  sharedLayouts: SavedFormationLayout[],
  savedLayouts: SavedFormationLayout[],
  flagPrefix: string,
  deletedLayoutIds: ReadonlySet<string>,
): SavedFormationLayout[] => {
  const merged = [...sharedLayouts];
  const knownIds = new Set(merged.map((layout) => layout.id));

  for (const layout of savedLayouts) {
    if (
      layout.flagPrefix !== flagPrefix ||
      knownIds.has(layout.id) ||
      deletedLayoutIds.has(layout.id)
    ) {
      continue;
    }
    merged.push(layout);
    knownIds.add(layout.id);
  }

  return merged;
};

/**
 * Recover missing layouts from the character save on every load. A previous
 * migration may have reached disk before later layout edits did. Shared entries
 * win collisions, and deletion records prevent stale saves restoring deleted layouts.
 */
export const loadSharedFormationLayouts = (
  flagPrefix: string,
  saveId: string,
  legacyLayouts: SavedFormationLayout[],
): SavedFormationLayout[] => {
  const library = readFormationLayoutLibrary();
  const migrationKey = JSON.stringify([saveId, flagPrefix]);
  const alreadyMigrated = library.migratedSavePuzzleKeys.includes(migrationKey);
  const layouts = mergeLayoutsById(
    library.layoutsByPuzzle[flagPrefix] ?? [],
    legacyLayouts,
    flagPrefix,
    new Set(library.deletedLayoutIds),
  );
  library.layoutsByPuzzle[flagPrefix] = layouts;
  if (!alreadyMigrated) library.migratedSavePuzzleKeys.push(migrationKey);
  setStickyValue(FORMATION_LAYOUT_LIBRARY_KEY, library);
  return layouts;
};

/** Persist the current list for a puzzle while preserving all other puzzles and migration records. */
export const saveSharedFormationLayouts = (
  flagPrefix: string,
  layouts: SavedFormationLayout[],
): void => {
  const library = readFormationLayoutLibrary();
  const nextLayouts = layouts.filter((layout) => layout.flagPrefix === flagPrefix);
  const nextIds = new Set(nextLayouts.map((layout) => layout.id));
  for (const layout of library.layoutsByPuzzle[flagPrefix] ?? []) {
    if (!nextIds.has(layout.id) && !library.deletedLayoutIds.includes(layout.id)) {
      library.deletedLayoutIds.push(layout.id);
    }
  }
  library.layoutsByPuzzle[flagPrefix] = nextLayouts;
  setStickyValue(FORMATION_LAYOUT_LIBRARY_KEY, library);
};
