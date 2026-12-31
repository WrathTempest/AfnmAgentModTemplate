import { describe, expect, it } from 'vitest';
import type { BattleUnit } from '../../types/battle';
import type { BattleVisualEvent } from '../../types/battleSimulation';
import { mirageShelter } from './illusion/veilFolds/specials/mirageShelter';
import { guardBreakingFist } from './fist/warCadence/specials/guardBreakingFist';
import { battleGuardBreakingFistVfx } from '../vfx/actions/battle-guard-breaking-fist';
import { secondBodyVfx } from '../vfx/actions/second-body';
import { battleVfxChannel, battleVfxEvents, selectBattleArtVfx } from '../../battle/vfx';

const units: Pick<BattleUnit, 'id' | 'side'>[] = [
  { id: 1, side: 'ally' },
  { id: 2, side: 'enemy' },
  { id: 3, side: 'ally' },
];
function event(overrides: Partial<BattleVisualEvent> = {}): BattleVisualEvent {
  return {
    id: 1,
    time: 2,
    kind: 'damage',
    caster: 1,
    target: 2,
    from: { x: 2, y: 2 },
    to: { x: 3, y: 2 },
    art: guardBreakingFist,
    ...overrides,
  };
}

describe('battle art VFX', () => {
  it('uses the art override and retains authored choreography and sprite metadata', () => {
    const [attack] = selectBattleArtVfx(guardBreakingFist, false);
    expect(attack.action).toBe(battleGuardBreakingFistVfx);
    expect(attack.choreography.delivery).toBe('sweep');
    expect(attack.choreography.material).toBe(battleGuardBreakingFistVfx.material);
    expect(attack.choreography.impact).toBe(battleGuardBreakingFistVfx.impact);
    expect(selectBattleArtVfx(mirageShelter, true)[0].action).toBe(secondBodyVfx);
    expect(selectBattleArtVfx(guardBreakingFist, false)).toBe(
      selectBattleArtVfx(guardBreakingFist, false),
    );
  });

  it('uses actual recipients for hostile statuses, allied protection, healing and summons', () => {
    expect(battleVfxChannel(event({ kind: 'createBuff' }), units)).toBe(false);
    expect(battleVfxChannel(event({ kind: 'createBuff', target: 3 }), units)).toBe(true);
    expect(battleVfxChannel(event({ kind: 'heal', target: 1 }), units)).toBe(true);
    expect(battleVfxChannel(event({ kind: 'summon', target: 4 }), units)).toBe(true);
    expect(battleVfxChannel(event({ kind: 'cleanse', target: 2 }), units)).toBe(false);
    expect(battleVfxChannel(event({ kind: 'cleanse', target: 3 }), units)).toBe(true);
    expect(battleVfxChannel(event({ kind: 'consumeBuff', target: 1 }), units)).toBeUndefined();
    expect(battleVfxChannel(event({ kind: 'move', target: 2 }), units)).toBe(false);
    expect(battleVfxChannel(event({ kind: 'move', target: 1 }), units)).toBe(true);
    expect(battleVfxChannel(event({ kind: 'release' }), units)).toBeUndefined();
  });

  it('groups simultaneous effects while retaining distinct recipients, pulses and channels', () => {
    const events = battleVfxEvents(
      [
        event(),
        event({ id: 2, kind: 'stun' }),
        event({ id: 3, kind: 'barrier', target: 1 }),
        event({ id: 4, kind: 'createBuff', target: 1 }),
        event({ id: 5, target: 3 }),
        event({ id: 6, time: 2.15 }),
      ],
      units,
    );
    expect(events.map((entry) => entry.event.id)).toEqual([1, 3, 5, 6]);
    expect(events.map((entry) => entry.support)).toEqual([false, true, false, false]);
  });
});
