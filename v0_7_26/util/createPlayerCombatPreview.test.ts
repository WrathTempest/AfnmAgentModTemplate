import { createNextState } from '@reduxjs/toolkit';
import { afterEach, expect, it, vi } from 'vitest';
import { rootReducer } from '../store';
import { breakthroughMap } from '../data/breakthroughs/breakthroughs';
import { modHooksRegistry } from '../mod/modHooks';
import type { Breakthrough, BreakthroughState } from '../types/breakthrough';
import type { PlayerEntity } from '../types/entity';
import * as figmentBuilder from './figmentToPartyMember';
import * as techniqueBuilder from './techniqueFromKnown';
import * as skeletons from './buildPlayerEntitySkeletons';
import {
  createPlayerCombatEntity,
  createPlayerCombatPreview,
  createPlayerCombatTooltipEntity,
} from './createPlayerCombatEntity';
import { createPlayerCraftingEntity } from './createPlayerCraftingEntity';
import { getVariablesFromEntity } from './getVariablesFromEntity';

vi.mock('../data/breakthroughs/breakthroughs', () => ({
  breakthroughMap: {
    mundane: [],
    bodyForging: [],
    meridianOpening: [],
    qiCondensation: [],
    coreFormation: [],
    pillarCreation: [],
    lifeFlourishing: [],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  },
}));

afterEach(() => vi.restoreAllMocks());

const initialState = () => rootReducer(undefined, { type: '@@INIT' });
const makePlayer = (): PlayerEntity => ({
  ...initialState().player.player,
  realm: 'pillarCreation',
  knownTechniques: [{ name: 'Advancing Fist', enhancement: 3 }],
  stances: [
    { name: 'First', techniques: ['Advancing Fist'] },
    { name: 'Second', techniques: ['Advancing Fist', 'Advancing Fist'] },
  ],
});

it('produces the full builder stats and buffs without preparing techniques', () => {
  const player = makePlayer();
  const breakthrough: BreakthroughState = { previous: {} };
  const buildTechnique = vi.spyOn(techniqueBuilder, 'techniqueFromKnown');
  const preview = createPlayerCombatPreview(player, breakthrough);
  expect(buildTechnique).not.toHaveBeenCalled();
  const full = createPlayerCombatEntity(player, breakthrough);
  expect(buildTechnique).toHaveBeenCalled();
  expect(preview).toEqual({ stats: full.stats, buffs: full.buffs });
  expect(Object.getOwnPropertyDescriptor(full, 'stances')?.get).toBeUndefined();
  expect(full.stance.techniques).not.toBe(full.stances?.[0].techniques);
});

it('builds an evoked companion only when a preview consumer reads the party', () => {
  const player = makePlayer();
  const breakthrough: BreakthroughState = {
    previous: {},
    lifeFlourishing: {
      unlockedSpecies: ['Tidling'],
      storedFigments: [{ id: 'companion', primarySpecies: 'Tidling', stances: [] }],
      evokedFigmentId: 'companion',
    },
  };
  const build = vi.spyOn(figmentBuilder, 'figmentToPartyMember');
  const preview = createPlayerCombatPreview(player, breakthrough);
  const tooltip = createPlayerCombatTooltipEntity(player, breakthrough);
  expect(build).not.toHaveBeenCalled();
  const party = tooltip.party;
  expect(party).toHaveLength(1);
  expect(tooltip.party).toBe(party);
  expect(build).toHaveBeenCalledTimes(1);
  const full = createPlayerCombatEntity(player, breakthrough);
  expect(build).toHaveBeenCalledTimes(2);
  expect(preview).toEqual({ stats: full.stats, buffs: full.buffs });
});

it('keeps tooltip variables identical without resolving unused stance techniques', () => {
  const player = makePlayer();
  const breakthrough: BreakthroughState = { previous: {} };
  const buildTechnique = vi.spyOn(techniqueBuilder, 'techniqueFromKnown');
  const tooltip = createPlayerCombatTooltipEntity(player, breakthrough);
  const variables = getVariablesFromEntity(tooltip).asRecord();
  expect(buildTechnique).not.toHaveBeenCalled();
  const full = createPlayerCombatEntity(player, breakthrough);
  expect(variables).toEqual(getVariablesFromEntity(full).asRecord());
  expect(tooltip.stats).toEqual(full.stats);
  expect(tooltip.buffs).toEqual(full.buffs);
  expect(tooltip.stance).toEqual(full.stance);
  expect(tooltip.stances).toEqual(full.stances);
});

it('keeps full stances available and writable to mod stat hooks', () => {
  const removeHook = modHooksRegistry.registerOnCreatePlayerCombatEntity((_player, entity) => {
    expect(entity.stance.techniques[0].name).toBe('Advancing Fist');
    expect(entity.stances).toBe(entity.stances);
    if (!entity.stances) throw new Error('Player stances are missing');
    entity.stats.power += entity.stances[1].techniques[0].enhancement ?? 0;
    entity.stance = { name: 'Override', techniques: [] };
    entity.stances = [entity.stance];
    expect(entity.stances[0].name).toBe('Override');
    entity.stats.maxhp += entity.stances.length;
    return entity;
  });
  try {
    const player = makePlayer();
    const breakthrough: BreakthroughState = { previous: {} };
    const preview = createPlayerCombatPreview(player, breakthrough);
    const full = createPlayerCombatEntity(player, breakthrough);
    expect(preview).toEqual({ stats: full.stats, buffs: full.buffs });
  } finally {
    removeHook();
  }
});

it('resolves both live skeletons when a dynamic breakthrough reads them', () => {
  const definition: Breakthrough = {
    name: 'Preview regression',
    description: '',
    physicalStats: {},
    socialStats: {},
    requirements: [],
    totalRequirements: 0,
    getNumDone: () => 0,
    dynamicStats: ({ combatEntity, craftingEntity }) => {
      expect(combatEntity.stance.techniques[0].name).toBe('Advancing Fist');
      expect(combatEntity.stances).toHaveLength(2);
      expect(craftingEntity.realm).toBe('pillarCreation');
      return { physicalStats: {}, socialStats: {} };
    },
  };
  breakthroughMap.bodyForging.push(definition);
  try {
    const player = makePlayer();
    const breakthrough: BreakthroughState = { previous: { bodyForging: definition } };
    const preview = createPlayerCombatPreview(player, breakthrough);
    const full = createPlayerCombatEntity(player, breakthrough);
    expect(preview).toEqual({ stats: full.stats, buffs: full.buffs });
    createPlayerCraftingEntity(player, breakthrough);
  } finally {
    breakthroughMap.bodyForging.splice(breakthroughMap.bodyForging.indexOf(definition), 1);
  }
});

it('does not build a combat skeleton for an ordinary crafting stat query', () => {
  const buildCombat = vi.spyOn(skeletons, 'buildCombatEntitySkeleton');
  createPlayerCraftingEntity(makePlayer(), { previous: {} });
  expect(buildCombat).not.toHaveBeenCalled();
});

it('returns plain preview data from an Immer reducer without retaining revoked drafts', () => {
  const state = initialState();
  let preview: ReturnType<typeof createPlayerCombatPreview> | undefined;
  createNextState(state, (draft) => {
    draft.player.player = makePlayer();
    preview = createPlayerCombatPreview(draft.player.player, draft.breakthrough);
  });
  expect(preview).toBeDefined();
  expect(() => JSON.stringify(preview)).not.toThrow();
  expect(Object.keys(preview ?? {})).toEqual(['stats', 'buffs']);
});
