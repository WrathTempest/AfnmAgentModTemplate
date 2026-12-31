import type { BattleArt, BattleArtType } from '../types/battleArt';
import type { BattleSide, BattleUnit } from '../types/battle';
import type { BattleVisualEvent } from '../types/battleSimulation';
import type { TechniqueVfxSelection } from '../screens/combat/vfx/techniqueVfx';
import { vfxHash } from '../screens/combat/vfx/techniqueVfx';
import {
  battlefieldChoreography,
  createActionChoreography,
} from '../screens/combat/vfx/choreographyMotion';
import { assertVfxAction } from '../data/vfx/validateVfxAction';
import { nativeVfx } from '../data/vfx/techniques/native';
import { battleArtMap } from '../data/battleArts/battleArts';
import { battleTreasureMap } from '../data/items/battleTreasures/battleTreasures';
import { battleTreasureArt } from './treasures';

const strengths: Record<BattleArtType, number> = {
  martial: 0.15,
  special: 0.55,
  utility: 0.3,
  finisher: 1,
  lifesaving: 0.7,
};
const selections = new WeakMap<BattleArt, Map<boolean, readonly TechniqueVfxSelection[]>>();

/** Resolve authored releases without consuming simulation randomness. An empty override is silent. */
export function selectBattleArtVfx(
  art: BattleArt,
  support: boolean,
): readonly TechniqueVfxSelection[] {
  // Battles capture whole arts. Resolve presentation from the current authored definition.
  const treasure = battleTreasureMap[art.name];
  art = battleArtMap[art.name] ?? (treasure ? battleTreasureArt(treasure) : art);
  const cached = selections.get(art) ?? new Map<boolean, readonly TechniqueVfxSelection[]>();
  selections.set(art, cached);
  const previous = cached.get(support);
  if (previous) return previous;
  const definitions = art.vfx ?? [nativeVfx];
  const strength = strengths[art.type];
  const result = definitions.flatMap((definition): TechniqueVfxSelection[] => {
    const pool = support ? definition.support : definition.attack;
    const seed = vfxHash(`${art.name}:${definition.name}:${support}`);
    const action = pool[seed % pool.length];
    if (!action) return [];
    assertVfxAction(action, support ? 'self' : 'other');
    // Local artwork is sized for the battlefield's unit portraits. Connections keep world positions.
    const choreography = battlefieldChoreography(
      createActionChoreography(action, strength, seed),
      strength,
      art.school === 'celestial',
    );
    return [{ definition, action, choreography, strength, share: 1 / definitions.length, support }];
  });
  cached.set(support, result);
  return result;
}

/** Resource bookkeeping has no release. Secondary effects use their actual recipient's side. */
export function battleVfxChannel(
  event: BattleVisualEvent,
  units: readonly Pick<BattleUnit, 'id' | 'side'>[],
  sides?: ReadonlyMap<number, BattleSide>,
): boolean | undefined {
  if (
    [
      'release',
      'defeat',
      'treasure',
      'setState',
      'consumeBuff',
      'convertResource',
      'damageSelf',
    ].includes(event.kind)
  )
    return undefined;
  if (event.kind === 'damage' || event.kind === 'stun') return false;
  if (['heal', 'barrier', 'finisherQi', 'summon', 'dodge'].includes(event.kind)) return true;
  const caster = sides ? sides.get(event.caster) : units.find((unit) => unit.id === event.caster)?.side;
  const target = sides ? sides.get(event.target) : units.find((unit) => unit.id === event.target)?.side;
  return caster !== undefined && target !== undefined ? caster === target : undefined;
}

/** A barrier plus empowerment, or damage plus stun, shares one visual per recipient and tick. */
export function battleVfxEvents(
  events: readonly BattleVisualEvent[],
  units: readonly Pick<BattleUnit, 'id' | 'side'>[],
): { event: BattleVisualEvent; support: boolean }[] {
  const seen = new Set<string>();
  const sides = new Map(units.map(unit => [unit.id, unit.side]));
  return events.flatMap((event) => {
    const support = battleVfxChannel(event, units, sides);
    if (support === undefined) return [];
    const key = `${event.caster}:${event.art.name}:${event.time}:${event.from.x}:${event.from.y}:${event.target}:${support}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ event, support }];
  });
}
