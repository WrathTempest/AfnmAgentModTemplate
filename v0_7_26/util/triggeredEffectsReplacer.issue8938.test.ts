/**
 * Regression tests for issue #8938: crafting buff and technique tooltips
 * that reach into a `triggeredEffects` block via the `{createBuff.amount}`
 * (or other kind-keyed) replacer were leaving the placeholder
 * unsubstituted. The buff path populated the kind-level `{stacks}` and
 * `{buff}` keys but never `{createBuff.amount}`; the technique path did
 * not step through `triggeredEffects` at all.
 *
 * These tests assert the values the tooltip builder has to expose so an
 * authored template can reference them. They use real CraftingBuff /
 * CraftingTechnique fixtures and the public tooltip generators, not
 * regex-on-source assertions.
 */
import { describe, it, expect } from 'vitest';
import { getCraftingBuffTooltipString } from './getCraftingBuffTooltipString';
import { getCraftingTechniqueTooltipString } from './getCraftingTechniqueTooltipString';
import type { CraftingBuff } from '../types/craftingBuff';
import type {
  CraftingTechnique,
  CraftingTechniqueEffect,
} from '../types/craftingTechnique';
import type { Scaling } from '../types/stat';

// Strip the markup tags the tooltip builder wraps values with so the
// assertions read against the visible text, not the HTML scaffold. The
// default tooltip generation pipeline produces <num>, <name>, and <buff>
// spans that would otherwise break a literal `.toContain('1 stack')` check.
const visible = (rendered: string): string => rendered.replace(/<[^>]*>/g, '');

const scaling = (value: number, stat?: Scaling['stat']): Scaling =>
  stat ? { value, stat } : { value, stat: undefined };

const makeInnerBuff = (overrides: Partial<CraftingBuff> = {}): CraftingBuff => ({
  name: 'Inner Pressure',
  icon: '',
  canStack: true,
  stats: undefined,
  effects: [],
  stacks: 1,
  displayLocation: 'none',
  ...overrides,
});

const makeForgeCompressionBuff = (
  overrides: Partial<CraftingBuff> = {},
): CraftingBuff => {
  const innerBuff = makeInnerBuff();
  return {
    name: 'Forge Compression',
    icon: '',
    canStack: true,
    stats: undefined,
    effects: [],
    onFusion: [],
    onRefine: [],
    triggeredEffects: [
      {
        trigger: `stackGained.${innerBuff.name}`,
        effects: [
          {
            kind: 'createBuff',
            buff: innerBuff,
            stacks: scaling(1),
          },
        ],
      },
    ],
    stacks: 1,
    displayLocation: 'none',
    // The exact authored template from pressureActions.ts after the
    // forgeCompressionChanges PR. The previous form was
    // `gain {createBuff.stacks} of {createBuff.buff}`, which worked only
    // because {createBuff.stacks} happened to coincide with the
    // kind-level `stacks` alias. The new form needs the `amount` alias
    // the bug fix adds (issue #8938).
    tooltip:
      'Any time you gain {createBuff.buff} gain {createBuff.amount} more and increase completion by {completion.amount} and lose a stack. Removed if you have no {createBuff.buff}.',
    ...overrides,
  };
};

describe('getCraftingBuffTooltipString - triggeredEffects replacers', () => {
  it('substitutes {createBuff.amount} on a buff whose createBuff lives inside a triggeredEffects block', () => {
    // Before the fix this assertion failed: {createBuff.amount} was
    // never populated because the createBuff case in getBlockValues only
    // registered the `stacks` and `buff` keys. The placeholder was left
    // literal in the rendered output.
    const buff = makeForgeCompressionBuff();
    const rendered = getCraftingBuffTooltipString(buff);

    expect(rendered).not.toContain('{createBuff.amount}');
    expect(visible(rendered)).toContain('gain 1 stack more');
    expect(visible(rendered)).toContain('Pressure');
  });

  it('keeps the {createBuff.stacks} alias working alongside the new {createBuff.amount} alias', () => {
    // The pre-existing `{createBuff.stacks}` form must keep resolving to
    // the same number, since the auto-generated template still uses it
    // and several authored tooltips reach for it directly.
    const buff = makeForgeCompressionBuff({
      tooltip: 'Stack {createBuff.stacks} and value {createBuff.amount}.',
    });
    const rendered = getCraftingBuffTooltipString(buff);

    expect(rendered).not.toContain('{createBuff.stacks}');
    expect(rendered).not.toContain('{createBuff.amount}');
    expect(visible(rendered)).toContain('Stack 1 stack and value 1 stack');
  });

  it('exposes the createBuff amount for the main effects block as well as triggered ones', () => {
    // The same `amount` alias must be set when the createBuff lives in
    // the main `effects` block: an authored tooltip can reference
    // {createBuff.amount} regardless of which block the createBuff was
    // declared in, and the buff-level alias is the only way to write a
    // generic tooltip that doesn't know which block the createBuff is
    // going to land in.
    const innerBuff = makeInnerBuff({ name: 'Direct Child' });
    const buff = makeForgeCompressionBuff({
      triggeredEffects: undefined,
      effects: [
        { kind: 'createBuff', buff: innerBuff, stacks: scaling(3) },
      ],
      tooltip: 'Grant {createBuff.amount} of {createBuff.buff}.',
    });
    const rendered = getCraftingBuffTooltipString(buff);

    expect(visible(rendered)).toContain('Grant 3 stacks of Direct Child');
  });
});

