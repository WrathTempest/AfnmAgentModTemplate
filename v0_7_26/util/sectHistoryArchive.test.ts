import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  attachSectHistory,
  detachSectHistory,
  sectHistoryPath,
  withSaveSlot,
} from '../../electron/main/sectHistoryStorage';
import { deleteSaveFiles } from '../../electron/main/saveDeletion';
import type { SectPopulationEvent, SectState } from '../types/sect';
import {
  archivedSectEvents,
  recordSectPopulationEvent,
  RECENT_SECT_HISTORY_LIMIT,
} from './sectHistoryArchive';

const directories: string[] = [];
afterEach(async () => {
  for (const directory of directories.splice(0))
    await rm(directory, { recursive: true, force: true });
});

async function slot() {
  const directory = await mkdtemp(join(tmpdir(), 'sect-history-'));
  directories.push(directory);
  return join(directory, 'test.json');
}

function history(count: number, name = '? Ning'): SectState {
  const state: SectState = {
    rank: 'outerDisciple',
    disciples: [],
    authoredMembers: [],
    nextDiscipleSequence: 0,
    populationEvents: [],
  };
  for (let index = 0; index < count; index++) {
    const event: SectPopulationEvent = {
      id: String(index),
      kind: 'inducted',
      discipleName: '陳 Ning',
      discipleId: 'disciple-' + index,
      at: {
        year: 1066 + Math.floor(index / 360),
        month: 1 + (Math.floor(index / 30) % 12),
        day: 1 + (index % 30),
      },
    };
    recordSectPopulationEvent(state, event);
  }
  return state;
}

describe('sect history storage', () => {
  it('retains ten thousand events across a portable save and a second slot', async () => {
    const path = await slot();
    const sect = history(10000);
    const portable = JSON.stringify({ sect });
    const main = await detachSectHistory(path, JSON.parse(portable), portable);
    expect(sect.populationEvents).toHaveLength(RECENT_SECT_HISTORY_LIMIT);
    expect(
      main.length - JSON.stringify({ sect: { ...sect, populationEventArchive: undefined } }).length,
    ).toBeLessThan(3000);
    expect(JSON.parse(main).sect).not.toHaveProperty('populationEventArchive');
    const restored = await attachSectHistory(path, main);
    const restoredSect: SectState = JSON.parse(restored).sect;
    const events = [
      ...archivedSectEvents(
        restoredSect.populationEventArchive ?? [],
        restoredSect.populationEventArchiveOverlap ?? 0,
      ),
      ...restoredSect.populationEvents,
    ];
    expect(events.map((event) => event.id)).toEqual(
      Array.from({ length: 10000 }, (_, i) => String(i)),
    );
    expect(events[0].discipleName).toBe('陳 Ning');
    const importedPath = await slot();
    const imported = await detachSectHistory(importedPath, JSON.parse(restored), restored);
    expect(JSON.parse(await attachSectHistory(importedPath, imported))).toEqual(
      JSON.parse(portable),
    );
  });

  it('includes each recent and archived event exactly once between block boundaries', () => {
    for (const count of [251, 499, 500, 501, 999]) {
      const sect = history(count);
      const events = [
        ...archivedSectEvents(
          sect.populationEventArchive ?? [],
          sect.populationEventArchiveOverlap ?? 0,
        ),
        ...sect.populationEvents,
      ];
      expect(events.map((event) => Number(event.id))).toEqual(
        Array.from({ length: count }, (_, i) => i),
      );
    }
  });

  it('keeps rollback and divergent timelines separate during overlapping writes', async () => {
    const path = await slot();
    const first = JSON.stringify({ sect: history(500) });
    const second = JSON.stringify({ sect: history(750, 'Different Disciple') });
    const [a, b] = await Promise.all(
      [first, second].map((json) =>
        withSaveSlot(path, () => detachSectHistory(path, JSON.parse(json), json)),
      ),
    );
    expect(JSON.parse(await attachSectHistory(path, a))).toEqual(JSON.parse(first));
    expect(JSON.parse(await attachSectHistory(path, b))).toEqual(JSON.parse(second));
    await deleteSaveFiles(directories[0], 'test');
    await expect(readFile(sectHistoryPath(path))).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('retains references when a slot arrives before its history file', async () => {
    const path = await slot();
    const portable = JSON.stringify({ sect: history(650) });
    const disk = await detachSectHistory(path, JSON.parse(portable), portable);
    const sidecar = await readFile(sectHistoryPath(path));
    await rm(sectHistoryPath(path));
    const partial = await attachSectHistory(path, disk);
    const sect: SectState = JSON.parse(partial).sect;
    expect(sect.populationEvents).toHaveLength(250);
    expect(
      archivedSectEvents(
        sect.populationEventArchive ?? [],
        sect.populationEventArchiveOverlap ?? 0,
      ),
    ).toEqual([]);
    const savedAgain = await detachSectHistory(path, JSON.parse(partial), partial);
    await writeFile(sectHistoryPath(path), sidecar);
    expect(JSON.parse(await attachSectHistory(path, savedAgain))).toEqual(JSON.parse(portable));
  });

  it('round trips a legacy save without creating a sidecar', async () => {
    const path = await slot();
    const json = JSON.stringify({ sect: history(250) });
    expect(await detachSectHistory(path, JSON.parse(json), json)).toBe(json);
    expect(await attachSectHistory(path, json)).toBe(json);
    await expect(readFile(sectHistoryPath(path))).rejects.toMatchObject({ code: 'ENOENT' });
  });
});
