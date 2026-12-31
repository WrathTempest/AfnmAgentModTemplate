import { describe, expect, test } from 'vitest';
import { cloneDeep } from 'lodash';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { bloodreignSeal, bloodreignSealPlus, bloodreignSealS } from './bloodreignSeal';
import type { CombatEntity } from '../../../types/entity';

// Regression for issue #7663: the Alchemical / Inscription harmony bonuses are
// applied at runtime (applyHarmonyAugment mutates the buff amounts), but the
// Bloodreign Seal tooltip rendered from the same buff did not reflect them.
//
// The bonus-per-10-Blood-Corruption amount carries a `floor(BC/10)` eqn so the
// runtime gain scales with the player's BC stacks. In the tooltip context the
// player's BC variable is 0 (no combat in progress), so the eqn multiplied the
// displayed amount by 0 and hid the harmony entirely. Removing the eqn for the
// tooltip (matching the fix for issue #7373) lets the harmony-augmented value
// shine through.

const variables = {
  power: 100,
  artefactpower: 100,
  maxhp: 1000,
  maxbarrier: 0,
  maxtoxicity: 100,
};

const makeEntity = (): CombatEntity =>
  ({
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: variables,
    buffs: [],
  }) as unknown as CombatEntity;

describe('Bloodreign Seal S tooltip (issue #7663)', () => {
  test('Alchemical Arts harmony applies +5 per 10 Blood Corruption at quality 24', () => {
    const augmented = cloneDeep(bloodreignSealS);
    augmented.harmonyAugment = { type: 'alchemical', quality: 24 };
    applyHarmonyAugment(augmented);

    const buff = augmented.buffs[0].buff;
    const tooltip = getBuffTooltipString(buff, { entity: makeEntity() }).tooltip;

    // The tooltip template uses {roundStart.[1].amount} for the bonus per 10
    // Blood Corruption. With 24★ the Alchemical step (1 * floor(24/8)) adds 3
    // to the base value of 2, so the displayed amount is 5.
    expect(tooltip).toContain('tooltip-num">5</span>');
    // The "0 stacks per 10 stacks" reading must not appear anywhere.
    expect(tooltip).not.toMatch(
      /tooltip-num">0<\/span>\s+stacks?\s+per <span class="tooltip-num">10<\/span>/,
    );
  });

  test('Inscription harmony applies +9 per round at quality 12', () => {
    const augmented = cloneDeep(bloodreignSealS);
    augmented.harmonyAugment = { type: 'inscription', quality: 12 };
    applyHarmonyAugment(augmented);

    const buff = augmented.buffs[0].buff;
    const tooltip = getBuffTooltipString(buff, { entity: makeEntity() }).tooltip;

    // {roundStart.[0].amount} is the per-round Blood Reinforcement grant.
    // With 12★ Inscription step (3 * floor(12/4)) adds 3 to the base value of
    // 6, so the displayed amount is 9.
    expect(tooltip).toContain('tooltip-num">9</span>');
  });

  test('base Bloodreign Seal shows base values with no harmony applied', () => {
    const tooltip = getBuffTooltipString(bloodreignSeal.buffs[0].buff, {
      entity: makeEntity(),
    }).tooltip;
    // {roundStart.[0].amount} = 4 base, {roundStart.[1].amount} = 2 base.
    expect(tooltip).toContain('tooltip-num">4</span>');
    expect(tooltip).toContain('tooltip-num">2</span>');
  });

  test('Plus Bloodreign Seal shows base values with no harmony applied', () => {
    const tooltip = getBuffTooltipString(bloodreignSealPlus.buffs[0].buff, {
      entity: makeEntity(),
    }).tooltip;
    // {roundStart.[0].amount} = 5 base, {roundStart.[1].amount} = 2 base.
    expect(tooltip).toContain('tooltip-num">5</span>');
    expect(tooltip).toContain('tooltip-num">2</span>');
  });

  test('S Bloodreign Seal shows base values with no harmony applied', () => {
    const tooltip = getBuffTooltipString(bloodreignSealS.buffs[0].buff, {
      entity: makeEntity(),
    }).tooltip;
    // {roundStart.[0].amount} = 6 base, {roundStart.[1].amount} = 2 base.
    expect(tooltip).toContain('tooltip-num">6</span>');
    expect(tooltip).toContain('tooltip-num">2</span>');
  });
});