describe('getCraftingTechniqueTooltipString - triggeredEffects replacers', () => {
  it('reaches a createBuff inside a technique triggeredEffects block via the {trigger0.createBuff.amount} replacer', () => {
    // The technique path did not step through `triggeredEffects` at all
    // before the fix: the only way to author a tooltip that referenced a
    // reaction's createBuff was to copy the effect into the main `effects`
    // list. Now the values for each triggered block populate
    // `trigger0.<kind>.<field>` (block-indexed) and
    // `trigger0.<triggerString>.<kind>.<field>` (fully qualified) keys, so
    // an authored template can reach into the first triggered block.
    const innerBuff = makeInnerBuff({ name: 'Inner Pressure' });
    const effect: CraftingTechniqueEffect = {
      kind: 'createBuff',
      buff: innerBuff,
      stacks: scaling(2),
    };
    const technique: CraftingTechnique = {
      name: 'Pressure Spike',
      icon: '',
      poolCost: 0,
      stabilityCost: 0,
      successChance: 1,
      cooldown: 0,
      effects: [],
      triggeredEffects: [
        {
          trigger: 'poolSpent',
          effects: [effect],
        },
      ],
      type: 'support',
      realm: 'coreFormation',
      currentCooldown: 0,
      tooltip:
        'When you spend Qi, gain {trigger0.createBuff.amount} of {trigger0.createBuff.buff}.',
    };

    const rendered = getCraftingTechniqueTooltipString(technique);

    expect(rendered).not.toContain('{trigger0.createBuff.amount}');
    expect(visible(rendered)).toContain('gain 2 stacks of Inner Pressure');
  });

  it('still resolves the main effects block replacers untouched', () => {
    // The new `amount` alias on createBuff / consumeBuff in the main
    // effects block must not break the long-standing `{createBuff.stacks}`
    // form that the auto-generated template uses.
    const innerBuff = makeInnerBuff({ name: 'Plain' });
    const effect: CraftingTechniqueEffect = {
      kind: 'createBuff',
      buff: innerBuff,
      stacks: scaling(4),
    };
    const technique: CraftingTechnique = {
      name: 'PlainCreate',
      icon: '',
      poolCost: 0,
      stabilityCost: 0,
      successChance: 1,
      cooldown: 0,
      effects: [effect],
      type: 'support',
      realm: 'coreFormation',
      currentCooldown: 0,
      // No custom tooltip: uses the default auto-generated form which
      // reads {createBuff.stacks} and {createBuff.buff}.
    };

    const rendered = getCraftingTechniqueTooltipString(technique);

    expect(visible(rendered).toLowerCase()).toContain('gain');
    expect(visible(rendered)).toContain('4');
    expect(visible(rendered)).toContain('Plain');
  });

  it('keeps two triggeredEffects blocks distinct by their trigger prefix', () => {
    // Two blocks with different triggers both register createBuff. The
    // fully qualified form (`trigger0.<triggerString>.createBuff.amount`)
    // must point at the right one so an authored template can disambiguate.
    const innerA = makeInnerBuff({ name: 'PathA' });
    const innerB = makeInnerBuff({ name: 'PathB' });
    const technique: CraftingTechnique = {
      name: 'Branching',
      icon: '',
      poolCost: 0,
      stabilityCost: 0,
      successChance: 1,
      cooldown: 0,
      effects: [],
      triggeredEffects: [
        { trigger: 'poolSpent', effects: [{ kind: 'createBuff', buff: innerA, stacks: scaling(1) }] },
        { trigger: 'stabilitySpent', effects: [{ kind: 'createBuff', buff: innerB, stacks: scaling(2) }] },
      ],
      type: 'support',
      realm: 'coreFormation',
      currentCooldown: 0,
      tooltip:
        'On Qi: {trigger0.poolSpent.createBuff.amount}; On Stability: {trigger1.stabilitySpent.createBuff.amount}.',
    };

    const rendered = getCraftingTechniqueTooltipString(technique);

    expect(rendered).not.toContain('{trigger0.poolSpent.createBuff.amount}');
    expect(rendered).not.toContain('{trigger1.stabilitySpent.createBuff.amount}');
    expect(visible(rendered)).toContain('On Qi: 1 stack');
    expect(visible(rendered)).toContain('On Stability: 2 stacks');
  });
});