import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import { heavensOrreryS } from './heavensOrrery';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { getTechniqueTooltipString } from '../../../util/getTechniqueTooltipString';
import { Technique } from '../../../types/technique';

describe("Heavens' Orrery S eccentricDecree harmony upgrade (#7830)", () => {
  // The user reports the "Heavens' Orrery" Eccentric Decree harmony
  // ("Increase Sunlight and Moonlight Converted by 1") doesn't activate on the
  // crafted item. The artefact's rotation technique has two `convertSelf`
  // effects with `amount: { value: 1, stat: undefined, upgradeKey: 'convert' }`
  // and the S variant maps `eccentricDecree` to
  // `harmonyStatStep('convert', 'Sunlight and Moonlight Converted', 13, ...)`.
  // At quality 13 the per-step value should land on 2 stacks, and at quality 26
  // (two threshold crossings) on 3.

  it('applies +1 convert at quality 13 (one threshold crossing)', () => {
    const augmented = cloneDeep(heavensOrreryS);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 13 };
    applyHarmonyAugment(augmented);

    // Every rotation technique in the artefact has the same two convertSelf
    // effects, both tagged `upgradeKey: 'convert'` with a base value of 1.
    for (const technique of augmented.techniques) {
      const converts = technique.effects.filter((e) => e.kind === 'convertSelf');
      for (const convert of converts) {
        const amountValue = (convert.amount as { value?: number }).value;
        expect(amountValue).toBe(2);
      }
    }
  });

  it('applies +2 convert at quality 26 (two threshold crossings)', () => {
    const augmented = cloneDeep(heavensOrreryS);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 26 };
    applyHarmonyAugment(augmented);

    for (const technique of augmented.techniques) {
      const converts = technique.effects.filter((e) => e.kind === 'convertSelf');
      for (const convert of converts) {
        const amountValue = (convert.amount as { value?: number }).value;
        expect(amountValue).toBe(3);
      }
    }
  });

  it('rotation tooltip reflects the harmony-applied amount, not the hardcoded 1 (#7830)', () => {
    // The bug: the rotation technique's custom tooltip hardcodes `<num>1</num>`
    // for the conversion size, so even after applyHarmonyAugment raises the
    // per-effect `amount.value` to 2/3, the tooltip the player reads still
    // claims "Convert 1 stack". The tooltip should reference the dynamic
    // amount so it tracks the harmony upgrade.
    const augmented = cloneDeep(heavensOrreryS);
    augmented.harmonyAugment = { type: 'eccentricDecree', quality: 26 };
    applyHarmonyAugment(augmented);

    const rotationAugmented = augmented.techniques[1];
    // Render with the runtime variables so the dynamic amount is what a
    // player would actually see in the technique's tooltip after crafting.
    const tooltip = getTechniqueTooltipString(rotationAugmented as unknown as Technique, {
      rawTemplate: false,
    });
    // Strip the display formatting tags so we can assert on the rendered text.
    const visible = tooltip.replace(/<[^>]+>/g, '').replace(/\[\[[^\]]*\]\]/g, '');
    // At quality 26 the harmony grants +2 convert (two threshold crossings).
    // Tooltip should mention "3" stacks, not the base 1.
    expect(visible).toContain('3');
    expect(visible).not.toContain('Convert 1 stack');
  });

  it('base rotation tooltip does not duplicate the word "stack" (#9224)', () => {
    const rotation = heavensOrreryS.techniques[1];
    const tooltip = getTechniqueTooltipString(rotation as unknown as Technique, {
      rawTemplate: false,
    });
    const visible = tooltip.replace(/<[^>]+>/g, '').replace(/\[\[[^\]]*\]\]/g, '');
    expect(visible).toContain('Convert 1 stack of the larger of');
    expect(visible).not.toContain('stack stack');
  });
});
