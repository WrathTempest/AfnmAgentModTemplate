import type { BattleUnit } from '../../types/battle';
import type { BattleArt } from '../../types/battleArt';
import type { BattleActor } from '../../types/battleSimulation';

export type InspectedBattleUnit = BattleUnit &
  Partial<Pick<BattleActor, 'cast' | 'used' | 'defeated'>>;

export function battleArtState(art: BattleArt, unit: InspectedBattleUnit, time: number) {
  const cast = unit.cast?.context.art.name === art.name ? unit.cast : undefined;
  const castRemaining = cast ? Math.max(0, cast.ends - time) : 0;
  const cooldownRemaining = Math.max(0, (unit.cooldowns[art.name] ?? 0) - time);
  const spent =
    (art.type === 'lifesaving' && unit.lifesavingUsed) ||
    (art.oncePerBattle && unit.used?.includes(art.name)) ||
    false;
  return {
    casting: castRemaining > 0,
    castRemaining,
    castProgress:
      cast && cast.ends > cast.starts
        ? Math.min(1, Math.max(0, (time - cast.starts) / (cast.ends - cast.starts)))
        : 0,
    cooldownRemaining,
    cooldownProgress: art.cooldown > 0 ? Math.min(1, cooldownRemaining / art.cooldown) : 0,
    spent,
    charging: !cast && !!art.finisher && unit.finisherQi < art.finisher.requiredQi,
    defeated: unit.defeated || unit.hp <= 0,
  };
}
