import { describe, expect, it } from 'vitest';
import { allOutAttack } from './allOutAttack';
import { alliedFormation, alliedFormationBuff } from './alliedFormation';
import { rank5 } from './rank5';

describe('Star Observer rank 5 techniques', () => {
  it('contains the two approved ally techniques without droplet costs', () => {
    expect(rank5).toEqual([allOutAttack, alliedFormation]);
    expect(allOutAttack.dropletCost).toBeUndefined();
    expect(alliedFormation.dropletCost).toBeUndefined();
  });

  it('compounds Allied Convergence damage by 50% per ally', () => {
    const [damage] = allOutAttack.effects;
    if (damage.kind !== 'damage') throw new Error('Expected a damage effect');

    expect(damage.amount.value).toBe(2);
    expect(damage.amount.stat).toBe('power');
    expect(damage.amount.eqn).toBe('1.5 ^ ally_count');
  });

  it('gives Allied Formation a fixed three-round duration', () => {
    const [grant] = alliedFormation.effects;
    if (grant.kind !== 'buffSelf') throw new Error('Expected a buffSelf effect');

    expect(grant.amount.value).toBe(3);
    expect(alliedFormationBuff.onRoundEffects).toEqual([
      {
        kind: 'add',
        amount: {
          value: -1,
          stat: undefined,
        },
      },
    ]);
  });
});
