import { describe, expect, it } from 'vitest';
import {
  selectSaveValue,
  selectorError,
  supportsLegacySelector,
} from '../../../../firebase/functions/src/liveAnalyticsSelectors';

const pillarCreation = {
  grid: ['0-0', '0-1'],
  shards: [{ shard: 'A', pos: { x: 0, y: 1, rotation: 2 }, variantIndex: 1 }],
  activatedShards: [{ shardId: 'A', variantIndex: 1, position: '0-1' }],
};
const mastery = [{ name: 'M1', tier: 'empowered' }];
const save = {
  breakthrough: { pillarCreation },
  player: {
    player: {
      stances: [{ techniques: ['T1'] }],
      knownTechniques: [
        { name: 'T1', mastery },
        { name: 'T2', mastery },
      ],
      customImages: {
        idle: 'customimg://base',
        variants: [
          { title: 'Armoured', condition: 'inCombat', idle: 'customimg://pose' },
          { idle: 'customimg://untitled' },
        ],
      },
      reputation: { sectA: 10, sectB: 20 },
    },
  },
};
const equipped =
  'let $equipped = player.player.stances[].techniques[] in player.player.knownTechniques[?mastery && contains($equipped, name)].{technique: name, masteries: mastery[*].{name: name, tier: tier}}';
const images =
  'player.player.{overridden: customImages != `null` || customImagePath != `null`, variants: (customImages.variants || `[]`)[*].{title: title, condition: condition}}';

describe('live save selectors', () => {
  it('reads the full active grid and filters equipped technique masteries', () => {
    expect(selectSaveValue(save, 'breakthrough.pillarCreation')).toEqual(pillarCreation);
    expect(selectorError(equipped)).toBeUndefined();
    expect(selectSaveValue(save, equipped)).toEqual([{ technique: 'T1', masteries: mastery }]);
  });

  it('reports portrait overrides for current, legacy and uncustomised players', () => {
    expect(selectSaveValue(save, images)).toEqual({
      overridden: true,
      variants: [
        { title: 'Armoured', condition: 'inCombat' },
        { title: null, condition: null },
      ],
    });
    for (const [player, overridden] of [
      [{ customImagePath: 'customimg://old' }, true],
      [{}, false],
    ]) {
      expect(selectSaveValue({ player: { player } }, images)).toEqual({ overridden, variants: [] });
    }
  });

  it('supports object wildcards, pipes, array indexes and slices', () => {
    expect(selectSaveValue(save, 'player.player.reputation.* | sum(@)')).toBe(30);
    expect(selectSaveValue(save, 'player.player.knownTechniques[:1].name')).toEqual(['T1']);
    expect(selectSaveValue(save, 'breakthrough.pillarCreation.shards[-1].variantIndex')).toBe(1);
    expect(selectSaveValue(save, "player.player.knownTechniques[?name == 'absent']")).toEqual([]);
  });

  it('distinguishes legacy-compatible selectors and rejects invalid expressions', () => {
    expect(supportsLegacySelector('old-save.grid.0')).toBe(true);
    expect(supportsLegacySelector('grid[*]')).toBe(false);
    expect(supportsLegacySelector('a'.repeat(257))).toBe(false);
    for (const invalid of ['player[?', 'unknown_function(@)', 'player.__proto__']) {
      expect(selectorError(invalid)).toBeTruthy();
    }
  });
});
