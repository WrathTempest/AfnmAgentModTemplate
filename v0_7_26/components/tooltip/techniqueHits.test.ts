import { describe, expect, it } from 'vitest';
import {
  describeTechniqueEffects,
  evaluateTechniqueEffectValues,
} from './describeTechniqueEffects';
import { getBlockTemplate } from '../../util/buffEffectRenderers';
import { getBuffTooltipString } from '../../util/getBuffTooltipString';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';
import { evaluateScaling } from '../../util/evaluateScaling';
import { lightningStrike } from '../../data/techniques/cloud/1/lightningStrike';
import { soothingMist } from '../../data/techniques/cloud/1/soothingMist';
import { windWall } from '../../data/techniques/cloud/1/windWall';
import { cracklingShield } from '../../data/techniques/cloud/2/cracklingShield';
import { suppressingGale } from '../../data/techniques/cloud/2/suppressingGale';
import { ballLightning } from '../../data/techniques/cloud/2/ballLightning';
import { forgeDancingKukri } from '../../data/techniques/weapon/6/forgeDancingKukri';
import { thunderAspect } from '../../data/techniques/cloud/cloud';
import { heavensRuleTheSkiesBuff } from '../../data/techniques/dual/4/sectVault/heavensRuleTheSkies';
import type { Buff, Technique, TechniqueEffect } from '../../types';
import type { Scaling } from '../../types/stat';

const render = (technique: Technique): string =>
  describeTechniqueEffects(
    technique.tooltip,
    technique.effects,
    technique.triggeredEffects ?? [],
    createDefaultEntity(),
    () => {},
    { power: 100, Thunder: 999, Gale: 999, Mist: 999 },
    [],
    new Set(),
  );

