import { beforeAll, describe, expect, test } from 'vitest';
import type { Buff, BuffEffect } from '../../../types/buff';
import type { Character } from '../../../types/character';
import type { CurrentCombatState } from '../../../types/combat';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { starRaiders } from './starRaiders';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

function setup(character: Character) {
  const definition = character.followInteraction?.buff;
  if (!definition) throw new Error('Missing companion buff');
  const buff: Buff = {
    ...definition,
    internalState: { ...definition.internalState },
    name: character.name,
    icon: character.portrait,
  };
  const player = createDefaultEntity();
  player.buffs = [buff];
  player.stats.maxbarrier = 1e12;
  const enemy = createDefaultEntity();
  enemy.entityType = 'Enemy';
  enemy.stats.hp = 1e12;
  enemy.stats.maxhp = 1e12;
  const combat: CurrentCombatState = {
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
    noCrit: true,
  };
  const run = (effects: BuffEffect[] | undefined) => {
    const active = player.buffs.find((b) => b.name === buff.name);
    if (!active) throw new Error('Companion buff removed');
    executeBuff(effects ?? [], active, player, enemy, combat, []);
  };
  run(buff.onCombatStartEffects);
  return { buff, player, enemy, combat, run };
}

describe('Star Raider companion effects', () => {
  test.each(starRaiders)(
    '$name renders its effect tooltip without unresolved placeholders',
    (character) => {
      const { buff, player } = setup(character);
      const { tooltip } = getBuffTooltipString(buff, { entity: player });
      expect(tooltip.length).toBeGreaterThan(0);
      expect(tooltip).not.toMatch(/\{[^}]+\}|NaN|undefined/);
    },
  );
});
