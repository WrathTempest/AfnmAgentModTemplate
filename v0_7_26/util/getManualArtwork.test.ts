import { describe, expect, it } from 'vitest';
import { getManualArtwork } from './getManualArtwork';
import { getFullItem } from './getFullItem';
import { manuals } from '../data/manuals/manuals';
import { craneAtTheFordManual } from '../data/manuals/sectManuals/craneAtTheFord';
import { techniqueMap } from '../data/techniques/techniques';
import type { ManualItem } from '../types/item';

describe('manual artwork', () => {
  it('preserves every chosen highlight when resolving inventory items', () => {
    for (const manual of manuals) {
      const item = getFullItem({ name: manual.name });
      expect(item.kind).toBe('manual');
      if (item.kind !== 'manual') throw new Error(manual.name);
      expect(item.highlightTechnique, manual.name).toBe(manual.highlightTechnique);
      expect(getManualArtwork(item), manual.name).toEqual(getManualArtwork(manual));
    }
  });

  it.each([
    ['Shadow', 'shadow'],
    ['Soul', 'soul'],
    ['Formation', 'formation'],
    ['Celadon Flame', 'flame'],
    ['Star Observers', 'celestial'],
  ])('automatically selects the %s family cover', (family, cover) => {
    const technique = Object.values(techniqueMap).find((entry) => entry.noneType === family);
    if (!technique) throw new Error(`Missing family: ${family}`);
    const manual: ManualItem = {
      ...craneAtTheFordManual,
      highlightTechnique: technique.name,
      style: { name: 'Example', stances: [{ name: 'Example', stance: [technique.name] }] },
    };
    expect(getManualArtwork(manual)).toEqual({ cover, artwork: technique.icon });
  });

  it('handles missing highlights, missing techniques and empty legacy stances', () => {
    const manual: ManualItem = { ...craneAtTheFordManual, highlightTechnique: 'missing' };
    const firstTechnique = techniqueMap[manual.style.stances[0].stance[0]];
    expect(getManualArtwork(manual)).toEqual({ cover: 'fist', artwork: firstTechnique.icon });
    manual.style = { name: 'Empty', stances: [] };
    expect(getManualArtwork(manual)).toEqual({ cover: 'none', artwork: manual.icon });
  });

  it('uses the combined cover for Origin and mixed-school techniques', () => {
    for (const type of ['origin', 'mixed']) {
      const technique = Object.values(techniqueMap).find((entry) =>
        type === 'origin'
          ? entry.type === 'origin'
          : Array.isArray(entry.type) && entry.type.length > 1,
      );
      if (!technique) throw new Error(`Missing ${type} technique`);
      expect(
        getManualArtwork({ ...craneAtTheFordManual, highlightTechnique: technique.name }).cover,
      ).toBe('origin');
    }
  });
});
