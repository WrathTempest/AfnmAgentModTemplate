import { strFromU8, strToU8, unzlibSync, zlibSync } from 'fflate';
import type { SectPopulationEvent, SectState } from '../types/sect';

export const RECENT_SECT_HISTORY_LIMIT = 250;

export function recordSectPopulationEvent(state: SectState, event: SectPopulationEvent): void {
  state.populationEvents.push(event);
  while (state.populationEvents.length > RECENT_SECT_HISTORY_LIMIT) {
    // Seal a whole block when its first entry would be evicted. The remaining
    // entries stay available to simulation and the default view until displaced.
    let overlap = state.populationEventArchiveOverlap ?? 0;
    if (
      !state.populationEventArchive?.length ||
      !Number.isInteger(overlap) ||
      overlap <= 0 ||
      overlap > RECENT_SECT_HISTORY_LIMIT
    ) {
      const block = state.populationEvents.slice(0, RECENT_SECT_HISTORY_LIMIT);
      const packed = zlibSync(strToU8(JSON.stringify(block)));
      (state.populationEventArchive ??= []).push(btoa(strFromU8(packed, true)));
      overlap = block.length;
    }
    const evicted = Math.min(overlap, state.populationEvents.length - RECENT_SECT_HISTORY_LIMIT);
    state.populationEvents.splice(0, evicted);
    state.populationEventArchiveOverlap = overlap - evicted;
  }
}

export function archivedSectEvents(blocks: string[], overlap: number): SectPopulationEvent[] {
  return blocks.flatMap((block, index) => {
    if (block.startsWith('ref:')) return [];
    const json = strFromU8(unzlibSync(strToU8(atob(block), true)));
    const events: SectPopulationEvent[] = JSON.parse(json);
    return index === blocks.length - 1 && overlap ? events.slice(0, -overlap) : events;
  });
}
