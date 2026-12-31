import { describe, expect, it } from 'vitest';
import { locations, locationMap } from '../data/locations/locations';
import { calendar } from '../data/calendar/calendar';
import { compressionAltar } from '../data/locations/coreFormation/compressionAltar';
import { combatArenaTerrain } from '../screens/combat/presentation/terrain';
import type { BattleArenaTerrain } from '../types/battle';
import { forEachEventStep } from '../util/forEachEventStep';
import { battleArenas, locationBattleArena } from './arenas';

describe('location battlefields', () => {
  it('assigns every shipped location explicitly in both combat views', () => {
    for (const location of locations) {
      const terrain = location.battleArena;
      expect(terrain, location.name).toBeDefined();
      expect(locationBattleArena(location), location.name).toBe(terrain);
      expect(combatArenaTerrain(location.image, location), location.name).toBe(terrain);
    }
  });

  it('limits battlefield reuse while sharing the dunes across the Northern Wastes', () => {
    const uses = new Map<BattleArenaTerrain, string[]>();
    for (const { name, battleArena } of locations) {
      if (!battleArena) continue;
      const names = uses.get(battleArena) ?? [];
      names.push(name);
      uses.set(battleArena, names);
    }
    for (const [terrain, names] of uses) {
      const limit = terrain === 'wasteDunes' ? 5 : 3;
      expect(names.length, `${terrain}: ${names.join(', ')}`).toBeLessThanOrEqual(limit);
    }
    const paintings = Object.values(battleArenas).map((arena) => arena.image);
    expect(new Set(paintings).size).toBe(paintings.length);
  });

  it('keeps authored arena art when a location is renamed or its audio changes', () => {
    const location = {
      ...compressionAltar,
      name: 'Renamed core location',
      music: locations[0].music,
      ambience: locations[0].ambience,
    };
    expect(locationBattleArena(location)).toBe('crystalPlane');
    expect(combatArenaTerrain(location.image, location)).toBe('crystalPlane');
  });

  it('retains environmental fallbacks for locations without authored art', () => {
    expect(locationBattleArena({ music: 'Mine', ambience: 'Crypt' })).toBe('mine');
    expect(locationBattleArena({ music: 'Forest', ambience: 'Forest' })).toBe('woodland');
  });

  it('preserves an explicit arena background over the current location', () => {
    const location = locations[0];
    expect(combatArenaTerrain(battleArenas.saltFlat.image, location)).toBe('saltFlat');
  });

  it('matches authored beast-wave battlefields to their location ground', () => {
    let checked = 0;
    for (const wave of calendar.filter((event) => event.name === 'Beast Wave')) {
      forEachEventStep(wave.event?.steps ?? [], (step) => {
        if (step.kind !== 'battle') return;
        const location = step.setup.location;
        expect(location).toBeDefined();
        expect(step.setup.arena).toBe(location ? locationMap[location]?.battleArena : undefined);
        checked++;
      });
    }
    expect(checked).toBeGreaterThan(0);
  });
});
