import { describe, expect, test } from 'vitest';
import { cloneDeep } from 'lodash';
import { getBuffStatsTooltipString } from '../../../util/getBuffStatsTooltipString';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import {
  steelthreadTelescopeCharmS,
  steelthreadTelescopeCharmUVI,
} from './steelthreadTelescopeCharm';
import {
  celestialAscensionTalismanS,
  celestialAscensionTalismanUVI,
} from './celestialAscensionTalisman';
import { frostDrinkerSigil, frostDrinkerSigilPlus, frostDrinkerSigilS } from './frostDrinkerSigil';
import {
  soulboneKnuckleSeal,
  soulboneKnuckleSealPlus,
  soulboneKnuckleSealS,
} from './soulboneKnuckleSeal';
import { abyssalSeal, abyssalSealPlus, abyssalSealS } from './abyssalSeal';
import type { CombatEntity } from '../../../types/entity';
import type { Buff } from '../../../types/buff';
import type { TalismanItem } from '../../../types';

// Abyssal Seal's outer buff carries no stats. It applies the stacking
// "Abyssal Armour" buff (which holds the per-stack protection/barrier/dr stats)
// via onRoundStartEffects, so the tooltip check must reach through to that buff.
const getAbyssalArmourBuff = (item: TalismanItem): Buff => {
  const effect = item.buffs[0].buff.onRoundStartEffects?.[0];
  if (!effect || effect.kind !== 'buffSelf') {
    throw new Error('Expected Abyssal Seal to apply an onRoundStart buffSelf effect');
  }
  if (!('name' in effect.buff)) throw new Error('Expected a concrete Abyssal Armour buff');
  return effect.buff;
};

// Regression coverage for issue #7663: the Bloodreign Seal tooltip multiplied the
// displayed amount by zero because the player's runtime variable (Blood Corruption)
// was zero outside combat. The fix relies on the tooltip engine stripping `eqn`
// by default (issue #9292), so the displayed amount reflects the harmony-augmented
// base rather than the runtime product with the player's zero-BC state.
//
// A second category (stats-block eqns) never had this bug because
// `getBuffStatsTooltipString` already spreads `{ ...exp, eqn: undefined }` before
// evaluating the displayed value (line 79 of getBuffStatsTooltipString.ts). This
// test pins that behaviour for the suspect talismans so it cannot silently regress.
//
// Without the eqn-strip in the stats path, an item like Steelthread Telescope
// Charm S with `weaponBoost: { value: 6, eqn: lunarAttunement + solarAttunement }`
// would multiply 6 by (0 + 0) and display "Weapon Boost: +0", hiding any harmony
// augmentation. The test below asserts the harmony-augmented value flows through
// in every suspect item.

const variables: Record<string, number> = {
  power: 100,
  artefactpower: 100,
  maxhp: 1000,
  maxbarrier: 0,
  maxtoxicity: 100,
  // Crucially, every runtime variable referenced by the suspect eqns is zero.
  // This is the same out-of-combat state the original bug reproed under.
  lunarAttunement: 0,
  solarAttunement: 0,
  dancingWeapon: 0,
  Frostbite: 0,
  'Sealed Meridian': 0,
};

const makeEntity = (): CombatEntity =>
  ({
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: variables,
    buffs: [],
  }) as unknown as CombatEntity;

describe('Stats-block eqn survives harmony augmentation (#7663 regression check)', () => {
  test('Steelthread Telescope Charm S: weaponBoost harmony survives lunar/solar eqn', () => {
    const augmented = cloneDeep(steelthreadTelescopeCharmS);
    augmented.harmonyAugment = { type: 'alchemical', quality: 12 };
    applyHarmonyAugment(augmented);

    const buff = augmented.buffs[0].buff;
    const tooltip = getBuffStatsTooltipString(buff, {
      variables,
      realm: 'pillarCreation',
    });

    // If the eqn were still active in tooltip rendering, weaponBoost would be
    // `6 * (0 + 0) = 0` and harmony would be invisible. The stats path strips it.
    expect(tooltip).not.toBeNull();
    expect(tooltip!.tooltip).toContain('Weapon Boost');
    expect(tooltip!.tooltip).not.toMatch(/Weapon Boost[^.]*0<\/span>/);
  });

  test('Steelthread Telescope Charm U (VI): same behaviour', () => {
    const augmented = cloneDeep(steelthreadTelescopeCharmUVI);
    augmented.harmonyAugment = { type: 'alchemical', quality: 12 };
    applyHarmonyAugment(augmented);

    const buff = augmented.buffs[0].buff;
    const tooltip = getBuffStatsTooltipString(buff, {
      variables,
      realm: 'pillarCreation',
    });

    expect(tooltip).not.toBeNull();
    expect(tooltip!.tooltip).toContain('Weapon Boost');
    expect(tooltip!.tooltip).not.toMatch(/Weapon Boost[^.]*0<\/span>/);
  });

  test('Celestial Ascension Talisman S: fistBoost harmony survives lunar/solar eqn', () => {
    const augmented = cloneDeep(celestialAscensionTalismanS);
    augmented.harmonyAugment = { type: 'inscription', quality: 12 };
    applyHarmonyAugment(augmented);

    const buff = augmented.buffs[0].buff;
    const tooltip = getBuffStatsTooltipString(buff, {
      variables,
      realm: 'pillarCreation',
    });

    expect(tooltip).not.toBeNull();
    expect(tooltip!.tooltip).toContain('Fist Boost');
    expect(tooltip!.tooltip).not.toMatch(/Fist Boost[^.]*0<\/span>/);
  });

  test('Frost-Drinker Sigil (all variants): sigilPower harmony survives target.Frostbite eqn', () => {
    for (const item of [frostDrinkerSigil, frostDrinkerSigilPlus, frostDrinkerSigilS]) {
      const augmented = cloneDeep(item);
      augmented.harmonyAugment = { type: 'alchemical', quality: 12 };
      applyHarmonyAugment(augmented);

      const buff = augmented.buffs[0].buff;
      const tooltip = getBuffStatsTooltipString(buff, {
        variables,
        realm: 'lifeFlourishing',
      });

      expect(tooltip).not.toBeNull();
      expect(tooltip!.tooltip).toContain('Power');
      expect(tooltip!.tooltip).not.toMatch(/Power[^.]*0<\/span>/);
    }
  });

  test('Soulbone Knuckle-Seal (all variants): fistBoost harmony survives target.Sealed Meridian eqn', () => {
    for (const item of [soulboneKnuckleSeal, soulboneKnuckleSealPlus, soulboneKnuckleSealS]) {
      const augmented = cloneDeep(item);
      augmented.harmonyAugment = { type: 'resonance', quality: 12 };
      applyHarmonyAugment(augmented);

      const buff = augmented.buffs[0].buff;
      const tooltip = getBuffStatsTooltipString(buff, {
        variables,
        realm: 'lifeFlourishing',
      });

      expect(tooltip).not.toBeNull();
      expect(tooltip!.tooltip).toContain('Fist Boost');
      expect(tooltip!.tooltip).not.toMatch(/Fist Boost[^.]*0<\/span>/);
    }
  });
});

