import { getActivityMasteryTooltipString } from './getActivityMasteryTooltipString';
import { describe, expect, it } from 'vitest';
import dualCultivationReducer, {
  initDualCultivation,
  executeTechnique,
} from '../store/slices/dualCultivationSlice';
import { realms, Realm } from '../types/realm';
import { rollMasteries } from './masteryUtils';
import { carefulInvestment } from '../data/auction/abilities/carefulInvestment';
import { riskyGamble } from '../data/auction/abilities/riskyGamble';
import { knowTheMarket } from '../data/auction/abilities/knowTheMarket';
import { auctionAbilities } from '../data/auction/abilities/auctionAbilities';
import { dualCultivationTechniques } from '../data/dualCultivation/dualCultivationTechniques';
import { passionateKisses, inflameDesire } from '../data/dualCultivation/passionate';
import { stokeInterest } from '../data/auction/abilities/stokeInterest';
import { sowDoubt } from '../data/auction/abilities/sowDoubt';
import playerReducer, {
  setActivityMasteries,
  toggleMasteryLock,
} from '../store/slices/playerSlice';
import { rarities } from '../types/rarity';
import {
  ActivityTechnique,
  resolveActivityMastery,
  activityKey,
  activityMasteries,
  activityPool,
  masteredAuctionAbility,
  masteredIntimateTechnique,
  rollAuctionBonuses,
  unlockedActivitySlots,
} from './activityMastery';

function pick(technique: ActivityTechnique, realm: Realm, name: string) {
  return resolveActivityMastery(technique, { name, tier: 'empowered' }, realms.indexOf(realm) - 1);
}

