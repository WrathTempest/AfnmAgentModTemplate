import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { statRowDiff } from '../../../components/tooltip/renderCombatStats';
import { applyBuffStatDiff } from '../../../components/tooltip/tooltipUtils';
import { getBuffStatsTooltipString } from '../../../util/getBuffStatsTooltipString';
import { endlessExpansePower } from '../../techniques/none/starObservers/starBuffs';
import { wovenRemnantSIV, wovenRemnantUV } from './wovenRemnants';

describe('Woven Remnant S (IV) resonance harmony increases Endless Expanse Power stacks (#7820)', () => {
  // The player reported that the Resonance harmony on Woven Remnant
  // ("Per 8★: Increase Endless Expanse's Power stacks by 1") does not seem to
  // apply more stacks. The resonance declaration is
  // `harmonyStacksStep('powerStacks', ...)`, and the buffSelf amount that
  // grants Endless Expanse's Power (cycle 2) on the S-tier variant is tagged
  // `upgradeKey: 'powerStacks'`. At quality 10 (one whole multiple of the 6★
  // threshold) the value should climb from 3 to 4.
  const baseItem = wovenRemnantSIV;

  type AmountWithKey = { value?: number; upgradeKey?: string };

  const getEndlessPowerAmount = (item: typeof baseItem): AmountWithKey | undefined => {
    const buff = item.buffs?.[0]?.buff;
    const effect = buff?.onRoundStartEffects?.find(
      (e) =>
        e.kind === 'buffSelf' &&
        'name' in e.buff &&
        e.buff.name === "Endless Expanse's Power",
    );
    return effect && effect.kind === 'buffSelf' ? (effect.amount as AmountWithKey) : undefined;
  };

  it('resonance harmony increments the Endless Expanse Power amount value at quality 10', () => {
    // Base value 3 + 1 stack (one whole multiple of the 6★ threshold) = 4.
    const previewQuality = 10;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'resonance', quality: previewQuality };
    applyHarmonyAugment(augmented);

    const amount = getEndlessPowerAmount(augmented);
    expect(amount?.value).toBe(4);
  });

  it('resonance harmony stacks further at higher quality (quality 16 -> +2)', () => {
    // floor(16 / 8) = 2, so the value should be 3 + 2 = 5.
    const previewQuality = 16;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'resonance', quality: previewQuality };
    applyHarmonyAugment(augmented);

    const amount = getEndlessPowerAmount(augmented);
    expect(amount?.value).toBe(5);
  });

  it('resonance harmony does not modify the Endless Expanse Power amount at quality 5', () => {
    // floor(5 / 6) = 0, so the value is unchanged at 3.
    const previewQuality = 5;

    const augmented = cloneDeep(baseItem);
    augmented.harmonyAugment = { type: 'resonance', quality: previewQuality };
    applyHarmonyAugment(augmented);

    const amount = getEndlessPowerAmount(augmented);
    expect(amount?.value).toBe(3);
  });

  it('the U variant inherits the resonance powerStacks upgrade behaviour', () => {
    // Woven Remnant U (V) is reforged from S (IV) and shares the same
    // upgradeHarmonies map. The U variant uses the S buff template so the
    // upgradeKey is present, allowing the resonance harmony to scale the
    // Endless Expanse's Power amount on the U as well.
    const uvBase = wovenRemnantUV;
    const uvEffect = uvBase.buffs?.[0]?.buff?.onRoundStartEffects?.find(
      (e) =>
        e.kind === 'buffSelf' &&
        'name' in e.buff &&
        e.buff.name === "Endless Expanse's Power",
    );
    const uvAmount =
      uvEffect && uvEffect.kind === 'buffSelf' ? (uvEffect.amount as AmountWithKey) : undefined;

    const augmented = cloneDeep(uvBase);
    augmented.harmonyAugment = { type: 'resonance', quality: 10 };
    applyHarmonyAugment(augmented);

    const augmentedEffect = augmented.buffs?.[0]?.buff?.onRoundStartEffects?.find(
      (e) =>
        e.kind === 'buffSelf' &&
        'name' in e.buff &&
        e.buff.name === "Endless Expanse's Power",
    );
    const augmentedAmount =
      augmentedEffect && augmentedEffect.kind === 'buffSelf'
        ? (augmentedEffect.amount as AmountWithKey)
        : undefined;

    // The U variant inherits the S buff template (value 3 with the
    // powerStacks upgradeKey), so at quality 10 (one multiple of the 6★
    // threshold) the value should climb from 3 to 4.
    expect(uvAmount?.value).toBe(3);
    expect(augmentedAmount?.value).toBe(4);
  });
});

