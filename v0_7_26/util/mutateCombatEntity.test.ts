/**
 * The only sanctioned mutation path, and the invalidation it owes every caller.
 *
 * Case numbers match `self_test` in
 * `rust/combat-sim/src/util/mutate_combat_entity.rs`.
 *
 * The two branches genuinely differ on ONE case: DEV re-clones the buff array to
 * catch unsanctioned writes, so it always drops the buff index, while PROD keeps it
 * across a resource-only mutation. The sim mirrors PROD, which is what ships. Case
 * 7 asserts both, so neither branch can drift unnoticed.
 */
import { describe, expect, it } from 'vitest';
import { mutateCombatEntity, mutateCombatResources } from './mutateCombatEntity';
import { createPreTriggerSnapshot } from '../combat/effects/preTriggerSnapshot';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';
import type { CombatEntity } from '../types/entity';
import type { Buff } from '../types/buff';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeBuff = (name: string, stacks: number): Buff => ({
  name,
  icon: 'icon',
  canStack: true,
  stats: undefined,
  stacks,
});

const makeEntity = (buffs: Buff[] = []): CombatEntity => ({
  entityType: 'Player',
  image: 'img',
  realm: 'mundane',
  realmProgress: 'Early',
  stats: { ...zeroStats(), hp: 100, power: 10 },
  stance: { name: '', techniques: [] },
  stanceRotationIndex: 0,
  stanceRotation: [],
  usedOverrides: [],
  usedPills: [],
  buffs,
  artefacts: [],
  messages: [],
  animations: [],
  renderScale: 1,
  effectTracking: {},
});

/** Seeds every derived cache so its clearing is observable. */
const seedCaches = (e: CombatEntity): void => {
  e._cachedHash = 'stale';
  e._structuralHash = 'stale';
  e._preTriggerSnapshot = {} as CombatEntity['_preTriggerSnapshot'];
  e._buffIndexes = {} as CombatEntity['_buffIndexes'];
};

describe('mutateCombatEntity', () => {
  it('runs the recipe (case 1)', () => {
    const e = makeEntity();
    mutateCombatEntity(e, (x) => {
      x.stats.hp = 40;
    });
    expect(e.stats.hp).toBe(40);
  });

  it('advances the stat stamp, even when the recipe changes nothing (cases 2, 3)', () => {
    const e = makeEntity();
    const before = e._statStamp ?? 0;
    mutateCombatEntity(e, () => {});
    expect((e._statStamp ?? 0) - before).toBe(1);
    mutateCombatEntity(e, () => {});
    expect((e._statStamp ?? 0) - before).toBe(2);
  });

  it('reuses trigger counts across damage and refreshes them after a stack change', () => {
    const e = makeEntity([makeBuff('Rot', 3)]);
    const before = createPreTriggerSnapshot(e);
    const counts = e._preTriggerSnapshot;
    mutateCombatResources(e, (stats) => {
      stats.hp -= 10;
    });
    expect(e._preTriggerSnapshot).toBe(counts);
    mutateCombatEntity(e, (actor) => {
      actor.buffs[0].stacks++;
    });
    expect(createPreTriggerSnapshot(e).get('Rot')).toBe(4);
    expect(before.get('Rot')).toBe(3);
  });

  it('clears the hashes and the pre-trigger snapshot (cases 4, 5, 6)', () => {
    const e = makeEntity();
    seedCaches(e);
    mutateCombatEntity(e, (x) => {
      x.stats.hp = 40;
    });
    expect(e._cachedHash).toBeUndefined();
    expect(e._structuralHash).toBeUndefined();
    expect(e._preTriggerSnapshot).toBeUndefined();
  });

  it('keeps the buff index across a resource-only mutation, in PROD (case 7)', () => {
    // The hot per-hit case: rebuilding a ~60-buff index for an hp change was the
    // single hottest function in combat, so PROD keeps it. DEV cannot: it reclones
    // the buff array to catch unsanctioned writes, which invalidates the index.
    const e = makeEntity([makeBuff('Rot', 1)]);
    seedCaches(e);
    mutateCombatEntity(e, (x) => {
      x.stats.hp = 40;
    });
    if (import.meta.env.DEV) {
      expect(e._buffIndexes).toBeUndefined();
    } else {
      expect(e._buffIndexes).toBeDefined();
    }
  });

  it('clears the buff index when the buff SET changes (cases 8, 9)', () => {
    const added = makeEntity([makeBuff('Rot', 1)]);
    seedCaches(added);
    mutateCombatEntity(added, (x) => {
      x.buffs.push(makeBuff('Frail', 1));
    });
    expect(added._buffIndexes).toBeUndefined();

    const removed = makeEntity([makeBuff('Rot', 1), makeBuff('Frail', 1)]);
    seedCaches(removed);
    mutateCombatEntity(removed, (x) => {
      x.buffs.splice(0, 1);
    });
    expect(removed._buffIndexes).toBeUndefined();
  });

  it('clears the buff index on request when the length did not change (case 10)', () => {
    // createBuff's at-capacity eviction removes one and pushes one, so the length
    // is unchanged and only the explicit flag can see it.
    const e = makeEntity([makeBuff('Rot', 1)]);
    seedCaches(e);
    mutateCombatEntity(
      e,
      (x) => {
        x.buffs.splice(0, 1);
        x.buffs.push(makeBuff('Frail', 1));
      },
      true,
    );
    expect(e._buffIndexes).toBeUndefined();
  });
});
