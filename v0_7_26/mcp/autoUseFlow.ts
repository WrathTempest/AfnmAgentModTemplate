import { z } from 'zod';
import { ruleConditionSchema } from '../../shared/gameMcp';
import type { AutoUseItem, AutoUseLoadout } from '../types/entity';
import type { Item } from '../types/item';
import { defineGameFlow } from './gameFlows';
import { mechanics } from './gameMechanics';
import { editableRuleBlocks } from '../util/storedRuleUtils';
import type { InventoryItemState } from '../types/reduxState';
import { getFullItem } from '../util/getFullItem';

export function autoUseItems(
  inventory: InventoryItemState[],
  current: AutoUseLoadout | undefined,
  eligible: (item: Item) => boolean,
): Item[] {
  const items = new Map<string, Item>();
  for (const slot of current?.slots ?? []) {
    if (!slot.item) continue;
    const item = getFullItem({ name: slot.item, stacks: 0 });
    if (eligible(item)) items.set(item.name, item);
  }
  for (const desc of inventory) {
    const item = getFullItem(desc);
    if (eligible(item))
      items.set(item.name, { ...item, stacks: (items.get(item.name)?.stacks ?? 0) + desc.stacks });
  }
  return [...items.values()];
}

export function combatItemConditionKeys(items: Item[]): string[] {
  const keys = new Set<string>();
  const effectSchema = z.array(
    z.object({ kind: z.string(), buff: z.object({ name: z.string() }).optional() }),
  );
  for (const item of items) {
    const result = effectSchema.safeParse('effects' in item ? item.effects : []);
    if (!result.success) continue;
    for (const effect of result.data) {
      if (effect.kind === 'buffSelf' && effect.buff) keys.add(effect.buff.name);
      if (effect.kind === 'buffTarget' && effect.buff) keys.add(`Target: ${effect.buff.name}`);
    }
  }
  return [...keys];
}

const autoUseSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    slots: z
      .array(
        z
          .object({
            item: z.string().min(1).nullable(),
            blocks: z
              .array(z.object({ conditions: z.array(ruleConditionSchema).min(1).max(10) }).strict())
              .min(1)
              .max(10)
              .optional(),
            rootOperator: z.enum(['AND', 'OR']).default('AND'),
            maxCount: z.number().int().min(1).optional(),
          })
          .strict(),
      )
      .max(100),
  })
  .strict();

export function autoUseFlow(config: {
  name: string;
  current: AutoUseLoadout | undefined;
  maxSlots: number;
  items: Item[];
  conditions: string[];
  itemConditions: (item: Item | undefined) => string[];
  values: (condition: string) => { value: number; label: string }[] | undefined;
  commit: (name: string, slots: AutoUseItem[]) => void;
}) {
  return defineGameFlow(autoUseSchema, {
    name: config.name,
    description:
      'Configure the whole ordered automatic-item loadout, including each item, condition blocks and maximum uses. null item leaves an empty slot. Omitted blocks mean unconditional use. AND joins OR blocks, OR joins AND blocks. Only eligible held or already slotted items are accepted. Reagents and pills may have different allowed conditions.',
    priority: 0,
    state: {
      name: config.current?.name,
      maxSlots: config.maxSlots,
      slots: config.current?.slots.map((slot) => ({
        item: slot.item ?? null,
        ...editableRuleBlocks(slot),
        maxCount: slot.maxCount,
      })),
    },
    options: [
      ...config.items.map((item) => ({
        kind: 'item',
        id: item.name,
        itemKind: item.kind,
        quantity: item.stacks,
        realm: item.realm,
      })),
      ...config.conditions.map((condition) => ({
        kind: 'condition',
        id: condition,
        values: config.values(condition),
      })),
    ],
    optionDetails: (option) => {
      const item = config.items.find((entry) => entry.name === option.id);
      return item ? { conditions: config.itemConditions(item), ...mechanics(item) } : {};
    },
    plan: ({ name, slots }) => {
      if (slots.length > config.maxSlots)
        throw new Error(`At most ${config.maxSlots} slots are available.`);
      const prepared: AutoUseItem[] = slots.map((slot, index) => {
        const item =
          slot.item === null ? undefined : config.items.find((entry) => entry.name === slot.item);
        if (slot.item && !item) throw new Error(`Slot ${index}: item is unavailable.`);
        const conditions = new Set(config.itemConditions(item));
        for (const block of slot.blocks ?? [])
          for (const condition of block.conditions) {
            if (
              !conditions.has(condition.condition) ||
              (condition.valueBuff && !conditions.has(condition.valueBuff))
            )
              throw new Error(`Slot ${index}: unknown or unsupported condition.`);
            if (!condition.valueBuff && condition.valueMultiplier !== undefined)
              throw new Error(`Slot ${index}: valueMultiplier requires valueBuff.`);
            const values = config.values(condition.condition);
            if (
              values &&
              (condition.valueBuff || !values.some((entry) => entry.value === condition.value))
            )
              throw new Error(`Slot ${index}: choose a listed condition value.`);
          }
        return { ...slot, item: slot.item ?? undefined };
      });
      return { summary: { name, slots: prepared }, commit: () => config.commit(name, prepared) };
    },
  });
}
