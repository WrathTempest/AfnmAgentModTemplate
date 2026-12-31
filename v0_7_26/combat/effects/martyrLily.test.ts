import { beforeAll, describe, expect, test } from 'vitest';
import { martyrLilyPlant } from '../../data/techniques/blossom/manual/2/plantMartyrLily';
import type { CurrentCombatState } from '../../types/combat';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';
import { createBuff } from './createBuff';
import { fragrantBlossom, radiantBlossom } from '../../data/techniques/blossom/blossom';
import { captureArenaScene } from '../../screens/combat/presentation/scene';
import type { CombatEntity } from '../../types/entity';
import { damageSelf } from './damageSelf';
import { dealDamage } from './dealDamage';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState => ({
      player: undefined,
      playerState: player,
      breakthrough: undefined,
      playerStanceData: undefined,
      enemies: [],
      foughtEnemies: [],
      enemyState: enemy,
      lastEnemyStance: undefined,
      currentPhase: 0,
      allPhases: [],
      phaseTransitioning: false,
      roundNum: 1,
      roundState: undefined,
      consumedPills: 0,
      playerEffectTracking: {},
      enemyEffectTracking: {},
      stanceTracking: {},
      partyStanceTracking: {},
      pillTracking: {},
      autoUseRowTracking: {},
      loot: [],
      kills: [],
      qi: 0,
      combatState: undefined,
      combatLog: [],
      gameFlags: {},
      precalculatedLoot: [],
      lootBurstTriggered: false,
      lootBurstQueue: [],
    });

describe.each(['enemy', 'self'])('Martyr Lily after %s damage', (source) => {
  test.each([
    { damage: 700, hp: 300, consumed: false },
    { damage: 701, hp: 599, consumed: true },
    { damage: 1000, hp: 300, consumed: true },
    { damage: 1100, hp: 200, consumed: true },
    { damage: 1400, hp: -100, consumed: true },
  ])('damage $damage leaves $hp HP, consumed: $consumed', ({ damage, hp, consumed }) => {
    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    enemy.entityType = 'Enemy';
    player.buffs = [{ ...martyrLilyPlant.mature, stacks: 2, uniqueId: 'lily' }];
    const state = makeState(player, enemy);
    const variables = { power: 100, critchance: 0, critmultiplier: 1 };

    if (source === 'enemy') {
      dealDamage(
        damage,
        variables,
        enemy,
        player,
        [],
        'Attack',
        undefined,
        undefined,
        state,
        undefined,
        [],
        [],
        undefined,
        'combat.test',
      );
    } else {
      damageSelf(
        damage,
        variables,
        player,
        enemy,
        undefined,
        state,
        'Self damage',
        undefined,
        undefined,
        [],
        undefined,
        undefined,
        'combat.test',
      );
    }

    expect(player.stats.hp).toBe(hp);
    expect(player.buffs.some((buff) => buff.uniqueId === 'lily')).toBe(!consumed);
  });
});

 test('matures in place with visible battlefield artwork', () => {
  const player = createDefaultEntity();
  const enemy = createDefaultEntity();
  enemy.entityType = 'Enemy';
  const state = makeState(player, enemy);
  createBuff(martyrLilyPlant.growing, 1, player, enemy, [], 0, state, false, []);
  const growingId = player.buffs[0].uniqueId;
  for (const blossom of [radiantBlossom, fragrantBlossom]) {
    createBuff(blossom, 6, player, enemy, [], 0, state, false, []);
  }
  const mature = player.buffs.find(buff => buff.name === martyrLilyPlant.mature.name);
  expect(player.buffs.some(buff => buff.name === martyrLilyPlant.growing.name)).toBe(false);
  expect(mature?.stacks).toBe(martyrLilyPlant.mature.stacks);
  expect(mature?.combatImage).toMatchObject({position: 'ground', anchorId: growingId, image: martyrLilyPlant.mature.icon});
  const scene = captureArenaScene(state, 1);
  expect(scene.actors.find(actor => actor.id === 'player')?.buffs).toContainEqual(expect.objectContaining({ name: martyrLilyPlant.mature.name, stacks: mature?.stacks }));
});
