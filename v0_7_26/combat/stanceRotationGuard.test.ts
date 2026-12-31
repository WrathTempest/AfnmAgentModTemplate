import { describe, expect, test } from 'vitest';
import { updatePartyMemberStance } from './roundHandling';
import type { CombatEntity, StanceRule } from '../types/entity';
import type { CurrentCombatState } from '../types/combat';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (overrides: Partial<CombatEntity> = {}): CombatEntity =>
  ({
    entityType: 'Lifeform',
    image: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: 1000, maxhp: 1000, power: 100 },
    stance: { name: 'A', techniques: [] },
    stances: [
      { name: 'A', techniques: [] },
      { name: 'B', techniques: [] },
    ],
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
    isPartyMember: true,
    partyMemberIndex: 0,
    ...overrides,
  }) as unknown as CombatEntity;

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

describe('stance rotation guard - infinite loop when all conditions are false', () => {
  // Regression: getNextPartyMemberStanceRule used `while (true)` and only
  // returned when a rule's condition passed. If every rule's condition
  // evaluates false, it cycled the index forever and hung the game (which
  // forced a hard power-off, the trigger for the reported save loss). The loop
  // is now bounded to one full cycle with a "keep current stance" fallback.
  test('terminates and keeps the current stance', () => {
    const alwaysFalse: StanceRule[] = [
      { kind: 'single', stance: 'B', condition: '1 > 2' },
      { kind: 'single', stance: 'A', condition: '1 > 2' },
    ];

    const member = makeEntity({
      stance: { name: 'A', techniques: [] } as unknown as CombatEntity['stance'],
      stanceRotation: alwaysFalse,
    });
    const opponent = makeEntity({ entityType: 'Enemy' });
    const state = makeCombatState(member, opponent);

    // Before the fix this call never returned (infinite loop). It must now
    // complete and leave the stance unchanged.
    updatePartyMemberStance(member, opponent, state);

    expect(member.stance.name).toBe('A');
  });
});