describe('Woven Remnant S (IV) Sublime Bonus (#9054)', () => {
  // The player reported two errors in the Sublime Bonus UI for Woven Remnant S (IV):
  // - IP (Inscribed Patterns) harmony has "no green number" - meaning the harmony
  //   preview should show a green diff for the bonus stat but doesn't.
  // - SR (Spiritual Resonance) harmony has "broken 6* bonus" - meaning the 6★
  //   stacks bonus should add +1 stack to the cycle 2 amount but doesn't.
  //
  // These tests verify that both harmonies correctly apply their upgrades at the
  // preview-quality tier, and that the resulting stat diffs render as positive
  // (green) values in the equipment comparison tooltip.

  it('IP harmony grants Barrier Mitigation with a positive diff', () => {
    // IP grants barrierMitigation +2 per quality via its statTable. At the
    // 8-star Sublime preview quality the item gains +16% Barrier Mitigation
    // on top of its base 9%, taking the augmented item to +25%. The
    // comparison tooltip's statRowDiff must surface that gain as a "<good>"
    // ("+16%") diff so the player sees the bonus in green.
    const base = cloneDeep(wovenRemnantSIV);
    const augmented = cloneDeep(wovenRemnantSIV);
    augmented.harmonyAugment = { type: 'inscription', quality: 8 };
    applyHarmonyAugment(augmented);

    const baseVal = base.stats?.barrierMitigation ?? 0;
    const augVal = augmented.stats?.barrierMitigation ?? 0;
    const diff = statRowDiff(augVal, baseVal, true);

    expect(augVal).toBe(25);
    expect(diff.diff).toContain('+16%');
    expect(diff.diff).toContain('good');
  });

  it('IP harmony adds 20% of the base Endless Expanse Power max per 4★', () => {
    // IP grants endlessPowerMax upgrade: +20% Endless Expanse Power max per
    // 4★. The base Endless Expanse's Power buff has power.max.value = 0.5;
    // at the 8-star Sublime preview quality (two whole multiples of the 4★
    // threshold) the two advertised 20% increases scale it by 1.4, taking it
    // to 0.7.
    const augmented = cloneDeep(wovenRemnantSIV);
    augmented.harmonyAugment = { type: 'inscription', quality: 8 };
    applyHarmonyAugment(augmented);

    const cycle2Effect = augmented.buffs?.[0]?.buff?.onRoundStartEffects?.find(
      (e) => e.kind === 'buffSelf' && (e as any).buff?.name === "Endless Expanse's Power",
    ) as any;
    const augMax = cycle2Effect?.buff?.stats?.power?.max?.value;

    expect(augMax).toBeCloseTo(0.7, 5);
  });

  it('IP harmony surfaces a green diff for the Endless Expanse Power max in the buff tooltip', () => {
    // Regression for issue #9054 ("no green number" for the IP harmony).
    // The harmony upgrades Endless Expanse's Power's `power.max` from 50%
    // to 70% at quality 8. The item-comparison tooltip must render the
    // 70% line with a green "(+20%)" suffix so the player can see the
    // harmony's contribution. Previously the second branch in
    // `getBuffStatsTooltipString` (the `percentageScaled` path used for
    // `power` and `artefactpower`) never captured `maxValue`, so the diff
    // pass saw `maxValue: undefined` on both sides and silently dropped
    // the green delta.
    const augmented = cloneDeep(wovenRemnantSIV);
    augmented.harmonyAugment = { type: 'inscription', quality: 8 };
    applyHarmonyAugment(augmented);

    const cycle2Effect = augmented.buffs?.[0]?.buff?.onRoundStartEffects?.find(
      (e) => e.kind === 'buffSelf' && (e as any).buff?.name === "Endless Expanse's Power",
    ) as any;
    const augBuff = cycle2Effect?.buff;
    const baseBuff = endlessExpansePower;

    const variables = { stacks: 1, maxhp: 1000, maxtoxicity: 100 };
    const augResult = getBuffStatsTooltipString(augBuff, { variables, realm: 'coreFormation' });
    const baseResult = getBuffStatsTooltipString(baseBuff, { variables, realm: 'coreFormation' });

    expect(augResult).not.toBeNull();
    expect(baseResult).not.toBeNull();
    expect(augResult!.statLines.length).toBeGreaterThan(0);
    expect(baseResult!.statLines.length).toBeGreaterThan(0);

    const line = augResult!.statLines[0];
    const baseLine = baseResult!.statLines[0];
    const diffed = applyBuffStatDiff(line, augResult!.statValues, baseResult!.statValues);

    // The raw "up to a maximum of 70%" line should still render the new
    // max value so the player can see the harmony's contribution, and the
    // base item still renders the original 50% cap for comparison.
    expect(line).toContain('70%');
    expect(baseLine).toContain('50%');
    // The green diff suffix must be appended to the max body, not dropped.
    expect(diffed).toContain('+20%');
    expect(diffed).toContain('<good>');
  });

  it('SR harmony 6★ bonus adds +1 stack to cycle 2 at quality 6', () => {
    // SR grants powerStacks upgrade: +1 stack per 6★ threshold. At quality 6,
    // one whole multiple of the 6★ threshold, the cycle 2 amount (base 3)
    // should climb to 4.
    const augmented = cloneDeep(wovenRemnantSIV);
    augmented.harmonyAugment = { type: 'resonance', quality: 6 };
    applyHarmonyAugment(augmented);

    const cycle2Effect = augmented.buffs?.[0]?.buff?.onRoundStartEffects?.find(
      (e) => e.kind === 'buffSelf' && (e as any).buff?.name === "Endless Expanse's Power",
    ) as any;

    expect(cycle2Effect?.amount?.value).toBe(4);
  });
});