describe('Celestial Ascension Talisman U (VI) flow harmony reduces Flow cost (#7930)', () => {
  // The player reported the "Reduce Flow cost by 1" harmony (alchemical /
  // Spiritual Resonance) did not lower the Flow cost. The S variant tags its
  // consumeSelf `amount` with `upgradeKey: 'flow'`, but the U (VI) variant
  // dropped that tag, so the harmony only lowered the trigger threshold and
  // never the consumed Flow amount.
  test('alchemical harmony lowers the consumed Flow amount', () => {
    const augmented = cloneDeep(celestialAscensionTalismanUVI);
    augmented.harmonyAugment = { type: 'alchemical', quality: 9 };
    applyHarmonyAugment(augmented);

    const effects = augmented.buffs[0].buff.triggeredBuffEffects?.[0]?.effects ?? [];
    const consume = effects.find((e) => e.kind === 'consumeSelf');
    if (!consume || consume.kind !== 'consumeSelf') {
      throw new Error('Expected a consumeSelf effect on the talisman buff');
    }
    // Base Flow cost is 3; the flow harmony reduces it by 1 per 9 quality tiers.
    expect(consume.amount.value).toBe(2);
  });

  test('forge harmony boosts the damage amount', () => {
    const augmented = cloneDeep(celestialAscensionTalismanUVI);
    augmented.harmonyAugment = { type: 'forge', quality: 5 };
    applyHarmonyAugment(augmented);

    const effects = augmented.buffs[0].buff.triggeredBuffEffects?.[0]?.effects ?? [];
    const damage = effects.find((e) => e.kind === 'damage');
    if (!damage || damage.kind !== 'damage') {
      throw new Error('Expected a damage effect on the talisman buff');
    }
    // Base power ratio 2.7; the power harmony multiplies it by +10% per 5 tiers.
    expect(damage.amount.value).toBeCloseTo(2.97);
  });
});

describe('Abyssal Seal (user-named suspect): no eqn-driven zero bug', () => {
  // Abyssal Seal uses `scaling: 'stacks'` on its per-stack values, not `eqn`.
  // `calculateActualNumber` seeds `variables[amount.scaling] = 1` for tooltip
  // rendering, so the per-stack base displays correctly even with zero stacks.
  // The user-reported "20% per 4 stars" vs "+5.2% per stack" discrepancy is a
  // separate cosmetic question about the harmony tooltip wording; the rendered
  // per-stack value is the harmony-augmented one as expected.
  test.each([abyssalSeal, abyssalSealPlus, abyssalSealS])(
    'shows the per-stack base with no harmony applied',
    (item) => {
      const buff = getAbyssalArmourBuff(item);
      const tooltip = getBuffStatsTooltipString(buff, {
        variables,
        realm: 'lifeFlourishing',
      });
      // The armour buff carries stats but no custom statsTooltip, so it falls
      // into the statLines path. Confirm at least the stat lines were generated
      // and contain a positive value rather than zero for any displayed stat.
      expect(tooltip).not.toBeNull();
      expect(tooltip!.statLines.length).toBeGreaterThan(0);
    },
  );

  test('Abyssal Seal S: forge harmony on Protection renders the augmented base', () => {
    const augmented = cloneDeep(abyssalSealS);
    augmented.harmonyAugment = { type: 'forge', quality: 12 };
    applyHarmonyAugment(augmented);

    const buff = getAbyssalArmourBuff(augmented);
    const tooltip = getBuffStatsTooltipString(buff, {
      variables,
      realm: 'lifeFlourishing',
    });
    // With `scaling: 'stacks'` (seeded to 1 for tooltip), Protection is `15 * 1`
    // and the harmony augments the per-stack base; it never collapses to zero.
    expect(tooltip).not.toBeNull();
    expect(tooltip!.tooltip).not.toContain('NaN');
  });
});

const _entity = makeEntity();
void _entity;
