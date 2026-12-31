import {
  getBattleTargetRange,
  getBattleArtResource,
  getBattleEffectTargetting,
  getBattleFieldTargetting,
} from '../../battle/targetting';
import { describe, expect, it } from 'vitest';
import type { BattleArt, BattleArtEffect, BattleBuff, BattleRange } from '../../types/battleArt';
import type { LazyScope } from '../../util/variableScope';
import { evaluateScaling } from '../../util/evaluateScaling';
import {
  getBattleTargetting,
  getBattleTargetGroup,
  getBattleEffectTarget,
} from '../../battle/targetting';
import { evalExpNoFloor } from '../../util/evalExpNoFloor';
import { battleArts as allBattleArts } from './battleArts';
import { battleBuffMap } from './battleBuffs';
import { battleBuffs } from './battleBuffs';
import { stormCanopy } from './cloud/stormCanopy/stormCanopy';
import { finalDetonationStatus } from './none/buffs/finalDetonation';
import { flag } from '../../util/flag';
type ResourceGrant = Extract<BattleArtEffect, { kind: 'createBuff' }> & {
  buff: BattleBuff;
};
function isResourceGrant(effect: BattleArtEffect): effect is ResourceGrant {
  return effect.kind === 'createBuff' && effect.buff.canStack;
}
const schools = ['enlightenment', 'illusion', 'fate'];
const battleArts = allBattleArts.filter(
  (art) => schools.includes(art.school) || art.school === 'none',
);
const ranges: BattleRange[] = ['touch', 'close', 'far'];
const sample: Record<string, number> = {
  power: 100,
  maxhp: 2000,
  consumed: 3,
  recipients: 12,
  stacks: 3,
  [flag(stormCanopy.name)]: 12,
  thunderTension: 12,
};
function nested(effects: BattleArtEffect[]): BattleArtEffect[] {
  return effects.flatMap((effect) => [
    effect,
    ...(effect.kind === 'field' ? nested(effect.effects) : []),
    ...(effect.kind === 'damage' ? nested(effect.finalEffects ?? []) : []),
  ]);
}
describe('legacy lifeform and monster art budgets', () => {
  it('keeps temporary protection below immunity without requiring shared bonus groups', () => {
    const modifiers = [
      ...allBattleArts.flatMap((art) =>
        nested(art.effects).flatMap((effect) =>
          effect.kind === 'createBuff' && !effect.buff.canStack
            ? Object.entries(effect.buff.stats ?? {})
            : [],
        ),
      ),
      ...battleBuffs.flatMap((status) => Object.entries(status.stats ?? {})),
    ];
    for (const [stat, scaling] of modifiers) {
      const amount = evaluateScaling(scaling, sample, 1);
      expect(Number.isFinite(amount)).toBe(true);
      if (stat === 'damageReduction') expect(amount).toBeLessThan(100);
    }
  });
  it('centers corpse explosions and field ticks on their actual source', () => {
    for (const name of [finalDetonationStatus.name]) {
      const status = battleBuffMap[name];
      const damage = status.triggeredEffects?.[0].effects.find(
        (effect) => effect.kind === 'damage',
      );
      if (!damage || !status.targetting) throw new Error(`Missing death area: ${name}`);
      const group = getBattleTargetGroup(
        { name: status.name, targetting: status.targetting },
        damage.targetting,
      );
      expect(group.type).toBe('circle');
      if ('center' in group) expect(group.center).toBe('source');
    }
    for (const art of battleArts)
      for (const field of nested(art.effects).filter((effect) => effect.kind === 'field'))
        for (const effect of nested(field.effects)) {
          const group = getBattleTargetGroup(
            { name: art.name, targetting: getBattleFieldTargetting(field) },
            getBattleEffectTargetting(effect),
          );
          if (group.type === 'circle') expect(group.center, art.name).toBe('source');
        }
  });
  it('waits for room for a full host instead of paying for clipped summon counts', () => {
    for (const art of battleArts) {
      for (const effect of art.effects) {
        if (
          effect.kind !== 'summon' ||
          effect.amount.value <= 1 ||
          !art.condition ||
          art.condition.kind !== 'condition'
        )
          continue;
        const needed = evaluateScaling(effect.amount, sample, 1);
        const scope = (count: number): LazyScope => ({
          get: () => undefined,
          getObject: (key) => (key === 'owned' ? { [flag(effect.unit.name)]: count } : undefined),
        });
        expect(
          evalExpNoFloor(art.condition.condition, scope(effect.maxActive - needed)),
          art.name,
        ).toBeTruthy();
        expect(
          evalExpNoFloor(art.condition.condition, scope(effect.maxActive - needed + 1)),
          art.name,
        ).toBeFalsy();
      }
    }
  });

  it('keeps payments affordable and on the holder established by the Martial', () => {
    for (const builder of battleArts.filter(
      (art) => art.type === 'martial' && getBattleArtResource(art),
    )) {
      const gain = builder.effects
        .filter(isResourceGrant)
        .find((effect) => effect.buff.name === getBattleArtResource(builder));
      if (!gain) throw new Error(`Missing resource gain: ${builder.name}`);
      const resource = battleBuffMap[gain.buff.name];
      const cap = resource.maxStacks ? evaluateScaling(resource.maxStacks, sample, 1) : Infinity;
      for (const special of battleArts.filter(
        (art) =>
          art.type === 'special' && getBattleArtResource(art) === getBattleArtResource(builder),
      )) {
        for (const requirement of special.requirements ?? []) {
          expect(requirement.amount, special.name).toBeLessThanOrEqual(cap);
          expect(requirement.target ?? special.targetting.target, special.name).toBe(
            getBattleEffectTarget(builder, gain),
          );
        }
        for (const payment of special.costs ?? []) {
          expect(
            evaluateScaling(payment.amount, { ...sample, [gain.buff.name]: cap }, 1),
            special.name,
          ).toBeLessThanOrEqual(cap);
          expect(payment.target ?? special.targetting.target, special.name).toBe(
            getBattleEffectTarget(builder, gain),
          );
        }
        if (special.targetting.target === 'enemy')
          expect(
            ranges.indexOf(getBattleTargetRange(getBattleTargetting(special))),
            special.name,
          ).toBeGreaterThanOrEqual(
            ranges.indexOf(getBattleTargetRange(getBattleTargetting(builder))),
          );
        expect(special.cooldown, special.name).toBeGreaterThanOrEqual(0);
      }
    }
  });
  it('bounds summoned hosts and limits how quickly permanent ones can be rebuilt', () => {
    for (const art of battleArts) {
      for (const effect of nested(art.effects).filter((entry) => entry.kind === 'summon')) {
        expect(effect.maxActive, art.name).toBeLessThanOrEqual(6);
        expect(evaluateScaling(effect.amount, sample, 1), art.name).toBeLessThanOrEqual(
          effect.maxActive,
        );
        expect(effect.endsOnSourceDefeat, art.name).toBe(true);
        if (effect.duration)
          expect(evaluateScaling(effect.duration, sample, 1), art.name).toBeLessThanOrEqual(12);
        else
          expect(effect.rebuildDelay ?? art.castTime + art.cooldown, art.name).toBeGreaterThanOrEqual(8);
      }
    }
  });

});
