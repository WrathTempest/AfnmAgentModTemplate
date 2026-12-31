import type { PlayerEntity } from '../types/entity';
import type { ItemDesc } from '../types/item';
import type { GemEquipmentSlot } from './attunementGems';
import { getEquippedFlames } from './equippedFlames';

interface GemEquipmentEntry {
  item: ItemDesc | undefined;
  slot: GemEquipmentSlot;
}

export const getGemEquipmentSlots = (player: PlayerEntity): GemEquipmentEntry[] => [
  { item: player.clothing, slot: { kind: 'clothing' } },
  { item: player.mount, slot: { kind: 'mount' } },
  { item: player.cauldron, slot: { kind: 'cauldron' } },
  ...getEquippedFlames(player).map((item, index): GemEquipmentEntry => ({
    item,
    slot: { kind: 'flame', index },
  })),
  ...player.talismans.map((item, index): GemEquipmentEntry => ({
    item,
    slot: { kind: 'talisman', index },
  })),
  ...player.artefacts.map((item, index): GemEquipmentEntry => ({
    item,
    slot: { kind: 'artefact', index },
  })),
];
