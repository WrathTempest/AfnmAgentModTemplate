import { afterEach, describe, expect, it } from 'vitest';
import { Soap } from '@mui/icons-material';

import { registerRoom, roomMap, rooms } from '../data/house/rooms';
import type { BuffRoom } from '../types/house';

const makeBuffRoom = (name: string): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `${name} Buff`,
      icon: 'icon',
      canStack: true,
      stats: {},
      speed: 1,
      stacks: 1,
      stacksAreDays: true,
    },
  ],
  moneyCost: 1,
  name,
  description: `test room ${name}`,
  realm: 'bodyForging',
  rarity: 'qitouched',
  icon: Soap,
  buildMonths: 0,
});

describe('modapi.addRoom keeps roomMap in sync with rooms (issue #9273)', () => {
  const addedNames: string[] = [];

  afterEach(() => {
    for (const name of addedNames) {
      delete roomMap[name];
    }
    while (
      rooms.length > 0 &&
      addedNames.includes(rooms[rooms.length - 1]?.name ?? '')
    ) {
      rooms.pop();
    }
    addedNames.length = 0;
  });

  it('indexes the new room in roomMap', () => {
    const modRoom = makeBuffRoom('Ink Bath S (I) modded');
    addedNames.push(modRoom.name);

    expect(roomMap[modRoom.name]).toBeUndefined();

    registerRoom(modRoom);

    expect(roomMap[modRoom.name]).toBe(modRoom);
    expect(rooms).toContain(modRoom);
  });

  it('resolves vanilla rooms through roomMap', () => {
    const sample = rooms[0];
    expect(sample).toBeDefined();
    expect(roomMap[sample!.name]).toBe(sample);
  });
});
