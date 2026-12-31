import { describe, it, expect } from 'vitest';

import { evaluateScaling } from './evaluateScaling';
import { calculateStructuralHash } from './combatEntityHash';
import type { Scaling } from '../types/stat';
import type { CombatArtefact, CombatEntity } from '../types/entity';

/**
 * Combat reads authored game data that may be frozen, and must never write to it.
 *
 * Technique and item definitions are module singletons. Redux Toolkit runs immer,
 * which deep-freezes anything placed in store state, so once a definition has been
 * through the store every later read sees a frozen object. A perf cache lazily
 * assigned onto one then throws "Cannot add property X, object is not extensible"
 * and takes the fight down. Even without the freeze, the value would leak across
 * fights and saves, because the object is shared.
 *
 * This has happened twice while optimising: `Buff._symbols` and `Scaling._statId`,
 * both added as memoisation for symbol interning, and the second reached players.
 * Neither was caught by the lag profiler, which runs production flags with no Redux
 * at all, so the gap is structural rather than bad luck. Per-object caches belong
 * in a WeakMap keyed by the object.
 */
describe('combat evaluation does not mutate frozen game data', () => {
  it('evaluates a frozen Scaling without writing to it', () => {
    const scaling = Object.freeze({ value: 2, stat: 'power' }) as Scaling;

    expect(() => evaluateScaling(scaling, { power: 10 }, 5)).not.toThrow();
    expect(Object.keys(scaling)).toEqual(['value', 'stat']);
  });

  it('evaluates a frozen Scaling with an equation and a max without writing to it', () => {
    const scaling = Object.freeze({
      value: 1,
      stat: 'power',
      eqn: 'stacks * 2',
      max: Object.freeze({ value: 50 }),
    }) as Scaling;

    expect(() => evaluateScaling(scaling, { power: 10, stacks: 3 }, 5)).not.toThrow();
    expect(Object.keys(scaling).sort()).toEqual(['eqn', 'max', 'stat', 'value']);
  });

  it('hashes an entity whose artefacts are frozen without writing to them', () => {
    const artefact = Object.freeze({
      kind: 'artefact',
      name: 'Frozen Blade',
      techniques: Object.freeze([Object.freeze({ icon: 'i.png', tooltip: 'tip' })]),
      animations: Object.freeze([]),
    }) as unknown as CombatArtefact;

    const entity = {
      entityType: 'Enemy',
      image: '',
      realm: 'qiCondensation',
      stats: { hp: 10, maxhp: 10 },
      buffs: [],
      artefacts: [artefact],
    } as unknown as CombatEntity;

    expect(() => calculateStructuralHash(entity)).not.toThrow();
    expect(Object.keys(artefact).sort()).toEqual(['animations', 'kind', 'name', 'techniques']);
  });
});
