import type {
  BattleArt,
  BattleArtEffect,
  BattleArtTargetting,
  BattleTarget,
  BattleTargetGroup,
  BattleRange,
  BattleSelfTargetGroup,
  BattleFieldTargetGroup,
} from '../types/battleArt';
import type { BattleResolvedShape } from '../types/battleSimulation';
import { BATTLE_RANGE } from './rules';

const selfTarget: BattleSelfTargetGroup = { target: 'self' };

export function getBattleTargetting(
  art: Pick<BattleArt, 'name' | 'targetting'>,
): BattleArtTargetting {
  if (!art.targetting) throw new Error(`${art.name} has no targetting definition`);
  return art.targetting;
}

export function getBattleTargetGroup(
  art: Pick<BattleArt, 'name' | 'targetting'>,
  name?: string,
): BattleTargetGroup {
  if (name === 'self') return selfTarget;
  const targetting = getBattleTargetting(art);
  if (name === undefined) return targetting;
  const group = targetting.named?.[name];
  if (!group) throw new Error(`${art.name} has no targetting group named ${name}`);
  return group;
}

export function getBattleTargetRange(group: BattleTargetGroup): BattleRange {
  return group.target === 'self' ? 'touch' : group.type === 'all' ? 'far' : group.range;
}

export function getBattleEffectTargetting(effect: BattleArtEffect): string | undefined {
  return effect.kind === 'damageSelf'
    ? 'self'
    : effect.kind === 'field'
      ? effect.placement
      : effect.targetting;
}

/** Resolve the field's implicit center into the engine's shared target format. */
export function getBattleFieldTargetting(
  field: Extract<BattleArtEffect, { kind: 'field' }>,
): BattleArtTargetting {
  const group = (targetting: BattleFieldTargetGroup): BattleTargetGroup => {
    const center: { center: 'source' } = { center: 'source' };
    switch (targetting.type) {
      case 'circle':
      case 'cone':
      case 'line':
        return { ...targetting, ...center };
      default:
        return targetting;
    }
  };
  return {
    ...group(field.targetting),
    named: field.targetting.named
      ? Object.fromEntries(
          Object.entries(field.targetting.named).map(([name, targetting]) => [
            name,
            group(targetting),
          ]),
        )
      : undefined,
  };
}

export function getBattleEffectTarget(art: BattleArt, effect: BattleArtEffect): BattleTarget {
  return getBattleTargetGroup(art, getBattleEffectTargetting(effect)).target;
}

export function getBattleCastingTarget(art: BattleArt): BattleTarget {
  const group = getBattleTargetting(art);
  if (group.type === 'all') return 'self';
  return group.type === 'circle' && group.center !== 'target' ? group.center : group.target;
}

export function getBattleTargetShape(group: BattleTargetGroup): BattleResolvedShape | undefined {
  switch (group.type) {
    case 'circle':
      return { kind: 'circle', radius: BATTLE_RANGE[group.range] };
    case 'cone':
      return {
        kind: 'cone',
        radius: BATTLE_RANGE[group.range],
        angle: group.angle,
      };
    case 'line':
      return {
        kind: 'line',
        length: BATTLE_RANGE[group.range],
        width: BATTLE_RANGE[group.width],
      };
    default:
      return undefined;
  }
}

/* The resource comes from authored effects and costs, rather than duplicate metadata. */
export function getBattleArtResource(art: BattleArt): string | undefined {
  if (art.costs?.[0]) return art.costs[0].resource;
  for (const effect of art.effects) {
    if (effect.kind !== 'createBuff' || !effect.buff.canStack) continue;
    if (effect.buff.school === art.school) return effect.buff.name;
  }
  return art.costs?.[0]?.resource;
}
