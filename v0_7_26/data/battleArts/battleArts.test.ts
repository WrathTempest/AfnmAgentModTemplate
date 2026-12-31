import { describe, expect, it } from 'vitest';
import type { BattleArtEffect, BattleBuff } from '../../types/battleArt';
import {
  getBattleTargetRange,
  getBattleArtResource,
  getBattleEffectTarget,
} from '../../battle/targetting';
import { evaluateScaling } from '../../util/evaluateScaling';
import { evalExpNoFloor } from '../../util/evalExpNoFloor';
import { battleArts, battleArtMap } from './battleArts';
import { fistArts } from './fist/fistArts';
import { noneArts } from './none/noneArts';
import { battleSchools, battleKnowledge, defaultBattleLoadout } from '../../battle/content';
import { soaringLeap } from './none/utility/soaringLeap';
import { unitedResolve } from './none/utility/unitedResolve';

type ResourceGrant = Extract<BattleArtEffect, { kind: 'createBuff' }> & {
  buff: BattleBuff;
};
function isResourceGrant(effect: BattleArtEffect): effect is ResourceGrant {
  return effect.kind === 'createBuff' && effect.buff.canStack;
}

describe('battle art catalogue', () => {
  it('funds both Fist Specials from the resource and holder established by their Martial', () => {
    const builders = fistArts.filter((art) => art.type === 'martial');
    expect(builders).toHaveLength(2);
    for (const builder of builders) {
      const resourceName = getBattleArtResource(builder);
      const gain = builder.effects.find(
        (effect): effect is ResourceGrant =>
          isResourceGrant(effect) && effect.buff.name === resourceName,
      );
      if (!gain) throw new Error(`Missing resource gain: ${builder.name}`);
      const specials = fistArts.filter(
        (art) => art.type === 'special' && getBattleArtResource(art) === resourceName,
      );
      expect(specials).toHaveLength(2);
      const cap = gain.buff.maxStacks ? evaluateScaling(gain.buff.maxStacks, {}, 1) : Infinity;
      for (const special of specials) {
        const payment = special.costs?.find((cost) => cost.resource === resourceName);
        if (!payment) throw new Error(`Missing resource payment: ${special.name}`);
        expect(payment.target ?? 'self').toBe(getBattleEffectTarget(builder, gain));
        expect(evaluateScaling(payment.amount, {}, 1)).toBeLessThanOrEqual(cap);
      }
    }
  });

  it('uses Lifesaving arts once below 30% Health and permits post-lethal effects only for death detonations', () => {
    for (const art of battleArts.filter((entry) => entry.type === 'lifesaving')) {
      if (art.condition?.kind !== 'condition')
        throw new Error(`Missing Health condition: ${art.name}`);
      expect(art.oncePerBattle).toBe(true);
      expect(evalExpNoFloor(art.condition.condition, { hp: 300, maxhp: 1000 })).toBeFalsy();
      expect(evalExpNoFloor(art.condition.condition, { hp: 299, maxhp: 1000 })).toBeTruthy();
      const armsOnDeath = art.effects.some(
        (effect) =>
          effect.kind === 'createBuff' &&
          !effect.buff.canStack &&
          effect.buff.triggeredEffects?.some((block) => block.trigger === 'defeated'),
      );
      expect(Boolean(evalExpNoFloor(art.condition.condition, { hp: 0, maxhp: 1000 }))).toBe(
        Boolean(armsOnDeath),
      );
    }
  });

  it('reserves United Resolve for an ally with an equipped, unfilled Finisher', () => {
    const condition = unitedResolve.targetting.condition;
    if (condition?.kind !== 'condition') throw new Error('Missing donation condition');
    expect(unitedResolve.targetting.target).toBe('ally');
    const eligible = (target: Record<string, number>) =>
      evalExpNoFloor(condition.condition, {
        get: () => undefined,
        getObject: (key) => (key === 'target' ? target : undefined),
      });
    expect(eligible({ finisherQi: 0, maxFinisherQi: 100 })).toBeTruthy();
    expect(eligible({ finisherQi: 0, maxFinisherQi: 0 })).toBeFalsy();
    expect(eligible({ finisherQi: 100, maxFinisherQi: 100 })).toBeFalsy();
  });

  it('offers only shared Utility and Lifesaving techniques to every cultivator school', () => {
    const shared = noneArts.filter((art) => art.type === 'utility' || art.type === 'lifesaving');
    for (const school of battleSchools) {
      const choices = battleKnowledge(school)
        .map((name) => battleArtMap[name])
        .filter((art) => art.type === 'utility' || art.type === 'lifesaving');
      expect(choices).toEqual(shared);
      for (const branch of [0, 1]) {
        const loadout = defaultBattleLoadout(school, branch);
        expect(shared).toContain(loadout.utility);
        expect(shared).toContain(loadout.lifesaving);
      }
    }
  });

  it('makes Soaring Leap land at Melee range and skips it when already in contact', () => {
    const movement = soaringLeap.effects.find((effect) => effect.kind === 'move');
    if (movement?.kind !== 'move' || soaringLeap.condition?.kind !== 'condition')
      throw new Error('Missing opening movement');
    expect(getBattleTargetRange(soaringLeap.targetting)).toBe('far');
    expect(7 - evaluateScaling(movement.amount, { distance: 7 }, 1)).toBe(1);
    expect(evalExpNoFloor(soaringLeap.condition.condition, { distance: 1 })).toBeFalsy();
  });
});
