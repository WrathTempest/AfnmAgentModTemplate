import { cloneDeep } from 'lodash';
import { describe, expect, it } from 'vitest';
import { applyHarmonyAugment } from '../../../util/harmonyAugment';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { crimsonKnuckleWrapsS, crimsonKnuckleWrapsUV } from './crimsonKnuckleWraps';
import { ClothingItem } from '../../../types/item';
import { RecipeHarmonyType } from '../../../types/crafting';

// Both of the wraps' numbers are harmony targets: Inscribed Patterns raises the
// Blood Corruption gained per Fist technique (`corruptStacks`) and Forge raises
// the Flow gained per Blood Corruption (`flowStacks`). The buff tooltip used to
// hardcode "gain <num>1</num> stack of Blood Corruption", so a player previewing
// Inscribed Patterns saw the same sentence at every quality even though the
// engine was granting more. Both numbers now come from the effects themselves.

const corruptAmount = (item: ClothingItem): { value?: number } | undefined =>
  item.buffs?.[0]?.buff.triggeredBuffEffects?.[0]?.effects.find((e) => e.kind === 'buffSelf')
    ?.amount;

const flowAmount = (item: ClothingItem): { value?: number } | undefined =>
  item.buffs?.[0]?.buff.onRoundStartEffects?.find((e) => e.kind === 'buffSelf')?.amount;

const augment = (item: ClothingItem, type: RecipeHarmonyType, quality: number): ClothingItem => {
  const built = cloneDeep(item);
  built.harmonyAugment = { type, quality };
  applyHarmonyAugment(built);
  return built;
};

const renderTooltip = (item: ClothingItem): string => {
  const buff = item.buffs?.[0]?.buff;
  if (!buff) throw new Error('expected the wraps to carry their buff');
  return getBuffTooltipString(buff).tooltip;
};

describe('Crimson Knuckle Wraps S harmony upgrades reach the tooltip', () => {
  it('shows the extra Blood Corruption once Inscribed Patterns reaches its threshold', () => {
    expect(corruptAmount(crimsonKnuckleWrapsS)?.value).toBe(1);
    expect(renderTooltip(crimsonKnuckleWrapsS)).toContain('1');

    const belowThreshold = augment(crimsonKnuckleWrapsS, 'inscription', 12);
    expect(corruptAmount(belowThreshold)?.value).toBe(1);

    const augmented = augment(crimsonKnuckleWrapsS, 'inscription', 13);
    expect(corruptAmount(augmented)?.value).toBe(2);
    const tooltip = renderTooltip(augmented);
    expect(tooltip).toMatch(/2<\/span>\s*stacks of/);
    expect(tooltip).not.toBe(renderTooltip(crimsonKnuckleWrapsS));
  });

  it('shows the extra Flow once Forge Harmony reaches its threshold', () => {
    expect(flowAmount(crimsonKnuckleWrapsS)?.value).toBe(2);

    const belowThreshold = augment(crimsonKnuckleWrapsS, 'forge', 7);
    expect(flowAmount(belowThreshold)?.value).toBe(2);

    const augmented = augment(crimsonKnuckleWrapsS, 'forge', 16);
    expect(flowAmount(augmented)?.value).toBe(4);
    expect(renderTooltip(augmented)).not.toBe(renderTooltip(crimsonKnuckleWrapsS));
  });

  it('carries the same upgrades onto the reforged U (V) tier', () => {
    const augmented = augment(crimsonKnuckleWrapsUV, 'inscription', 13);
    expect(corruptAmount(augmented)?.value).toBe(2);
  });
});
