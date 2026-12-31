/**
 * Regression for issue #7241: the user reported that conditional stances on
 * the Manifested Life form did not behave the same as the Evoked Life form.
 *
 * Root cause was that the two forms routed through different stance selectors:
 *   - The player entity itself used the player-style `selectNextStoredStance`
 *     selector through `updatePlayerStanceFromRule`.
 *   - The Manifested form (player-as-enemy via `updateEnemyStance`) and Evoked
 *     form (party member via `updatePartyMemberStance`) each walked their own
 *     legacy `stanceRotation` / `rotationOverrides` arrays.
 *
 * Fix: when a combat entity carries `playerStyleStances` and `enemyStanceData`,
 * `updatePartyMemberStance` (and `updateEnemyStance`, which already had the
 * branch) routes through the shared `selectNextStoredStance` algorithm. Both
 * forms now evaluate the same `StoredStance` config the same way.
 *
 * These tests pin the consistency: when the unified selector is active, the
 * party-member path and the direct `selectNextStoredStance` call share the
 * same observable behaviour. They also confirm the legacy fallback still
 * works for any party member that has not been built with the player-style
 * stances.
 */

import { describe, expect, test } from 'vitest';
import { updatePartyMemberStance } from './roundHandling';
import { selectNextStoredStance } from './playerStanceHandling';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import type {
  CombatEntity,
  ConditionalCycle,
  StoredStance,
  StoredRule,
  RotationStoredRule,
} from '../types/entity';
import type { CurrentCombatState } from '../types/combat';
import { combatStatistics } from '../types/stat';
import type { CombatStatsMap } from '../types/stat';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const rotationRule = (position: number): StoredRule =>
  ({ kind: 'rotation', position }) as RotationStoredRule;

const stance = (name: string, rule: StoredRule): StoredStance => ({
  name,
  techniques: [],
  stanceRule: rule,
});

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

describe('updatePartyMemberStance - unified selector (issue #7241)', () => {
  test('legacy fallback path still resolves a single rotation rule', () => {
    // No playerStyleStances set: the party-member path falls back to the
    // legacy stanceRotation walk. This keeps every existing party-member
    // combat working without any change in data.
    const member = makeEntity({
      stanceRotation: [{ kind: 'single', stance: 'B' }],
      rotationOverrides: [],
      stance: { name: 'A', techniques: [] },
    });
    const opponent = makeEntity({ entityType: 'Enemy' });
    const state = makeCombatState(member, opponent);

    updatePartyMemberStance(member, opponent, state);

    expect(member.stance.name).toBe('B');
  });

  test('unified path keeps firing the same rotation stance while the selector says so', () => {
    // With playerStyleStances set, the party-member path delegates to the
    // shared selectNextStoredStance algorithm. A single rotation stance is
    // selected and then re-selected on every round (matching how
    // selectNextStoredStance behaves for a lone rotation stance).
    const storedStances: StoredStance[] = [stance('B', rotationRule(0))];
    const cycles: ConditionalCycle[] = [];
    const member = makeEntity({
      playerStyleStances: storedStances,
      playerStyleCycles: cycles,
      enemyStanceData: {
        playerStanceIndex: 0,
        usedPlayerStanceOpeners: [],
        lastPlayerStance: '',
        lastCycleKey: undefined,
      },
      stance: { name: 'A', techniques: [] },
    });
    const opponent = makeEntity({ entityType: 'Enemy' });
    const state = makeCombatState(member, opponent);

    updatePartyMemberStance(member, opponent, state);
    expect(member.stance.name).toBe('B');

    updatePartyMemberStance(member, opponent, state);
    expect(member.stance.name).toBe('B');
  });

  test('unified party-member path matches selectNextStoredStance on the same input', () => {
    // The whole point of the unification is that the party-member path and
    // the direct call to selectNextStoredStance see the same input the same
    // way. This test pins that contract: with the same stored stances and
    // the same fresh state, both paths pick the same stance.
    const storedStances: StoredStance[] = [stance('B', rotationRule(0))];
    const cycles: ConditionalCycle[] = [];
    const sharedState = {
      playerStanceIndex: 0,
      usedPlayerStanceOpeners: [],
      lastPlayerStance: '',
      lastCycleKey: undefined,
    };

    const member = makeEntity({
      playerStyleStances: storedStances,
      playerStyleCycles: cycles,
      enemyStanceData: { ...sharedState },
      stance: { name: 'A', techniques: [] },
    });
    const opponent = makeEntity({ entityType: 'Enemy' });
    const state = makeCombatState(member, opponent);

    // selectNextStoredStance always takes a variables scope, even when no
    // conditionals are involved. Build the real one to keep the call shape
    // honest with the production call site.
    const direct = selectNextStoredStance(
      storedStances,
      cycles,
      { ...sharedState },
      getVariablesFromEntity(member, opponent),
    );

    updatePartyMemberStance(member, opponent, state);

    expect(direct?.name).toBe('B');
    expect(member.stance.name).toBe(direct?.name);
  });
});