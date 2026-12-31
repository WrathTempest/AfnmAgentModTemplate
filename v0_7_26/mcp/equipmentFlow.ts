import type { BreakthroughState } from '../types/breakthrough';
import type { CharactersState } from '../types/reduxState';
import { flameFamily, playerFlameSlots } from '../util/getFlameSlots';
import { getEquippedFlames, flameEquipment } from '../util/equippedFlames';
import { z } from 'zod';
import type { PlayerEntity, StoredEquipmentLoadout } from '../types/entity';
import type { InventoryItemState } from '../types/reduxState';
import type { ItemDesc, ItemKind } from '../types/item';
import { getFullItem } from '../util/getFullItem';
import { getItemKey } from '../util/itemMatching';
import { getArtefactSlots } from '../util/getArtefactSlots';
import { mechanics } from './gameMechanics';
import { defineGameFlow } from './gameFlows';

const slot = z.string().min(1).max(2048).nullable();
const equipmentSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    clothing: slot,
    mount: slot,
    cauldron: slot,
    flame: slot,
    supportFlame: slot.optional(),
    extraFlames: z.array(slot).optional(),
    talismans: z.array(slot).max(100),
    artefacts: z.array(slot).max(100),
  })
  .strict();

export function equipmentFlow(config: {
  player: PlayerEntity;
  breakthrough?: BreakthroughState;
  characters?: CharactersState;
  inventory: InventoryItemState[];
  reusablePool?: boolean;
  combatOnly?: boolean;
  commit: (name: string, equipment: NonNullable<StoredEquipmentLoadout['equipment']>) => void;
}) {
  const { player } = config;
  const equipped = [
    player.clothing,
    player.mount,
    player.cauldron,
    ...getEquippedFlames(player),
    ...player.talismans,
    ...player.artefacts,
  ].filter((item): item is ItemDesc => !!item);
  const available = new Map<string, InventoryItemState>();
  for (const item of [...config.inventory, ...equipped.map((item) => ({ ...item, stacks: 1 }))]) {
    const id = getItemKey(item);
    const previous = available.get(id);
    available.set(id, { ...item, stacks: (previous?.stacks ?? 0) + item.stacks });
  }
  const kinds = new Set<ItemKind>([
    'clothing',
    'mount',
    'cauldron',
    'flame',
    'talisman',
    'artefact',
  ]);
  const currentId = (item: ItemDesc | undefined) => (item ? getItemKey(item) : null);
  const schema = config.combatOnly
    ? equipmentSchema.extend({
        name: equipmentSchema.shape.name.describe('Optional request label. Disciple equipment has no saved loadout name.').default('Guidance'),
        cauldron: slot.default(null),
        flame: slot.default(null),
      })
    : equipmentSchema;
  return defineGameFlow(schema, {
    name: 'equip_loadout',
    description: config.combatOnly
      ? "Set the disciple's clothing, mount, talismans and artefacts from the guidance equipment pool. List occupied talismans and artefacts in slot order. The disciple has one unnamed equipment set."
      : 'Equip a complete loadout from owned item variant IDs, including items already equipped. Supply every slot, with null for empty slots. Validates ownership, item types, uniqueness and resulting slot capacity before applying the existing loadout switch. Condensation arts are configured in cultivation.',
    priority: 0,
    state: {
      name: player.currentEquipmentLoadout?.name,
      clothing: currentId(player.clothing),
      mount: currentId(player.mount),
      cauldron: currentId(player.cauldron),
      flame: currentId(player.flame),
      extraFlames: getEquippedFlames(player).slice(1).map(currentId),
      talismans: player.talismans.map(currentId),
      artefacts: player.artefacts.map(currentId),
      talismanSlots: player.socialStats.talismanslots,
      baseArtefactSlots: player.socialStats.artefactslots,
    },
    options: [...available].flatMap(([id, desc]) => {
      const item = getFullItem(desc);
      return kinds.has(item.kind) &&
        (!config.combatOnly || !['cauldron', 'flame'].includes(item.kind)) &&
        desc.stacks > 0
        ? [
            {
              id,
              name: item.name,
              kind: item.kind,
              quantity: desc.stacks,
              realm: item.realm,
              rarity: item.rarity,
              extraFlameSlots: item.kind === 'flame' || item.kind === 'cauldron' ? item.stats.extraFlameSlots : undefined,
              extraArtefactSlots: item.kind === 'artefact' ? item.extraArtefactSlots : undefined,
            },
          ]
        : [];
    }),
    optionDetails: (option) => {
      const item = typeof option.id === 'string' ? available.get(option.id) : undefined;
      return item ? { properties: item, ...mechanics(getFullItem(item)) } : {};
    },
    plan: (input) => {
      if (config.combatOnly && (input.cauldron || input.flame || input.supportFlame || input.extraFlames?.some(Boolean)))
        throw new Error('Only combat equipment is available.');
      const used = new Map<string, number>();
      const resolve = (id: string | null, kind: ItemKind): ItemDesc | undefined => {
        if (id === null) return undefined;
        const item = available.get(id);
        const count = (used.get(id) ?? 0) + 1;
        if (
          !item ||
          getFullItem(item).kind !== kind ||
          (!config.reusablePool && count > item.stacks)
        )
          throw new Error(`Unavailable ${kind} variant: ${id}`);
        used.set(id, count);
        return { ...item, stacks: 1 };
      };
      if (input.extraFlames && input.supportFlame) throw new Error('Specify extra flames only once.');
      const ids = [input.flame, ...(input.extraFlames ?? [input.supportFlame ?? null])];
      const orderedSlots = config.combatOnly ? [input.talismans, input.artefacts] : [ids];
      for (const slots of orderedSlots) {
        const empty = slots.indexOf(null);
        if (empty >= 0 && slots.slice(empty + 1).some(Boolean))
          throw new Error('An occupied slot cannot follow an empty slot in this list.');
      }
      const flames = ids.flatMap((id) => {
        const flame = resolve(id, 'flame');
        return flame ? [flame] : [];
      });
      const families = flames.map((desc) => flameFamily(getFullItem(desc)));
      if (new Set(families).size !== families.length) throw new Error('Each flame must be a different type.');
      const equipment = {
        clothing: resolve(input.clothing, 'clothing'),
        mount: resolve(input.mount, 'mount'),
        cauldron: resolve(input.cauldron, 'cauldron'),
        ...flameEquipment(flames),
        talismans: input.talismans.map((id) => resolve(id, 'talisman')),
        artefacts: input.artefacts.map((id) => resolve(id, 'artefact')),
      };
      if (
        (flames.length > 1 && flames.length > playerFlameSlots({ ...player, ...equipment }, config.breakthrough, config.characters)) ||
        equipment.talismans.length > player.socialStats.talismanslots ||
        equipment.artefacts.length > (config.combatOnly ? player.socialStats.artefactslots : getArtefactSlots({ ...player, artefacts: equipment.artefacts }))
      )
        throw new Error('The loadout exceeds its resulting slot capacity.');
      for (const slots of [equipment.talismans, equipment.artefacts]) {
        for (const [index, item] of slots.entries()) {
          if (!item) continue;
          const root = item.name.split('(')[0];
          const baseType = root.substring(0, root.length - 3);
          if (
            slots.some(
              (other, otherIndex) => otherIndex !== index && other?.name.startsWith(baseType),
            )
          )
            throw new Error(`Only one item of this type can be equipped: ${item.name}`);
        }
      }
      return { summary: input, commit: () => config.commit(input.name, equipment) };
    },
  });
}
