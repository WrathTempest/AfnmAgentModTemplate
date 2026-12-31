import { describe, it, expect } from 'vitest';
import reducer, {
  addCraftingTechnique,
  addTechnique,
  removeCraftingTechnique,
  removeTechnique,
} from './playerSlice';
import { PlayerState } from '../../types/reduxState';
import { PlayerEntity } from '../../types/entity';

const baseState = (): PlayerState => reducer(undefined, { type: '@@INIT' });

const withTechniques = (
  state: PlayerState,
  known: string[],
  stances: { name: string; techniques: string[] }[] = [],
): PlayerState => {
  const player: PlayerEntity = {
    ...state.player,
    knownTechniques: known.map((name) => ({ name })),
    stances: stances as PlayerEntity['stances'],
  };
  return { ...state, player };
};

const withCrafting = (
  state: PlayerState,
  techniques: string[],
  loadout: string[] = [],
  storedLoadouts: { name: string; id: string; loadout: string[] }[] = [],
): PlayerState => {
  const player: PlayerEntity = {
    ...state.player,
    craftingTechniques: techniques.map((technique) => ({ technique })),
    craftingLoadout: loadout,
    storedCraftingLoadouts: storedLoadouts as PlayerEntity['storedCraftingLoadouts'],
  };
  return { ...state, player };
};

describe('playerSlice removeTechnique', () => {
  it('removes a known technique by name', () => {
    const seeded = withTechniques(baseState(), ['A', 'B', 'C']);
    const next = reducer(seeded, removeTechnique('B'));
    expect(next.player.knownTechniques.map((t) => t.name)).toEqual(['A', 'C']);
  });

  it('strips the removed technique from every stance slot', () => {
    const seeded = withTechniques(baseState(), ['A', 'B'], [
      { name: 'alpha', techniques: ['A', 'B', 'A'] },
      { name: 'beta', techniques: ['B'] },
    ]);
    const next = reducer(seeded, removeTechnique('A'));
    expect(next.player.stances[0].techniques).toEqual(['B']);
    expect(next.player.stances[1].techniques).toEqual(['B']);
  });

  it('strips the removed technique from currentStyle and storedStyles', () => {
    const seeded = baseState();
    const player: PlayerEntity = {
      ...seeded.player,
      knownTechniques: [{ name: 'A' }, { name: 'B' }],
      currentStyle: {
        name: 's1',
        id: 's1',
        stances: [
          { name: 'a', techniques: ['A', 'B'] },
          { name: 'b', techniques: ['B'] },
        ],
      },
      storedStyles: [
        {
          name: 's2',
          id: 's2',
          stances: [{ name: 'c', techniques: ['A'] }],
        },
      ],
    };
    const next = reducer({ ...seeded, player }, removeTechnique('A'));
    expect(next.player.currentStyle?.stances[0].techniques).toEqual(['B']);
    expect(next.player.currentStyle?.stances[1].techniques).toEqual(['B']);
    expect(next.player.storedStyles?.[0].stances[0].techniques).toEqual([]);
  });

  it('is a no-op when the technique is not known', () => {
    const seeded = withTechniques(baseState(), ['A']);
    const next = reducer(seeded, removeTechnique('Missing'));
    expect(next.player.knownTechniques.map((t) => t.name)).toEqual(['A']);
  });
});

describe('playerSlice removeCraftingTechnique', () => {
  it('removes a known crafting technique by name', () => {
    const seeded = withCrafting(baseState(), ['A', 'B', 'C']);
    const next = reducer(seeded, removeCraftingTechnique('B'));
    expect(next.player.craftingTechniques.map((t) => t.technique)).toEqual(['A', 'C']);
  });

  it('strips the technique from craftingLoadout', () => {
    const seeded = withCrafting(baseState(), ['A', 'B'], ['A', 'B', 'A']);
    const next = reducer(seeded, removeCraftingTechnique('A'));
    expect(next.player.craftingLoadout).toEqual(['B']);
  });

  it('strips the technique from currentCraftingLoadout and storedCraftingLoadouts', () => {
    const seeded = baseState();
    const player: PlayerEntity = {
      ...seeded.player,
      craftingTechniques: [{ technique: 'A' }, { technique: 'B' }],
      craftingLoadout: ['A', 'B'],
      currentCraftingLoadout: {
        name: 'cur',
        id: 'cur',
        loadout: ['A', 'B'],
      },
      storedCraftingLoadouts: [
        { name: 's1', id: 's1', loadout: ['A'] },
        { name: 's2', id: 's2', loadout: ['B', 'A'] },
      ],
    };
    const next = reducer({ ...seeded, player }, removeCraftingTechnique('A'));
    expect(next.player.currentCraftingLoadout?.loadout).toEqual(['B']);
    expect(next.player.storedCraftingLoadouts?.[0].loadout).toEqual([]);
    expect(next.player.storedCraftingLoadouts?.[1].loadout).toEqual(['B']);
  });

  it('is a no-op when the technique is not known', () => {
    const seeded = withCrafting(baseState(), ['A']);
    const next = reducer(seeded, removeCraftingTechnique('Missing'));
    expect(next.player.craftingTechniques.map((t) => t.technique)).toEqual(['A']);
  });
});

describe('playerSlice addTechnique / addCraftingTechnique are unchanged', () => {
  it('addTechnique still dedupes by name', () => {
    const seeded = withTechniques(baseState(), ['A']);
    const next = reducer(seeded, addTechnique({ name: 'A' }));
    expect(next.player.knownTechniques.map((t) => t.name)).toEqual(['A']);
  });

  it('addCraftingTechnique still appends to loadout when there is room', () => {
    // Start with empty loadout so the auto-append branch fires.
    const seeded = withCrafting(baseState(), []);
    const next = reducer(seeded, addCraftingTechnique('A'));
    expect(next.player.craftingTechniques.map((t) => t.technique)).toEqual(['A']);
    expect(next.player.craftingLoadout).toContain('A');
  });
});
