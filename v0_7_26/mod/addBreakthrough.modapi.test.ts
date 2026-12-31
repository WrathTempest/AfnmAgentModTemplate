import { describe, expect, it } from 'vitest';

import type { Breakthrough, RequirementArgs } from '../types/breakthrough';
import {
  assertCanRegisterBreakthroughForRealm,
  ensureBreakthroughProgress,
} from './breakthroughRegistration';
import { rootReducer } from '../store';
import { createPlayerCombatEntity } from '../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../util/createPlayerCraftingEntity';

describe('modapi.addBreakthrough realm guard (issue #10681)', () => {
  it('throws when a mod tries to add a qiCondensation breakthrough', () => {
    expect(() => assertCanRegisterBreakthroughForRealm('qiCondensation')).toThrow();
  });

  it('does not throw for any other realm', () => {
    const otherRealms = [
      'mundane',
      'bodyForging',
      'meridianOpening',
      'coreFormation',
      'pillarCreation',
      'lifeFlourishing',
      'worldShaping',
      'innerGenesis',
      'soulAscension',
    ] as const;

    for (const realm of otherRealms) {
      expect(() => assertCanRegisterBreakthroughForRealm(realm)).not.toThrow();
    }
  });
});

describe('modapi.addBreakthrough progress compatibility', () => {
  it('adds a requirement-based callback to legacy definitions in place', () => {
    const legacyDefinition: Partial<Pick<Breakthrough, 'getNumDone' | 'requirements'>> = {
      requirements: [() => ({ done: true, preview: null }), () => ({ done: false, preview: null })],
    };

    ensureBreakthroughProgress(legacyDefinition);

    expect(typeof legacyDefinition.getNumDone).toBe('function');
    if (typeof legacyDefinition.getNumDone !== 'function') {
      throw new Error('Expected a progress callback for the legacy definition');
    }

    const state = rootReducer(undefined, { type: '@@INIT' });
    const args: RequirementArgs = {
      player: state.player.player,
      combatEntity: createPlayerCombatEntity(state.player.player, state.breakthrough),
      craftingEntity: createPlayerCraftingEntity(state.player.player, state.breakthrough),
      breakthrough: state.breakthrough,
    };
    expect(legacyDefinition.getNumDone(args)).toBe(1);
  });

  it('keeps a mod-defined progress callback', () => {
    const getNumDone = () => 3;
    const definition = { getNumDone };

    ensureBreakthroughProgress(definition);

    expect(definition.getNumDone).toBe(getNumDone);
  });
});
