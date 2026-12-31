// Regression test for issue #10579: the auto-template for consumeTarget
// effects used to leak raw {[i].amount}/{[i].buff}/{[i].amount.scaling}
// placeholders into the rendered tooltip.

import { describe, expect, test } from 'vitest';
import { describeTechniqueEffects } from './describeTechniqueEffects';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { TechniqueEffect } from '../../types/technique';

const makeEntity = (): CombatEntity =>
  ({
    realm: 'lifeFlourishing',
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
  } as unknown as CombatEntity);

const crushingWeight = (): Buff =>
  ({
    name: 'Crushing Weight',
    icon: 'crushingWeight.png',
    canStack: true,
    stacks: 1,
  } as Buff);

describe('consumeTarget auto-template substitution (issue #10579)', () => {
  test('a bare consumeTarget effect fully substitutes its placeholders', () => {
    const effects: TechniqueEffect[] = [
      {
        kind: 'consumeTarget',
        buff: crushingWeight(),
        amount: { value: 4, stat: undefined },
      },
    ];
    const variables = { power: 100000, artefactpower: 100000, converted: 1, hp: 1000, maxhp: 1000 };

    const tooltip = describeTechniqueEffects(
      undefined,
      effects,
      [],
      makeEntity(),
      () => {},
      variables,
      [],
      new Set<string>(),
    );

    expect(tooltip).toMatch(/remove <num>4<\/num>/);
    expect(tooltip).toContain('Crushing Weight');
    expect(tooltip).toContain('from enemy');
    expect(tooltip).not.toContain('{[0].amount}');
    expect(tooltip).not.toContain('{[0].buff}');
    expect(tooltip).not.toContain('{[0].amount.scaling}');
    expect(tooltip).not.toContain('{amount}');
    expect(tooltip).not.toContain('{buff}');
  });

  test('the Consume Gravity technique (heal + consumeTarget + buffSelf) substitutes every effect', () => {
    const singularity = (): Buff =>
      ({
        name: 'Singularity',
        icon: 'singularity.png',
        canStack: true,
        stacks: 1,
      } as Buff);

    const effects: TechniqueEffect[] = [
      {
        kind: 'heal',
        amount: { value: 2, stat: 'power' },
      },
      {
        kind: 'consumeTarget',
        buff: crushingWeight(),
        amount: { value: 4, stat: undefined },
      },
      {
        kind: 'buffSelf',
        buff: singularity(),
        amount: { value: 1, stat: undefined },
      },
    ];
    const variables = { power: 100000, artefactpower: 100000, converted: 1, hp: 1000, maxhp: 1000 };

    const tooltip = describeTechniqueEffects(
      undefined,
      effects,
      [],
      makeEntity(),
      () => {},
      variables,
      [],
      new Set<string>(),
    );

    expect(tooltip).toMatch(/<num>[^<]+<\/num>/);
    expect(tooltip).toContain('Crushing Weight');
    expect(tooltip).toContain('Singularity');
    expect(tooltip).toContain('from enemy');
    expect(tooltip).not.toContain('{[0].amount}');
    expect(tooltip).not.toContain('{[1].amount}');
    expect(tooltip).not.toContain('{[1].buff}');
    expect(tooltip).not.toContain('{[1].amount.scaling}');
    expect(tooltip).not.toContain('{[2].amount}');
    expect(tooltip).not.toContain('{[2].buff}');
    expect(tooltip).not.toMatch(/\{amount\}/);
    expect(tooltip).not.toMatch(/\{buff\}/);
  });
});
