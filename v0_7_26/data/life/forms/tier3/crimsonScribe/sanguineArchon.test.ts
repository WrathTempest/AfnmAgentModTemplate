import { describe, expect, it } from 'vitest';
import { evaluateScaling } from '../../../../../util/evaluateScaling';
import { flag } from '../../../../../util/flag';
import type { Buff } from '../../../../../types/buff';
import {
  apotheosisDeathmarkInscription,
  apotheosisStrikeInscription,
} from './sanguineArchon';

const invocationDamage = (buff: Buff) => {
  const trigger = buff.triggeredBuffEffects?.find(
    (effect) => effect.trigger === 'invokeInscriptions',
  );
  const damage = trigger?.effects.find((effect) => effect.kind === 'damage');
  if (!damage || damage.kind !== 'damage') {
    throw new Error(`${buff.name} has no invocation damage effect`);
  }
  return damage.amount;
};

describe('Apotheosis Deathmark Inscription', () => {
  it('matches Apotheosis Strike at its low-health maximum and scales with Archon’s Sacrifice', () => {
    const variables = {
      power: 100,
      hp: 0,
      maxhp: 100,
      stacks: 1,
      [flag("Archon's Sacrifice")]: 2,
    };

    const deathmarkDamage = evaluateScaling(
      invocationDamage(apotheosisDeathmarkInscription),
      variables,
      1,
    );
    const strikeDamage = evaluateScaling(invocationDamage(apotheosisStrikeInscription), variables, 1);

    expect(deathmarkDamage).toBe(900);
    expect(deathmarkDamage).toBe(strikeDamage);
  });
});
