import type { BattleEncounter, BattleFormation, BattlePosition, BattleSide } from '../types/battle';
import type { BattleArt } from '../types/battleArt';
import type { BattleTreasureSlot } from '../types/battleTreasure';
import type { BattleTreasureItem } from '../types/item';
import { projectBattlePosition, unprojectBattlePosition } from './arenaGeometry';

export const BATTLE_TREASURE_SLOTS = 3;
export const BATTLE_TREASURE_SLOT_SIZE = 88;
// Includes room for the hit area and the deployment edge's perspective slope.
const TREASURE_EDGE_CLEARANCE = 64;

export function reconcileBattleTreasures(
  formation: BattleFormation,
  owned: readonly BattleTreasureItem[],
): BattleFormation {
  const seen = new Set<string>();
  const treasures = formation.treasures.slice(0, BATTLE_TREASURE_SLOTS).map((name) => {
    const augment = formation.treasureAugments?.[name];
    const item = owned.find(item => item.name === name && (!augment ||
      item.harmonyAugment?.type === augment.type && item.harmonyAugment.quality === augment.quality));
    const family = item?.family ?? name;
    if (!name || seen.has(family) || !item) return '';
    seen.add(family);
    return name;
  });
  return treasures.length === formation.treasures.length &&
    treasures.every((name, index) => name === formation.treasures[index])
    ? formation
    : { ...formation, treasures };
}

export function battleTreasurePosition(
  encounter: Pick<BattleEncounter, 'width' | 'depth'> &
    Partial<Pick<BattleEncounter, 'deploymentArea'>>,
  side: BattleSide,
  slot: number,
): BattlePosition {
  const inset = encounter.deploymentArea?.x ?? 1;
  const centreY = encounter.deploymentArea
    ? encounter.deploymentArea.y + encounter.deploymentArea.depth / 2
    : encounter.depth / 2;
  const edge = projectBattlePosition(
    {
      x: side === 'ally' ? inset : encounter.width - inset,
      y: centreY + (slot - (BATTLE_TREASURE_SLOTS - 1) / 2) * encounter.depth * 0.28,
    },
    encounter,
  );
  return unprojectBattlePosition(
    {
      x: edge.x + (side === 'ally' ? -TREASURE_EDGE_CLEARANCE : TREASURE_EDGE_CLEARANCE),
      y: edge.y,
    },
    encounter,
  );
}

export function battleTreasureSlots(
  catalogue: Record<string, BattleTreasureItem> = {},
  allies: string[] = [],
  enemies: string[] = [],
): BattleTreasureSlot[] {
  const sides: BattleSide[] = ['ally', 'enemy'];
  return sides.flatMap((side) => {
    const names = side === 'ally' ? allies : enemies;
    const families = names.filter(Boolean).map(name => catalogue[name]?.family ?? name);
    if (
      names.length > BATTLE_TREASURE_SLOTS ||
      new Set(families).size !== families.length
    )
      throw new Error('Equip up to three different battle treasures per side');
    return names.flatMap((name, slot) => {
      if (!name) return [];
      const definition = catalogue[name];
      if (!definition || definition.kind !== 'battle_treasure')
        throw new Error(`Unknown battle treasure: ${name}`);
      return [{ side, slot, definition }];
    });
  });
}

export function resolveOwnedBattleTreasures(
  catalogue: Record<string, BattleTreasureItem>, formation: BattleFormation, owned: readonly BattleTreasureItem[],
): Record<string, BattleTreasureItem> {
  const result = { ...catalogue };
  for (const name of formation.treasures.filter(Boolean)) {
    const wanted = formation.treasureAugments?.[name];
    const copies = owned.filter(item => item.name === name);
    const selected = wanted ? copies.find(item => item.harmonyAugment?.type === wanted.type && item.harmonyAugment.quality === wanted.quality) : copies[0];
    if (!selected) throw new Error(`The selected battle treasure is no longer owned: ${name}`);
    result[name] = selected;
  }
  return result;
}

const treasureArts = new WeakMap<BattleTreasureItem, BattleArt>();

/** Treasures use the existing effect resolver without becoming targetable units. */
export function battleTreasureArt(treasure: BattleTreasureItem): BattleArt {
  const previous = treasureArts.get(treasure);
  if (previous) return previous;
  const art: BattleArt = {
    name: treasure.name,
    displayName: treasure.displayName,
    icon: treasure.icon,
    type: 'utility',
    school: 'none',
    role: 'protector',
    castTime: 0,
    cooldown: 0,
    targetting: treasure.targetting ?? { target: 'self' },
    effects: [],
    vfx: treasure.vfx,
  };
  treasureArts.set(treasure, art);
  return art;
}
