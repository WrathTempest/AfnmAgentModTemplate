import { describe, expect, test } from 'vitest';
import {
  describeTechniqueEffects,
  evaluateTechniqueEffectValues,
} from './describeTechniqueEffects';
import { expandTooltipTags } from './tooltipTagExpander';
import type { CombatEntity } from '../../types/entity';
import { Buff } from '../../types/buff';
import { TechniqueEffect } from '../../types/technique';

const makeEntity = (realm: string = 'lifeFlourishing'): CombatEntity =>
  ({
    realm,
    realmProgress: 'Late',
    stats: {
      power: 100000,
      artefactpower: 100000,
      maxhp: 1000,
      maxbarrier: 0,
      maxtoxicity: 0,
      critchance: 0,
      critmultiplier: 0,
      damageBoost: 0,
      healingBoost: 0,
      barrierBoost: 0,
      temphpBoost: 0,
    },
    buffs: [],
    currentRound: 0,
  }) as unknown as CombatEntity;

describe('evaluateTechniqueEffectValues', () => {
  test('returns the raw damage value for a single damage effect keyed by [0].amount', () => {
    const effects: TechniqueEffect[] = [
      { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
    ];
    const variables = { artefactpower: 200000, power: 200000, converted: 1, hp: 1000, maxhp: 1000 };

    const result = evaluateTechniqueEffectValues(effects, variables, makeEntity());

    expect(result['[0].amount']).toBe(60000);
  });

  test('applies damageBoost for non-true damage', () => {
    const effects: TechniqueEffect[] = [
      { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
    ];
    const variables = {
      artefactpower: 100000,
      power: 100000,
      converted: 1,
      hp: 1000,
      maxhp: 1000,
      damageBoost: 50,
    };

    const result = evaluateTechniqueEffectValues(effects, variables, makeEntity());

    // 0.3 * 100000 * (1 + 50/100) = 30000 * 1.5 = 45000
    expect(result['[0].amount']).toBe(45000);
  });

  test('does not apply damageBoost for true damage', () => {
    const effects: TechniqueEffect[] = [
      {
        kind: 'damage',
        amount: { value: 0.3, stat: 'artefactpower' },
        damageType: 'true' as never,
      },
    ];
    const variables = {
      artefactpower: 100000,
      power: 100000,
      converted: 1,
      hp: 1000,
      maxhp: 1000,
      damageBoost: 50,
    };

    const result = evaluateTechniqueEffectValues(effects, variables, makeEntity());

    // 0.3 * 100000 = 30000 (no damageBoost applied)
    expect(result['[0].amount']).toBe(30000);
  });

  test('does not apply healingBoost to max-health percentage heals', () => {
    const effects: TechniqueEffect[] = [{ kind: 'heal', amount: { value: 0.3, stat: 'maxhp' } }];
    const variables = {
      power: 100,
      maxhp: 1000,
      healingBoost: 50,
    };

    const result = evaluateTechniqueEffectValues(effects, variables, makeEntity());

    expect(result['[0].amount']).toBe(300);
  });

  test('continues to apply healingBoost to power-based heals', () => {
    const effects: TechniqueEffect[] = [{ kind: 'heal', amount: { value: 1, stat: 'power' } }];
    const variables = {
      power: 100,
      maxhp: 1000,
      healingBoost: 50,
    };

    const result = evaluateTechniqueEffectValues(effects, variables, makeEntity());

    expect(result['[0].amount']).toBe(150);
  });

  test('returns values for multiple effects with stable keys', () => {
    const effects: TechniqueEffect[] = [
      { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
      { kind: 'damage', amount: { value: 0.5, stat: 'artefactpower' } },
    ];
    const variables = { artefactpower: 100000, power: 100000, converted: 1, hp: 1000, maxhp: 1000 };

    const result = evaluateTechniqueEffectValues(effects, variables, makeEntity());

    expect(result['[0].amount']).toBe(30000);
    expect(result['[1].amount']).toBe(50000);
  });

  test('the diff between two invocations equals the damage difference (locale-independent)', () => {
    // This is the core regression test for issue #6869: previously the
    // diff was computed by parsing the locale-formatted rendered string,
    // which produced a diff ~1000x too small in non-comma locales
    // (e.g. de-DE with period separator). The new approach computes the
    // diff on raw numbers, so it is correct in every locale.
    const effectsV: TechniqueEffect[] = [
      { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
    ];
    const effectsVI: TechniqueEffect[] = [
      { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
    ];
    const variablesV = {
      artefactpower: 1950000,
      power: 1950000,
      converted: 1,
      hp: 1000,
      maxhp: 1000,
    };
    const variablesVI = {
      artefactpower: 2000000,
      power: 2000000,
      converted: 1,
      hp: 1000,
      maxhp: 1000,
    };

    const v = evaluateTechniqueEffectValues(effectsV, variablesV, makeEntity());
    const vi = evaluateTechniqueEffectValues(effectsVI, variablesVI, makeEntity());

    const diff = vi['[0].amount'] - v['[0].amount'];
    // 0.3 * 2000000 - 0.3 * 1950000 = 600000 - 585000 = 15000
    expect(diff).toBe(15000);
  });

  // Regression test for issue #7924: the Breaker Mallet loadCharge technique
  // has a buff condition with count: 3 and upgradeKey 'vialReq'. The alchemical
  // harmony reduces it by 1 via harmonyStatStep, so the augmented item shows
  // count: 2. The inline diff tag "(-1)" was missing on the rendered
  // <num>2</num> because evaluateTechniqueEffectValues never returned the
  // condition count, only the effect amount. The fix surfaces
  // condition.count (and aliases the tooltip template references) so the
  // diff system can pair it.
  test('returns the condition.count for an effect with a buff condition', () => {
    const effects: TechniqueEffect[] = [
      {
        kind: 'consumeSelf',
        buff: { name: 'Qi Vial' } as never,
        condition: {
          kind: 'buff',
          buff: { name: 'Qi Vial' } as never,
          count: 3,
          mode: 'more',
          upgradeKey: 'vialReq',
        },
        amount: { value: 3, stat: undefined, upgradeKey: 'vialReq' },
      },
    ];
    const variables = { artefactpower: 100000, power: 100000, converted: 1, hp: 1000, maxhp: 1000 };

    const result = evaluateTechniqueEffectValues(effects, variables, makeEntity());

    expect(result['[0].condition.count']).toBe(3);
  });

  test('the diff between base and harmony-augmented condition.count equals the harmony step (-1)', () => {
    // Mirrors the Breaker Mallet preview: base loadCharge has condition.count=3,
    // the alchemical harmony at quality 8 applies one vialReq step (-1), so the
    // augmented item renders count=2. The diff system needs both raw values to
    // produce the inline "<num>2</num> <bad>(-1)</bad>" that the recipe screen
    // currently drops for this item.
    const baseEffects: TechniqueEffect[] = [
      {
        kind: 'consumeSelf',
        buff: { name: 'Qi Vial' } as never,
        condition: {
          kind: 'buff',
          buff: { name: 'Qi Vial' } as never,
          count: 3,
          mode: 'more',
          upgradeKey: 'vialReq',
        },
        amount: { value: 3, stat: undefined, upgradeKey: 'vialReq' },
      },
    ];
    const augmentedEffects: TechniqueEffect[] = [
      {
        kind: 'consumeSelf',
        buff: { name: 'Qi Vial' } as never,
        condition: {
          kind: 'buff',
          buff: { name: 'Qi Vial' } as never,
          count: 2,
          mode: 'more',
          upgradeKey: 'vialReq',
        },
        amount: { value: 2, stat: undefined, upgradeKey: 'vialReq' },
      },
    ];
    const variables = { artefactpower: 100000, power: 100000, converted: 1, hp: 1000, maxhp: 1000 };

    const base = evaluateTechniqueEffectValues(baseEffects, variables, makeEntity());
    const augmented = evaluateTechniqueEffectValues(augmentedEffects, variables, makeEntity());

    expect(augmented['[0].condition.count']).toBe(2);
    expect(base['[0].condition.count'] - augmented['[0].condition.count']).toBe(1);
  });
});

// Regression tests for issue #7927: the recipe screen preview tooltip for
// harmony-augmented items was collapsing "X (+Y)" into just "X", hiding the
// harmony bonus. The baseValue snapshot was already recorded by
// applyHarmonyAugment (see util/harmonyAugment.baseValue.test.ts), but
// describeTechniqueEffects never read it back when formatting the amount.
describe('amount bonus display (issue #7927)', () => {
  const makeEntity = (realm: string = 'coreFormation'): CombatEntity =>
    ({
      realm,
      realmProgress: 'Late',
      stats: {
        power: 100000,
        artefactpower: 100000,
        maxhp: 1000,
        maxbarrier: 0,
        maxtoxicity: 0,
        critchance: 0,
        critmultiplier: 0,
        damageBoost: 0,
        healingBoost: 0,
        barrierBoost: 0,
        temphpBoost: 0,
      },
      buffs: [],
      currentRound: 0,
    }) as unknown as CombatEntity;

  const variables = { artefactpower: 100000, power: 100000, converted: 1, hp: 1000, maxhp: 1000 };
  const entity = makeEntity();

  const customTooltip =
    'If <name>Cyclic Corruption</name> is at least <num>1</num> then inflict {buffTarget.amount} of <name>Burrowing Contamination</name>.';

  test.each(['disruption', 'corrupt'] as const)(
    'labels power-based self-damage as %s damage',
    (damageType) => {
      const tooltip = describeTechniqueEffects(
        undefined,
        [{ kind: 'damageSelf', amount: { value: 0.2, stat: 'power' }, damageType }],
        [],
        entity,
        () => {},
        variables,
        [],
        new Set<string>(),
      );

      expect(tooltip).toContain('take <num>20K</num>');
      expect(tooltip).toContain(
        `<n>${damageType === 'disruption' ? 'Disruption' : 'Corrupt'} Damage</n>`,
      );
    },
  );

  test('describes non-true max-health self-damage as damage taken', () => {
    const tooltip = describeTechniqueEffects(
      undefined,
      [{ kind: 'damageSelf', amount: { value: 0.03, stat: 'maxhp' } }],
      [],
      entity,
      () => {},
      variables,
      [],
      new Set<string>(),
    );

    expect(tooltip).toMatch(/take damage equal to .*3%.* of max health/);
  });

  test('keeps true max-health self-damage explicitly labeled', () => {
    const tooltip = describeTechniqueEffects(
      undefined,
      [{ kind: 'damageSelf', amount: { value: 0.03, stat: 'maxhp' }, damageType: 'true' }],
      [],
      entity,
      () => {},
      variables,
      [],
      new Set<string>(),
    );

    expect(tooltip).toMatch(/lose .*3%.* health as .*True Damage/);
  });

  // The pre-fix behaviour: with baseValue recorded, the recipe screen
  // preview still rendered "2 stacks" instead of "2 (+1) stacks". This
  // test asserts the post-fix behaviour shows the bonus.
  test('shows the harmony bonus when baseValue is recorded on a buffTarget amount', () => {
    const amount = { value: 2, stat: undefined, upgradeKey: 'burrowStacks', baseValue: 1 };
    const effects: TechniqueEffect[] = [
      {
        kind: 'buffTarget',
        buff: { name: 'Burrowing Contamination' } as never,
        condition: {
          kind: 'buff',
          buff: { name: 'Cyclic Corruption' } as never,
          mode: 'more',
          count: 1,
        },
        amount,
      },
    ];

    const tooltip = describeTechniqueEffects(
      customTooltip,
      effects,
      [],
      entity,
      () => {},
      variables,
      [],
      new Set<string>(),
    );

    expect(tooltip).toContain('<num>2</num> <good>(+1)</good>');
    // The literal "at least 1" must not pick up a stray bonus tag.
    expect(tooltip).not.toMatch(/<num>1<\/num>\s*<good>/);
  });

  test('omits the bonus when no baseValue is recorded on the amount', () => {
    const amount = { value: 1, stat: undefined, upgradeKey: 'burrowStacks' };
    const effects: TechniqueEffect[] = [
      {
        kind: 'buffTarget',
        buff: { name: 'Burrowing Contamination' } as never,
        condition: {
          kind: 'buff',
          buff: { name: 'Cyclic Corruption' } as never,
          mode: 'more',
          count: 1,
        },
        amount,
      },
    ];

    const tooltip = describeTechniqueEffects(
      customTooltip,
      effects,
      [],
      entity,
      () => {},
      variables,
      [],
      new Set<string>(),
    );

    expect(tooltip).not.toContain('<good>(+');
    expect(tooltip).not.toContain('<bad>(');
  });

  test('shows the harmony bonus without any comparison item selected', () => {
    // The recipe screen default leaves compareItem undefined, so the
    // applyTechniqueDiff path cannot produce "+Y" on its own. The bonus
    // must therefore come from baseValue, not the comparison diff.
    const amount = { value: 2, stat: undefined, upgradeKey: 'burrowStacks', baseValue: 1 };
    const effects: TechniqueEffect[] = [
      {
        kind: 'buffTarget',
        buff: { name: 'Burrowing Contamination' } as never,
        condition: {
          kind: 'buff',
          buff: { name: 'Cyclic Corruption' } as never,
          mode: 'more',
          count: 1,
        },
        amount,
      },
    ];

    const tooltip = describeTechniqueEffects(
      customTooltip,
      effects,
      [],
      entity,
      () => {},
      variables,
      [],
      new Set<string>(),
    );

    expect(tooltip).toContain('<good>(+1)</good>');
  });
});

// Regression tests for issue #8226: a technique like Rising Gale scales its
// barrier hits off a stack-counted buff (e.g. Gale). The rendered tooltip
// names that buff via {effect.hits.scaling} so the player can see what the
// hit count is keyed off, but the matching aux tooltip for the buff itself
// was never registered. The popup therefore showed Barrier + the direct
// buffSelf aux (Clouds) but no Gale popup, so hovering the "<name>Gale</name>"
// reference rendered no description.
describe('aux tooltip for hits.buff (issue #8226)', () => {
  const makeEntity = (realm: string = 'qiCondensation'): CombatEntity =>
    ({
      realm,
      realmProgress: 'Late',
      stats: {
        power: 100,
        artefactpower: 100,
        maxhp: 1000,
        maxbarrier: 0,
        maxtoxicity: 0,
        critchance: 0,
        critmultiplier: 0,
        damageBoost: 0,
        healingBoost: 0,
        barrierBoost: 0,
        temphpBoost: 0,
      },
      buffs: [],
      currentRound: 0,
    }) as unknown as CombatEntity;

  const variables = {
    artefactpower: 100,
    power: 100,
    converted: 1,
    hp: 1000,
    maxhp: 1000,
    Gale: 3,
  };
  const entity = makeEntity();

  const galeAspect: Buff = {
    name: 'Gale',
    icon: 'gale.webp',
    canStack: true,
    stacks: 1,
    stats: undefined,
  } as Buff;

  test('barrier effect with hits.buff registers the buff as an aux tooltip', () => {
    const added: string[] = [];
    const effects: TechniqueEffect[] = [
      {
        kind: 'barrier',
        amount: { value: 0.32, stat: 'power' },
        hits: {
          value: 1 / 3,
          increment: 3,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      } as unknown as TechniqueEffect,
    ];

    describeTechniqueEffects(
      undefined,
      effects,
      [],
      entity,
      (buff) => {
        added.push(buff.name);
      },
      variables,
      [],
      new Set<string>(),
    );

    expect(added).toContain('Gale');
  });

  test('damage effect with hits.buff registers the buff as an aux tooltip', () => {
    const added: string[] = [];
    const effects: TechniqueEffect[] = [
      {
        kind: 'damage',
        amount: { value: 0.5, stat: 'power' },
        hits: {
          value: 1 / 2,
          increment: 2,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      } as unknown as TechniqueEffect,
    ];

    describeTechniqueEffects(
      undefined,
      effects,
      [],
      entity,
      (buff) => {
        added.push(buff.name);
      },
      variables,
      [],
      new Set<string>(),
    );

    expect(added).toContain('Gale');
  });

  test('heal effect with hits.buff registers the buff as an aux tooltip', () => {
    const added: string[] = [];
    const effects: TechniqueEffect[] = [
      {
        kind: 'heal',
        amount: { value: 0.2, stat: 'power' },
        hits: {
          value: 1 / 2,
          increment: 2,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      } as unknown as TechniqueEffect,
    ];

    describeTechniqueEffects(
      undefined,
      effects,
      [],
      entity,
      (buff) => {
        added.push(buff.name);
      },
      variables,
      [],
      new Set<string>(),
    );

    expect(added).toContain('Gale');
  });
});

// Regression test for issue #8618: pills that grant their stack count via an
// `isItem` effect (Deadly Eye, Boost pills, etc.) used to register the buff
// for the aux tooltip with its authored `stacks: 1`, so the tooltip rendered
// "1 stack: +N%" while the pill's main effect line said "Gain 15 stacks of
// Deadly Eye". The fix surfaces the IE bonus on the ROOT "gain N of X" line
// instead of mutating the buff's stacks field: the buff's authored value
// stays intact so the buff's own tooltip keeps showing the same per-stack
// value, and the root-level line reports the IE-scaled count the pill
// actually applies.
describe('buffSelf/buffTarget root-level template carries isItem suffix (issue #8618)', () => {
  const makeEntity = (realm: string = 'lifeFlourishing'): CombatEntity =>
    ({
      realm,
      realmProgress: 'Late',
      stats: {
        power: 100000,
        artefactpower: 100000,
        maxhp: 1000,
        maxbarrier: 0,
        maxtoxicity: 0,
        critchance: 0,
        critmultiplier: 0,
        damageBoost: 0,
        healingBoost: 0,
        barrierBoost: 0,
        temphpBoost: 0,
      },
      buffs: [],
      currentRound: 0,
    }) as unknown as CombatEntity;

  const variables = {
    artefactpower: 100000,
    power: 100000,
    converted: 1,
    hp: 1000,
    maxhp: 1000,
    itemEffectiveness: 217,
  };
  const entity = makeEntity();

  const deadlyEye = (): Buff =>
    ({
      name: 'Deadly Eye',
      icon: 'deadlyEye.png',
      canStack: true,
      buffType: 'Pill',
      stacks: 1,
      stats: undefined,
    }) as Buff;

  test('buffSelf with isItem + IE: root template gains the IE suffix and addBuff receives the buff unchanged', () => {
    const added: Buff[] = [];
    const tooltip = describeTechniqueEffects(
      undefined,
      [
        {
          kind: 'buffSelf',
          buff: deadlyEye(),
          amount: { value: 5, stat: undefined, isItem: true },
        } as unknown as TechniqueEffect,
      ],
      [],
      entity,
      (b) => {
        added.push(b);
      },
      variables,
      [],
      new Set<string>(),
    );

    // addBuff must receive the buff as-authored. Its stacks field is what
    // drives the bottom-left count in the buff's own tooltip and must NOT be
    // rewritten by the technique effect description.
    expect(added.length).toBeGreaterThan(0);
    expect(added[0].name).toBe('Deadly Eye');
    expect(added[0].stacks).toBe(1);

    // value 5 * (1 + 217/100) = 5 * 3.17 = 15.85, floored to 15
    expect(tooltip).toContain('<num>15</num>');
    // The orange IE bonus suffix must appear on the root "gain N of X" line.
    expect(tooltip).toMatch(/<item_effectiveness>\(\+217%\)<\/item_effectiveness>/);
  });

  test('buffSelf with isItem but zero IE: root template has no IE suffix and addBuff is unchanged', () => {
    const added: Buff[] = [];
    const tooltip = describeTechniqueEffects(
      undefined,
      [
        {
          kind: 'buffSelf',
          buff: deadlyEye(),
          amount: { value: 5, stat: undefined, isItem: true },
        } as unknown as TechniqueEffect,
      ],
      [],
      entity,
      (b) => {
        added.push(b);
      },
      {
        artefactpower: 100000,
        power: 100000,
        converted: 1,
        hp: 1000,
        maxhp: 1000,
        itemEffectiveness: 0,
      },
      [],
      new Set<string>(),
    );

    // addBuff receives the buff unchanged.
    expect(added.length).toBeGreaterThan(0);
    expect(added[0].stacks).toBe(1);

    // 5 * (1 + 0/100) = 5
    expect(tooltip).toContain('<num>5</num>');
    // itemEffectivenessSuffix returns '' for IE === 0, so no suffix appears.
    expect(tooltip).not.toContain('<item_effectiveness>');
  });

  test('buffSelf without isItem: root template has no IE suffix and addBuff is unchanged', () => {
    const added: Buff[] = [];
    const tooltip = describeTechniqueEffects(
      undefined,
      [
        {
          kind: 'buffSelf',
          buff: deadlyEye(),
          amount: { value: 4, stat: undefined },
        } as unknown as TechniqueEffect,
      ],
      [],
      entity,
      (b) => {
        added.push(b);
      },
      variables,
      [],
      new Set<string>(),
    );

    // addBuff receives the buff unchanged.
    expect(added.length).toBeGreaterThan(0);
    expect(added[0].stacks).toBe(1);

    // amount 4, no scaling -> <num>4</num>
    expect(tooltip).toContain('<num>4</num>');
    // itemEffectivenessSuffix returns '' when isItem is not set, regardless
    // of IE value, so non-pill paths must stay untouched.
    expect(tooltip).not.toContain('<item_effectiveness>');
  });

  test('buffTarget with isItem + IE: root template gains the IE suffix and addBuff is unchanged', () => {
    const added: Buff[] = [];
    const tooltip = describeTechniqueEffects(
      undefined,
      [
        {
          kind: 'buffTarget',
          buff: deadlyEye(),
          amount: { value: 5, stat: undefined, isItem: true },
        } as unknown as TechniqueEffect,
      ],
      [],
      entity,
      (b) => {
        added.push(b);
      },
      variables,
      [],
      new Set<string>(),
    );

    // addBuff receives the buff unchanged. Same invariant as buffSelf.
    expect(added.length).toBeGreaterThan(0);
    expect(added[0].stacks).toBe(1);

    // The IE bonus must appear on the "inflict N of X" line.
    expect(tooltip).toMatch(/<item_effectiveness>\(\+217%\)<\/item_effectiveness>/);
  });
});

describe('custom tooltip token aliases (issue #9290)', () => {
  const makeEntity = (realm: string = 'lifeFlourishing'): CombatEntity =>
    ({
      realm,
      realmProgress: 'Late',
      stats: {
        power: 100000,
        artefactpower: 100000,
        maxhp: 1000,
        maxbarrier: 0,
        maxtoxicity: 1000,
        critchance: 0,
        critmultiplier: 0,
        damageBoost: 0,
        healingBoost: 0,
        barrierBoost: 0,
        temphpBoost: 0,
      },
      buffs: [],
      currentRound: 0,
    }) as unknown as CombatEntity;

  test('{cleanseToxicity.amount} resolves; the broken {cleanse.amount} alias survives rendering', () => {
    const effects: TechniqueEffect[] = [
      {
        kind: 'cleanseToxicity',
        amount: { value: 0.04, stat: 'maxtoxicity' },
      },
    ];
    const variables = {
      power: 100000,
      artefactpower: 100000,
      hp: 1000,
      maxhp: 1000,
      maxtoxicity: 1000,
    };

    const fixed = describeTechniqueEffects(
      'cleanse {cleanseToxicity.amount} Toxicity',
      effects,
      [],
      makeEntity(),
      () => {},
      variables,
      [],
      new Set<string>(),
    );

    const broken = describeTechniqueEffects(
      'cleanse {cleanse.amount} Toxicity',
      effects,
      [],
      makeEntity(),
      () => {},
      variables,
      [],
      new Set<string>(),
    );

    expect(fixed).not.toContain('{cleanseToxicity.amount}');
    expect(fixed).toMatch(/<num>\d/);
    expect(broken).toContain('{cleanse.amount}');
  });
});

const percentageEffects: TechniqueEffect[] = [
  { kind: 'barrier', amount: { value: 0.25, stat: 'maxbarrier' } },
  { kind: 'barrier', amount: { value: 0.25, stat: 'maxhp' } },
  { kind: 'heal', amount: { value: 0.25, stat: 'maxhp' } },
  { kind: 'temporaryHealth', amount: { value: 0.25, stat: 'maxhp' } },
];

const negativeCombatAmountCases: {
  kind: string;
  effect: TechniqueEffect;
  variables: Record<string, number>;
}[] = [
  {
    kind: 'damage',
    effect: { kind: 'damage', amount: { value: 100, stat: undefined } },
    variables: { damageBoost: -200 },
  },
  {
    kind: 'self-damage',
    effect: { kind: 'damageSelf', amount: { value: 100, stat: undefined } },
    variables: { damageBoost: -200 },
  },
  {
    kind: 'healing',
    effect: { kind: 'heal', amount: { value: 100, stat: undefined } },
    variables: { healingBoost: -200 },
  },
  {
    kind: 'barrier',
    effect: { kind: 'barrier', amount: { value: 100, stat: undefined } },
    variables: { barrierBoost: -200 },
  },
  {
    kind: 'temporary health',
    effect: { kind: 'temporaryHealth', amount: { value: 100, stat: undefined } },
    variables: { temphpBoost: -200 },
  },
];

test.each(negativeCombatAmountCases)(
  'clamps negative displayed $kind amounts to zero',
  ({ effect, variables }) => {
    const allVariables = {
      power: 100,
      artefactpower: 100,
      hp: 1000,
      maxhp: 1000,
      maxbarrier: 1000,
      converted: 1,
      ...variables,
    };
    const text = describeTechniqueEffects(
      undefined,
      [effect],
      [],
      makeEntity(),
      () => {},
      allVariables,
      [],
      new Set(),
    );
    const values = evaluateTechniqueEffectValues([effect], allVariables, makeEntity());

    expect(text).toContain('<num>0</num>');
    expect(values['[0].amount']).toBe(0);
  },
);

test.each(percentageEffects)('styles the percent unit with its $kind value', (effect) => {
  const text = describeTechniqueEffects(
    undefined,
    [effect],
    [],
    makeEntity(),
    () => undefined,
    { maxhp: 1000, hp: 1000, maxbarrier: 600, power: 100, converted: 1 },
    [],
    new Set(),
  );
  const html = expandTooltipTags(text);
  expect(html).toContain('<span class="tooltip-num">25%</span>');
  expect(html).not.toMatch(/<\/span>\s*%/);
});

test('names both defenses in conversion tooltips (#13740)', () => {
  for (const source of ['barrier', 'temphp'] satisfies ('barrier' | 'temphp')[]) {
    const tooltip = describeTechniqueEffects(
      undefined,
      [
        {
          kind: 'convertDefense',
          source,
          fraction: { value: 0.2, stat: undefined },
          max: { value: 0.8, stat: 'artefactpower' },
        },
      ],
      [],
      makeEntity(),
      () => {},
      { artefactpower: 100000 },
      [],
      new Set<string>(),
    );
    expect(tooltip).toContain('Barrier');
    expect(tooltip).toContain('Temporary Health');
    expect(tooltip).not.toContain('undefined');
  }
});
