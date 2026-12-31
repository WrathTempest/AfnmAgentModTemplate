import { useEffect, useMemo, useReducer, useRef } from 'react';
import type { KnownTechnique } from '../../../types/technique';
import { matchesFilter, parseFilter } from '../../../util/fuzzyMatch';
import { techniqueMap } from '../../../data/techniques/techniques';
import { t } from '../../../util/translation';
import type { TechniqueSearchIndex } from './TechniqueSearchIndex';

export function useTechniqueSearch(
  index: TechniqueSearchIndex,
  known: KnownTechnique[],
  query: string,
  ignoreMasteries: boolean,
) {
  const [revision, refresh] = useReducer((value: number) => value + 1, 0);
  const previousMatches = useRef<{ query: string; names: Set<string> } | undefined>(undefined);
  const { texts, missing } = useMemo(() => {
    const texts = new Map<string, string>();
    const missing: KnownTechnique[] = [];
    for (const entry of known) {
      const text = index.get(entry, ignoreMasteries);
      if (text === undefined) missing.push(entry);
      else texts.set(entry.name, text);
    }
    return { texts, missing };
  }, [index, known, ignoreMasteries, revision]);

  // An alternate editor can supply mastery choices that the player's save never uses.
  useEffect(() => {
    if (missing.length) return index.warm(missing, refresh);
  }, [index, missing]);

  const { matchingTechniques, searching } = useMemo(() => {
    if (!query) {
      return { matchingTechniques: new Set(known.map((entry) => entry.name)), searching: false };
    }
    const matchingTechniques = new Set<string>();
    const canMatchVisibleName = parseFilter(query).excludes.length === 0;
    if (canMatchVisibleName) {
      for (const entry of known) {
        const technique = techniqueMap[entry.name];
        const visibleName = t(technique?.displayName ?? entry.name).toLowerCase();
        if (matchesFilter(`${visibleName} ${entry.name.toLowerCase()}`, query)) {
          matchingTechniques.add(entry.name);
        }
      }
    }
    for (const [name, text] of texts) {
      if (matchesFilter(text, query)) matchingTechniques.add(name);
    }

    // Keep results that matched this query before a mastery change while their
    // updated tooltip text is being indexed. The completed index below will
    // replace these results with matches from the new tooltip.
    if (missing.length > 0 && previousMatches.current?.query === query) {
      const currentNames = new Set(known.map((entry) => entry.name));
      const missingNames = new Set(missing.map((entry) => entry.name));
      for (const name of previousMatches.current.names) {
        if (currentNames.has(name) && missingNames.has(name)) matchingTechniques.add(name);
      }
    }

    return { matchingTechniques, searching: missing.length > 0 };
  }, [known, texts, query, missing]);

  useEffect(() => {
    if (missing.length === 0) previousMatches.current = { query, names: matchingTechniques };
  }, [query, missing.length, matchingTechniques]);

  return { matchingTechniques, searching };
}