describe('auction and intimate mastery', () => {
  it('offers unconditional five-turn buffs at Pillar Creation', () => {
    const text = (name: string) =>
      getActivityMasteryTooltipString(
        pick(inflameDesire, 'pillarCreation', name),
        inflameDesire,
      ).replace(/<[^>]*>/g, '');
    expect(text('cadence')).toBe('Reduce Energy costs by 3% for 5 turns.');
    expect(text('passion')).toBe('Increase Satisfaction gains by 3% for 5 turns.');
  });
  it('rolls and resolves each realm for every technique', () => {
    for (const technique of [...auctionAbilities, ...dualCultivationTechniques]) {
      const rolls = rollMasteries(
        realms.length - 1,
        (r) => activityPool(technique, r),
        'soulAscension',
      );
      expect(rolls.map((m) => m.realm)).toEqual(realms.slice(1));
      for (const [i, roll] of rolls.entries()) {
        const pool = activityPool(technique, roll.realm);
        for (const tier of rarities) {
          expect(Object.values(pool).filter((map) => map[tier]).length).toBeGreaterThanOrEqual(2);
        }
        const entry = resolveActivityMastery(
          technique,
          { name: roll.masteryName, tier: roll.rarity },
          i,
        );
        expect(entry.mastery).toEqual(roll.rarityMap[roll.rarity]);
        expect(getActivityMasteryTooltipString(entry, technique)).not.toMatch(
          /undefined|NaN|\{[^}]+\}/,
        );
      }
    }
  });
  it('registers keyed technique upgrades only at Core Formation', () => {
    for (const technique of [...auctionAbilities, ...dualCultivationTechniques]) {
      const upgrades = Object.entries(technique.upgradeMasteries ?? {});
      expect(upgrades.length).toBeGreaterThan(0);
      for (const [key, map] of upgrades) {
        expect(
          technique.effects.some(
            (effect) =>
              ('upgradeKey' in effect && effect.upgradeKey === key) ||
              (effect.kind === 'resource' && effect.extraStackChance?.upgradeKey === key),
          ),
        ).toBe(true);
        for (const realm of realms.slice(1)) {
          const pool = activityPool(technique, realm);
          expect(pool[key] === map).toBe(realm === 'coreFormation');
        }
        expect(map.empowered).toMatchObject({ kind: 'upgrade', upgradeKey: key });
      }
    }
  });
  it('resolves the same name by slot and applies only the matching effect', () => {
    const base = pick(passionateKisses, 'bodyForging', 'satisfaction');
    const upgrade = pick(passionateKisses, 'coreFormation', 'satisfaction');
    expect(base.mastery?.kind).toBe('satisfaction');
    expect(upgrade.mastery?.kind).toBe('upgrade');
    expect(masteredIntimateTechnique(passionateKisses, [base, upgrade]).effects[0].amount).toBe(11);
    const result = masteredIntimateTechnique(passionateKisses, [base, upgrade], () => 0);
    expect(result.effects[0].amount).toBe(12);
    expect(result.effects.slice(1)).toEqual(passionateKisses.effects.slice(1));
    expect(passionateKisses.effects[0].amount).toBe(10);
    expect(activityPool(inflameDesire, 'bodyForging')).not.toHaveProperty('satisfaction');
  });
  it('upgrades auction resources on the correct use', () => {
    for (const ability of [carefulInvestment, riskyGamble]) {
      const upgrade = pick(
        ability,
        'coreFormation',
        Object.keys(ability.upgradeMasteries ?? {})[0],
      );
      expect(masteredAuctionAbility(ability, [upgrade]).effects).toEqual(ability.effects);
      expect(masteredAuctionAbility(ability, [upgrade], () => 0).effects[0]).toMatchObject({
        amount: 2,
      });
      expect(masteredAuctionAbility(ability, [upgrade], () => 0.99).effects[0]).toMatchObject({
        amount: 1,
      });
    }
    expect(
      masteredAuctionAbility(knowTheMarket, [pick(knowTheMarket, 'coreFormation', 'knowTheMarket')])
        .effects[0],
    ).toMatchObject({ amount: 7 });
  });
  it('rolls independent bonuses only on execution', () => {
    const bonuses = [
      pick(sowDoubt, 'bodyForging', 'spender'),
      pick(sowDoubt, 'qiCondensation', 'doubleRefund'),
    ];
    expect(rollAuctionBonuses(bonuses, () => 0)).toEqual({ refund: 2, spender: 1 });
    expect(rollAuctionBonuses(bonuses, () => 0.99)).toEqual({ refund: 0, spender: 0 });
  });
  it('limits extra resources to one native Core Formation upgrade and never gates chance on resources', () => {
    for (const technique of dualCultivationTechniques) {
      const masteries = realms
        .slice(1)
        .flatMap((realm, index) =>
          Object.keys(activityPool(technique, realm)).map((name) =>
            resolveActivityMastery(technique, { name, tier: 'transcendent' }, index),
          ),
        );
      for (const entry of masteries) {
        const line = getActivityMasteryTooltipString(entry, technique);
        expect(line).not.toMatch(/if you|with no|at least|undefined|NaN/i);
      }
      const result = masteredIntimateTechnique(technique, masteries, () => 0);
      expect(result.effects.map((e) => e.kind)).toEqual(technique.effects.map((e) => e.kind));
      const delta = result.effects.reduce(
        (sum, e, i) =>
          sum + (e.kind === 'satisfaction' ? 0 : e.amount - technique.effects[i].amount),
        0,
      );
      expect(delta).toBeLessThanOrEqual(1);
      const noRoll = masteredIntimateTechnique(technique, masteries, () => 0.99);
      expect(noRoll.effects).toEqual(masteredIntimateTechnique(technique, masteries).effects);
    }
  });
  it('uses short buffs this turn and next, and never refreshes an active five-turn buff', () => {
    let state = dualCultivationReducer(
      undefined,
      initDualCultivation({ character: 'test', traits: [] }),
    );
    const buffs = [
      pick(inflameDesire, 'meridianOpening', 'warmth'),
      pick(inflameDesire, 'pillarCreation', 'cadence'),
    ];
    for (let i = 0; i < 5; i++) {
      const base = i % 2 === 0 ? inflameDesire : passionateKisses;
      const action = masteredIntimateTechnique(
        base,
        i === 0 ? buffs : i === 2 ? [buffs[1]] : [],
        () => 0,
        state.progressState?.masteryBuffs,
      );
      expect(action.energyCost).toBe(base.energyCost - 1);
      if (i === 1) expect(action.effects[0].amount).toBe(11);
      if (i === 3) expect(action.effects[0].amount).toBe(10);
      state = dualCultivationReducer(state, executeTechnique(action));
    }
    expect(state.progressState?.masteryBuffs).toEqual([]);
  });
  it('rolls Qi Condensation without checking resources or changing previews', () => {
    const rolls = [pick(inflameDesire, 'qiCondensation', 'rhythm')];
    expect(masteredIntimateTechnique(inflameDesire, rolls).energyRefund).toBe(0);
    expect(masteredIntimateTechnique(inflameDesire, rolls, () => 0).energyRefund).toBe(1);
    expect(masteredIntimateTechnique(inflameDesire, rolls, () => 0.99).energyRefund).toBe(0);
  });
  it('preserves separate rolls and locks through serialization and realm overrides', () => {
    const key = activityKey(stokeInterest);
    const state = playerReducer(
      undefined,
      setActivityMasteries({
        key,
        masteries: [
          { name: 'spender', tier: 'empowered' },
          { name: 'reserve', tier: 'mundane' },
        ],
      }),
    );
    const { player } = playerReducer(state, toggleMasteryLock({ techniqueName: key, index: 1 }));
    const saved: typeof player = JSON.parse(JSON.stringify(player));
    expect(saved.lockedMasteries?.[key]?.[1]).toBe(true);
    expect(
      activityMasteries({ ...saved, realmOverride: 'bodyForging' }, stokeInterest),
    ).toHaveLength(1);
    expect(
      activityMasteries({ ...saved, realmOverride: 'meridianOpening' }, stokeInterest).map(
        ({ name, tier }) => ({ name, tier }),
      ),
    ).toEqual(saved.activityMasteries?.[key]);
    expect(activityMasteries(saved, sowDoubt)).toEqual([]);
    expect(unlockedActivitySlots('soulAscension')).toEqual(realms.slice(1));
  });
  it('strengthens desire in both directions without altering definitions', () => {
    for (const technique of [sowDoubt, stokeInterest]) {
      const base = technique.effects.find((e) => e.kind === 'desire')?.desireChange ?? 0;
      const actual = masteredAuctionAbility(technique, [
        pick(
          technique,
          'coreFormation',
          technique === stokeInterest ? 'increaseDesire' : 'reduceDesire',
        ),
      ]);
      expect(actual.effects[0]).toMatchObject({ desireChange: base + Math.sign(base) * 3 });
      expect(technique.effects[0]).toMatchObject({ desireChange: base });
    }
  });
});
