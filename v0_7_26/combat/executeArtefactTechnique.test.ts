/**
 * Regression tests for issue #7679 (follow-up to #7649): the artefact technique
 * damage log line previously folded `artefactPowerMult[realm]` into the displayed
 * artefactpower value, hiding the per-realm multiplier. These tests pin down
 * the `base_artefactpower` / `artefactrealmrealmmult` stashing in
 * `executeArtefactTechnique` and the corresponding log breakdown that
 * surfaces the realm multiplier explicitly.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeArtefactTechnique } from './executeTechnique';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import type { CombatEntity, CombatArtefact } from '../types/entity';
import type { ArtefactTechnique } from '../types/item';
import type { CurrentCombatState } from '../types/combat';
import { combatStatistics, type CombatStatsMap } from '../types/stat';
import { artefactPowerMult } from '../util/getExpectedPlayerPower';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (overrideStats: Partial<CombatStatsMap> = {}): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'meridianOpening',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 0, artefactpower: 16082, ...overrideStats },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

/**
 * Minimal artefact technique: a single damage effect that scales as
 * `0.3 * artefactpower`, the exact shape used by Calamity Shard's surge strike.
 * Equipped on a meridianOpening-realm artefact so we can lock in the matching
 * `artefactPowerMult` value.
 */
const damageTechnique: ArtefactTechnique = {
  icon: '',
  tooltip: 'Deal {[0].amount} damage.',
  effects: [
    { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower', upgradeKey: 'damage' } },
  ],
};

const artefactForRealm = (): CombatArtefact =>
  ({
    kind: 'artefact',
    name: 'Test Artefact',
    description: 'Test',
    icon: '',
    rarity: 'empowered',
    realm: 'meridianOpening',
    techniques: [damageTechnique],
    buffs: [],
    animations: [],
  }) as unknown as CombatArtefact;

interface TranslatableShape {
  _translatable: true;
  key: string;
  variables?: Record<string, unknown>;
}

const isTranslatable = (v: unknown): v is TranslatableShape =>
  typeof v === 'object' && v !== null && (v as { _translatable?: boolean })._translatable === true;

/**
 * Walk a Translatable (TranslatableString or TranslatablePlural) and yield
 * every nested TranslatableString we find. Needed because `logScalingBreakdown`
 * wraps its segments in `trConcat`, which produces a top-level template whose
 * variables hold the real breakdown entries.
 */
const collectTranslatables = (root: unknown): TranslatableShape[] => {
  const out: TranslatableShape[] = [];
  const visit = (node: unknown): void => {
    if (typeof node === 'string') return;
    if (!isTranslatable(node)) return;
    out.push(node);
    const vars = node.variables ?? {};
    for (const v of Object.values(vars)) {
      visit(v);
    }
  };
  visit(root);
  return out;
};

/**
 * From every combat-log entry, collect all nested Translatables. The
 * breakdown we care about (artefactpower with pre/mult) lives inside a
 * `trConcat([...])` whose nested entry has `pre` and `mult` variables.
 */
const findArtefactpowerBreakdown = (
  log: CurrentCombatState['combatLog'],
): TranslatableShape | undefined => {
  for (const entry of log) {
    const all = collectTranslatables(entry.message);
    for (const t of all) {
      const vars = t.variables ?? {};
      if ('pre' in vars && 'mult' in vars && 'res' in vars) {
        return t;
      }
    }
  }
  return undefined;
};

describe('executeArtefactTechnique: combat log surfaces realm multiplier', () => {
  it('emits a damage breakdown that exposes pre-mult artefactpower and realm mult', () => {
    const player = makeEntity({ artefactpower: 16082 });
    const enemy = makeEntity({ hp: 9999, maxhp: 9999 });
    const combatState = makeCombatState(player, enemy);
    const artefact = artefactForRealm();

    executeArtefactTechnique(damageTechnique, artefact, player, enemy, combatState, 'combat.test');

    const breakdown = findArtefactpowerBreakdown(combatState.combatLog);
    expect(breakdown).toBeDefined();

    // The damage log line should reference the pre-mult artefactpower value
    // (16082) and the meridianOpening realm multiplier, not the post-mult
    // product alone.
    const realmMult = artefactPowerMult['meridianOpening'];
    const vars = breakdown!.variables ?? {};
    const preVar = String(vars.pre);
    const multVar = vars.mult;

    expect(preVar).toContain('16,082');

    // The realm multiplier should appear in the breakdown. The exact rendered
    // string depends on formatNumber's small-number rounding (e.g. 1.97 may
    // display as "2"); assert that the rendered mult encodes the same real
    // value as artefactPowerMult (rounded for display).
    const expectedRendered = Math.round(realmMult * 100) / 100;
    expect(Number(multVar)).toBeCloseTo(expectedRendered, 1);

    // The template uses the placeholder {stat}; the actual `stat` value in
    // the variables is "artefactpower" so it is clear which stat the line
    // refers to.
    expect(String(breakdown!.variables?.stat ?? '')).toBe('artefactpower');
  });

  it('does NOT collapse the realm multiplier into the displayed artefactpower number', () => {
    const player = makeEntity({ artefactpower: 16082 });
    const enemy = makeEntity({ hp: 9999, maxhp: 9999 });
    const combatState = makeCombatState(player, enemy);
    const artefact = artefactForRealm();

    executeArtefactTechnique(damageTechnique, artefact, player, enemy, combatState, 'combat.test');

    const breakdown = findArtefactpowerBreakdown(combatState.combatLog);
    expect(breakdown).toBeDefined();

    // The displayed `val` slot from the legacy template held the full
    // post-mult artefactpower value. In the new line there is no `val`
    // slot; instead we have separate `pre` and `mult` so the realm
    // multiplier is no longer folded into a single number.
    const vars = breakdown!.variables ?? {};
    expect('val' in vars).toBe(false);
  });
});
