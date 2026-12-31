import { beforeAll, describe, expect, it } from 'vitest';
import type { CurrentCombatState } from '../../../types/combat';
import { createBuff } from '../../../combat/effects/createBuff';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { registerExecuteBuffFunc } from '../../../combat/effects/executeBuffRef';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import {
  aspectType,
  clouds,
  thunderAspect,
  galeAspect,
  mistAspect,
  monsoonAspect,
  blizzardAspect,
} from '../../techniques/cloud/cloud';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { getActualStat } from '../../../util/getActualStat';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { sinewBoundPlatings } from './sinewBoundPlating';

beforeAll(() => {
  registerExecuteBuffFunc(executeBuff);
  registerTriggerEffectFunc(triggerEffectsImpl);
});

describe('Dragon Sinew Plating', () => {
  it.each(sinewBoundPlatings)(
    '$name shares a capped, decaying boon across all Storm Aspects',
    (item) => {
      const player = createDefaultEntity();
      const enemy = createDefaultEntity();
      const armorBuff = item.buffs?.[0]?.buff;
      if (!armorBuff) throw new Error('Missing clothing buff');
      player.buffs = [{ ...armorBuff }];
      const combatState: CurrentCombatState = {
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
      };

      const gain = (buff: typeof clouds, stacks: number) =>
        createBuff(buff, stacks, player, enemy, [], 0, combatState, true, []);
      const boon = () => player.buffs.find((buff) => buff.name === 'Draconic Boon');
      gain(clouds, 20);
      expect(boon()).toBeUndefined();

      // A future Aspect must work without adding its name to the clothing.
      const futureAspect = { ...clouds, name: 'Future Aspect', buffType: aspectType };
      gain({ ...clouds, name: 'Unrelated category', buffType: 'Other' }, 5);
      expect(boon()).toBeUndefined();
      const aspects = [
        thunderAspect,
        galeAspect,
        mistAspect,
        monsoonAspect,
        blizzardAspect,
        futureAspect,
      ];
      for (const [index, aspect] of aspects.entries()) {
        gain(aspect, 3);
        expect(boon()?.stacks).toBe((index + 1) * 3);
        expect(player.buffs.find((buff) => buff.name === aspect.name)?.stacks).toBe(3);
      }

      const actualMax = {
        maxhp: player.stats.maxhp,
        maxtoxicity: player.stats.maxtoxicity,
        maxbarrier: player.stats.maxbarrier,
      };
      for (const stat of ['damageBoost', 'barrierBoost', 'healingBoost'] as const) {
        expect(getActualStat(stat, player, actualMax)).toBe(player.stats[stat] + 18);
      }
      gain(monsoonAspect, 100);
      expect(boon()?.stacks).toBe(50);
      gain(blizzardAspect, 10);
      expect(boon()?.stacks).toBe(50);
      expect(player.buffs.filter((buff) => buff.name === 'Draconic Boon')).toHaveLength(1);

      for (const remaining of [25, 12, 6, 3, 1, 0]) {
        const current = boon();
        if (!current) throw new Error('Missing boon before decay');
        executeBuff(current.onRoundEffects ?? [], current, player, enemy, combatState, []);
        expect(boon()?.stacks ?? 0).toBe(remaining);
        for (const stat of ['damageBoost', 'barrierBoost', 'healingBoost'] as const) {
          expect(getActualStat(stat, player, actualMax)).toBe(player.stats[stat] + remaining);
        }
      }
      const tooltip = getBuffTooltipString(armorBuff).tooltip;
      expect(tooltip).toContain('Storm Aspect');
      expect(tooltip).toContain('Draconic Boon');
      expect(tooltip).not.toContain('{intercept');
      const generatedTooltip = getBuffTooltipString({ ...armorBuff, tooltip: undefined }).tooltip;
      expect(generatedTooltip).toContain('Storm Aspect');
      expect(generatedTooltip).not.toContain('any matching buff');
      const categoryPlaceholder = getBuffTooltipString({
        ...armorBuff,
        tooltip: 'Each time you gain {buff}.',
        interceptBuffEffects: [{ buffType: aspectType, effects: [] }],
      }).tooltip;
      expect(categoryPlaceholder).toContain('Storm Aspect');
      expect(categoryPlaceholder).not.toContain('{buff}');
    },
  );
});
