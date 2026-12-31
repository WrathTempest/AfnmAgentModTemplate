import { describe, expect, it } from 'vitest';
import { rooms } from './rooms';
import { compressionAltarBuff, compressionAltarBreakthroughReward } from './compressionAltarRoom';
import { evaluateScaling } from '../../util/evaluateScaling';
import { scalingBonusSuffix } from '../../components/tooltip/tooltipUtils';

describe('room effectiveness annotations', () => {
  it('explicitly classifies every meditation and crafting room output', () => {
    for (const room of rooms) {
      if (room.kind !== 'buff' && room.kind !== 'crafting') continue;
      for (const buff of room.buffs) {
        for (const amount of Object.values(buff.stats ?? {})) {
          expect(typeof amount.scalesWithRoomEffectiveness, `${room.name}: stat output`).toBe(
            'boolean',
          );
        }
        if (room.kind === 'buff') {
          for (const buff of room.buffs) {
            if (buff.speed !== undefined)
              expect(buff.speedScalesWithRoomEffectiveness, room.name).toBe(true);
            if (buff.charisma !== undefined)
              expect(buff.charismaScalesWithRoomEffectiveness, room.name).toBe(true);
            for (const effect of buff.onCombatStartEffects ?? []) {
              if ('amount' in effect)
                expect(typeof effect.amount.scalesWithRoomEffectiveness, room.name).toBe('boolean');
            }
          }
        }
      }
    }
  });

  it('scales annotated effects but leaves compression mechanics fixed', () => {
    const room = rooms.find((room) => room.name === 'Dantian Energizer (V)');
    if (room?.kind !== 'buff') throw new Error('Missing barrier room');
    const amount = room.buffs[0].stats?.barrierMitigation;
    if (!amount) throw new Error('Missing barrier mitigation');
    expect(evaluateScaling(amount, { roomEffectiveness: 50 }, 1)).toBe(6);
    expect(scalingBonusSuffix(amount, { roomEffectiveness: 50 })).toContain('(+50%)');
    const reward = compressionAltarBreakthroughReward?.combatStats?.power;
    if (!reward) throw new Error('Missing altar reward');
    expect(reward.scalesWithRoomEffectiveness).toBe(false);
    expect(evaluateScaling(reward, { power: 1000, roomEffectiveness: 50 }, 1)).toBe(30);
    expect(compressionAltarBuff.onRoundEffects?.[0]).toMatchObject({
      amount: { scalesWithRoomEffectiveness: false },
    });
  });
});