describe('hit and multiplier tooltips', () => {
  it.each([100, 101, 1000, 123456])(
    'preserves Dancing Kukri tooltip numbers from its original equation at %i power',
    (power) => {
      const effect = forgeDancingKukri.effects.find((entry) => entry.kind === 'buffSelf');
      if (effect?.kind !== 'buffSelf') throw new Error('Missing Dancing Kukri');
      const buff = effect.buff;
      const damage = buff.beforeTechniqueEffects?.find((entry) => entry.kind === 'damage');
      if (damage?.kind !== 'damage') throw new Error('Missing Dancing Kukri damage');
      for (const temper of [0, 1, 2, 7, 25]) {
        const entity = createDefaultEntity();
        entity.stats.power = power;
        const current: Buff = { ...buff, internalState: { temper } };
        const original: Buff = {
          ...current,
          beforeTechniqueEffects: buff.beforeTechniqueEffects?.map((entry) =>
            entry === damage
              ? {
                  ...damage,
                  amount: {
                    ...damage.amount,
                    eqn: '(1 + 0.1 * temper)',
                    keepEqnForTooltip: true,
                    customScaling: undefined,
                  },
                  hits: {
                    value: 1,
                    stat: undefined,
                    eqn: 'min(stacks, floor(Metal_Shard / 2))',
                  },
                }
              : entry,
          ),
        };
        const options = { entity, variables: { power, Metal_Shard: 50, damageBoost: 13 } };
        expect(getBuffTooltipString(current, options).tooltip).toBe(
          getBuffTooltipString(original, options).tooltip,
        );
      }
    },
  );

  it.each([
    [lightningStrike, '105', '3', 'Thunder', '1', '3', '7', '12', '18'],
    [soothingMist, '24', '4', 'Mist', '4', '4', '12', '24', '40'],
    [windWall, '80', '2', 'Gale', '5', '2', '9', '21', '38'],
    [cracklingShield, '1', '3', 'Thunder', '1', '3', '7', '12', '18'],
    [suppressingGale, '1', '3', 'Gale', '3', '3', '9', '18', '30'],
  ] as const)(
    'preserves Cloud threshold wording and base amount for $0.name',
    (technique, amount, base, aspect, increment, a, b, c, d) => {
      const tooltip = render(technique);
      expect(tooltip).toContain(`<num>${amount}</num>`);
      expect(tooltip).toContain(
        `<num>+100%</num> more at <num>${base}</num> <name>${aspect}</name>, each further increment requiring <num>${increment}</num> more (<num>${a}</num>, <num>${b}</num>, <num>${c}</num>, <num>${d}</num>...)`,
      );
      expect(tooltip).not.toContain('additional hit');
    },
  );

  it('preserves the base value used in Cloud upgrade comparisons at high aspect stacks', () => {
    const values = evaluateTechniqueEffectValues(
      lightningStrike.effects,
      { power: 100, Thunder: 999 },
      createDefaultEntity(),
    );
    expect(values['[0].amount']).toBe(105);
  });

  it('preserves threshold wording and base damage for a generated Cloud buff tooltip', () => {
    const effect = ballLightning.effects[0];
    if (effect.kind !== 'buffSelf') throw new Error('Missing Ball Lightning buff');
    const tooltip = getBuffTooltipString(effect.buff, {
      variables: { power: 100, Thunder: 999 },
    }).tooltip;
    expect(tooltip).toContain('<span class="tooltip-num">10</span>');
    expect(tooltip).toContain(
      '<span class="tooltip-num">+100%</span> more at <span class="tooltip-num">3</span> <span class="tooltip-name">Thunder</span>',
    );
    expect(tooltip).not.toContain('additional hit');
  });

  it('preserves the base amounts in custom Cloud hybrid tooltips', () => {
    const tooltip = getBuffTooltipString(heavensRuleTheSkiesBuff, {
      variables: { power: 100, Thunder: 999, Gale: 999 },
    }).tooltip;
    expect(tooltip).toContain('deal <span class="tooltip-num">100</span> damage');
    expect(tooltip).toContain('gain <span class="tooltip-num">100</span> barrier');
    expect(tooltip).toContain('<span class="tooltip-num">+100%</span> more at');
  });

  it('retains the Thunder aspect auxiliary tooltip on a scaled damage effect', () => {
    const buffs: Buff[] = [];
    describeTechniqueEffects(
      undefined,
      lightningStrike.effects.slice(0, 1),
      [],
      createDefaultEntity(),
      (buff) => buffs.push(buff),
      { power: 100 },
      [],
      new Set(),
    );
    expect(buffs.some((buff) => buff.name === thunderAspect.name)).toBe(true);
  });

  it('describes stepped hits as additional hits in technique and buff generators', () => {
    const effect: TechniqueEffect = {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
      hits: { value: 1 / 3, stat: undefined, scaling: 'Thunder', increment: 1, additiveEqn: '1' },
    };
    const tooltip = describeTechniqueEffects(
      undefined,
      [effect],
      [],
      createDefaultEntity(),
      () => {},
      { power: 100 },
      [],
      new Set(),
    );
    const template = getBlockTemplate('damage', [effect], createDefaultEntity());
    for (const text of [tooltip, template]) {
      expect(text).toContain('<num>1</num> additional hit at <num>3</num> <name>Thunder</name>');
      expect(text).not.toContain('+100%');
    }
  });

  it.each([0, 2, 3, 6, 7, 11, 12, 17, 18, 100])(
    'preserves Cloud damage at %i Thunder stacks',
    (stacks) => {
      const effect = lightningStrike.effects[0];
      if (effect.kind !== 'damage') throw new Error('Missing Lightning Strike damage');
      let thresholds = 0;
      let total = 0;
      for (let interval = 3; total + interval <= stacks; interval++) {
        total += interval;
        thresholds++;
      }
      expect(evaluateScaling(effect.amount, { power: 1000, Thunder: stacks }, 1)).toBe(
        1050 * (1 + thresholds),
      );
    },
  );

  it('preserves per-effect rounding before the Cloud multiplier', () => {
    const amount: Scaling = {
      value: 0.24,
      stat: 'power',
      multiplier: {
        value: 1 / 4,
        stat: undefined,
        scaling: 'Mist',
        increment: 4,
        additiveEqn: '1',
      },
    };
    expect(evaluateScaling(amount, { power: 101, Mist: 12 }, 1)).toBe(72);
  });
});
