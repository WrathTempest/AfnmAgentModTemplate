import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  initCombat,
  loseCombat,
  resolveBetweenRoundOutcome,
  winCombat,
} from '../../combat/combatActions';
import playerReducer from '../../store/slices/playerSlice';
import type { CombatLogEntry } from '../../types/combat';
import type { Buff } from '../../types/buff';
import type { EnemyEntity } from '../../types/entity';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { addMetric, maxMetric, minMetric } from '../../util/playerMetrics';
import { CombatMetrics, playerTournamentFinalId } from './combatMetrics';

vi.mock('../../util/playerMetrics', () => ({
  addMetric: vi.fn(),
  maxMetric: vi.fn(),
  minMetric: vi.fn(),
}));

const opponent: EnemyEntity = {
  name: 'Opponent',
  image: '',
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  stances: [{ name: 'Wait', techniques: [] }],
  stanceRotation: [{ kind: 'single', stance: 'Wait' }],
  rotationOverrides: [],
  drops: [],
};

function beginFight(buffs: Buff[] = []) {
  const fighter = createEnemyCombatEntity(opponent, {});
  fighter.entityType = 'Player';
  fighter.buffs.push(...buffs);
  return initCombat(
    {
      enemies: [opponent],
      player: playerReducer(undefined, { type: '@@init' }).player,
      playerState: fighter,
      enemyState: createEnemyCombatEntity(opponent, {}),
      breakthrough: undefined,
      background: '',
      screenEffect: 'dust',
    },
    {},
    [],
  );
}

describe('live combat metrics', () => {
  beforeEach(() => vi.clearAllMocks());

  it('counts streamed hits once across updates with an empty archive', () => {
    const fight = beginFight();
    const metrics = new CombatMetrics();
    const hit = {
      entity: 'Enemy',
      path: 'enemy.hit',
      message: 'Hit',
      meta: { damageTarget: 'Player', resolvedHit: 12 },
    } satisfies CombatLogEntry;
    metrics.update(fight, [hit], false);
    metrics.recordEntry(hit, 1);
    metrics.update(fight, [], false);
    metrics.recordEntry(hit, 2);
    metrics.recordEntry(hit, 2);
    expect(vi.mocked(addMetric).mock.calls.filter(([key]) => key === 'damageTaken')).toEqual([
      ['damageTaken', 12],
      ['damageTaken', 12],
      ['damageTaken', 12],
    ]);
  });

  it('attributes a lethal opening self-hit once, without claiming it as outgoing damage', () => {
    const initial = beginFight([
      {
        name: 'Martyred Zeal',
        icon: '',
        stats: undefined,
        canStack: false,
        stacks: 1,
        onCombatStartEffects: [
          { kind: 'damageSelf', damageType: 'true', amount: { value: 1e9, stat: undefined } },
        ],
      },
    ]);
    const metrics = new CombatMetrics();
    metrics.update(initial, initial.combatLog, false);
    const result = resolveBetweenRoundOutcome(initial);
    expect(result.combatState).toBe('defeat');
    metrics.update(result, result.combatLog, false);
    metrics.update(result, result.combatLog, false);
    expect(vi.mocked(addMetric).mock.calls.filter(([key]) => key === 'battlesFought')).toHaveLength(
      1,
    );
    expect(
      vi.mocked(addMetric).mock.calls.filter(([key]) => key === 'lethalEffects/Martyred Zeal'),
    ).toHaveLength(1);
    expect(maxMetric).not.toHaveBeenCalledWith('biggestHit', expect.anything());
  });

  it('credits each participating companion once even if their aid expires before victory', () => {
    const aid: Buff = {
      name: 'Aid',
      companionId: 'Pi Lip',
      icon: '',
      stats: {},
      canStack: false,
      stacks: 1,
    };
    const initial = beginFight([aid, { ...aid, name: 'Additional aid' }]);
    const metrics = new CombatMetrics();
    metrics.update(initial, [], false);
    const result = winCombat(initial);
    if (!result.playerState) throw new Error('Missing player');
    result.playerState.buffs = [];
    const fallen = createEnemyCombatEntity(opponent, {});
    fallen.name = 'Custom display name';
    fallen.companionSpecies = 'Mengbrek';
    result.playerState.fallenParty = [fallen];
    metrics.update(result, [], false);
    metrics.update(result, [], false);
    expect(
      vi.mocked(addMetric).mock.calls.filter(([key]) => key.startsWith('companionVictories/')),
    ).toEqual([['companionVictories/Pi Lip'], ['companionVictories/Mengbrek']]);
  });

  it('recognises only the player championship match, excluding byes and the third-place match', () => {
    const match = { isPlayer: true, secondKey: 'opponent' };
    const currentRound = { matches: [match] };
    const final = { tournamentId: 'card', currentRound };
    expect(playerTournamentFinalId(final)).toBe('card');
    expect(playerTournamentFinalId({ ...final, thirdPlaceRound: currentRound })).toBeUndefined();
    expect(
      playerTournamentFinalId({ ...final, currentRound: { matches: [match, match] } }),
    ).toBeUndefined();
    expect(
      playerTournamentFinalId({ ...final, currentRound: { matches: [{ isPlayer: true }] } }),
    ).toBeUndefined();
    expect(
      playerTournamentFinalId({
        ...final,
        currentRound: { matches: [{ ...match, isPlayer: false }] },
      }),
    ).toBeUndefined();
  });

  it('uses the max HP of the winning fighter in final records and ignores a retreat', () => {
    const initial = beginFight();
    if (!initial.playerState || !initial.enemyState) throw new Error('Missing fighters');
    initial.playerState.stats = { ...initial.playerState.stats, hp: 4, maxhp: 200 };
    initial.enemyState.stats = { ...initial.enemyState.stats, hp: 3, maxhp: 1_000 };
    const victory = winCombat(initial);
    new CombatMetrics().update(victory, [], true, 'card');
    new CombatMetrics().update(loseCombat(initial), [], true, 'card');
    initial.playerState.stats.hp = 0;
    const defeat = resolveBetweenRoundOutcome(initial);
    new CombatMetrics().update(defeat, [], true, 'card');
    expect(vi.mocked(minMetric).mock.calls).toEqual([
      ['closestTournamentFinalWinnerHpPercent/card/victory', 2],
      ['closestTournamentFinalWinnerHpPercent/card/defeat', 0.3],
    ]);
  });
});

it('tracks posted challenge outcomes without storing another player name or build ID', () => {
  const initial = beginFight();
  const victory = winCombat({ ...initial, roundNum: 3 });
  const run = new CombatMetrics();
  run.update(victory, [], false, undefined, 'postedSeal');
  run.update(victory, [], false, undefined, 'postedSeal');
  new CombatMetrics().update(victory, [], false, undefined, 'practice');
  expect(addMetric).toHaveBeenCalledWith('challengeBoardOutcomes/postedSeal/victory');
  expect(addMetric).toHaveBeenCalledWith('challengeBoardOutcomes/practice/victory');
  expect(
    vi
      .mocked(addMetric)
      .mock.calls.filter(([key]) => key === 'challengeBoardWinsByRealm/bodyForging'),
  ).toHaveLength(1);
  expect(minMetric).toHaveBeenCalledWith('fastestChallengeBoardVictoryRounds', 3);
});
