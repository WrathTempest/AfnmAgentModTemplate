import { describe, expect, it } from 'vitest';
import type { Buff } from '../types/buff';
import { scaleFlatEquipmentBuff } from './scaleFlatEquipmentBuff';

describe('scaleFlatEquipmentBuff', () => {
  it('scales only flat health, power, and barrier values', () => {
    const buff: Buff = {
      name: 'Equipment Scaling Test',
      icon: '',
      canStack: false,
      stacks: 1,
      stats: {
        maxhp: {
          value: 100_000,
          stat: undefined,
          max: { value: 150_000, stat: undefined },
        },
        maxbarrier: { value: 20_000, stat: undefined },
        power: { value: 0.25, stat: 'power' },
        resistance: { value: 30, stat: undefined },
        formationPartRecovery: { value: 1, stat: undefined },
      },
      onRoundStartEffects: [
        {
          kind: 'buffSelf',
          amount: { value: 1, stat: undefined },
          buff: {
            name: 'Generated Equipment Buff',
            icon: '',
            canStack: false,
            stacks: 1,
            stats: {
              maxbarrier: { value: 30_000, stat: undefined },
              power: { value: 100, stat: undefined },
            },
          },
        },
      ],
    };

    const scaled = scaleFlatEquipmentBuff(buff, 0.2);

    expect(scaled.stats?.maxhp?.value).toBe(20_000);
    expect(scaled.stats?.maxbarrier?.value).toBe(4_000);
    expect(scaled.stats?.power).toEqual(buff.stats?.power);
    expect(scaled.stats?.resistance).toEqual(buff.stats?.resistance);
    expect(scaled.stats?.formationPartRecovery).toEqual(buff.stats?.formationPartRecovery);
    expect(scaled.stats?.maxhp?.max?.value).toBe(30_000);
    const generated = scaled.onRoundStartEffects?.[0];
    expect(generated?.kind).toBe('buffSelf');
    if (generated?.kind !== 'buffSelf' || !('name' in generated.buff)) {
      throw new Error('Expected the equipment effect to generate a buff');
    }
    expect(generated.buff.stats?.maxbarrier?.value).toBe(6_000);
    expect(generated.buff.stats?.power).toEqual({ value: 20, stat: undefined });
    expect(buff.stats?.maxhp?.value).toBe(100_000);
  });
});
