import { z } from 'zod';
import type { Item } from '../types/item';
import { defineGameFlow } from './gameFlows';
import { mechanics } from './gameMechanics';
import { t } from '../util/translation';

export interface ShopFlowOption {
  id: string;
  name: string;
  kind: string;
  realm: string;
  rarity: string;
  quantity: number;
  maxQuantity: number;
  unitCost: number;
  bundle: boolean;
  blockedReason?: string;
}
const basketSchema = z
  .object({
    items: z
      .array(
        z
          .object({
            id: z.string().min(1).max(2048),
            quantity: z.number().int().min(1).max(1_000_000),
          })
          .strict(),
      )
      .min(1)
      .max(50),
    maxTotalCost: z.number().finite().min(0),
  })
  .strict();

export function shopFlow(config: {
  mode: string;
  currency: string;
  balance: number;
  cartOccupied: boolean;
  options: ShopFlowOption[];
  item: (id: string) => Item | undefined;
  purchase: (items: Item[], itemCosts: Record<string, number>, cost: number) => void;
}) {
  return defineGameFlow(basketSchema, {
    name: `${config.mode}_basket`,
    description:
      'Submit a complete basket of item IDs and quantities. Validates stock, protected equipment, reputation and total price before calling the normal transaction handler. Bundle quantities must equal the whole stack. maxTotalCost is your price limit (also required for sales and storage, use the quoted total).',
    priority: 0,
    state: {
      currency: config.currency,
      balance: config.balance,
      cartOccupied: config.cartOccupied,
    },
    options: config.options.map((option) => ({ ...option })),
    optionDetails: (option) => {
      const item = typeof option.id === 'string' ? config.item(option.id) : undefined;
      return item
        ? {
            description: t(item.description).replace(/<[^>]*>/g, ''),
            enchantment: item.enchantment,
            harmonyAugment: item.harmonyAugment,
            ...mechanics(item),
          }
        : {};
    },
    plan: (input) => {
      if (config.cartOccupied) throw new Error('Clear the existing UI basket first.');
      const seen = new Set<string>();
      const items: Item[] = [];
      const costs: Record<string, number> = {};
      let totalCost = 0;
      for (const entry of input.items) {
        if (seen.has(entry.id)) throw new Error(`Duplicate item: ${entry.id}`);
        seen.add(entry.id);
        const option = config.options.find((candidate) => candidate.id === entry.id);
        const item = config.item(entry.id);
        if (!option || !item) throw new Error(`Item unavailable: ${entry.id}`);
        if (option.blockedReason) throw new Error(`${option.name}: ${option.blockedReason}`);
        if (entry.quantity > option.maxQuantity)
          throw new Error(`${option.name}: maximum quantity is ${option.maxQuantity}`);
        if (option.bundle && entry.quantity !== option.quantity)
          throw new Error(`${option.name}: buy the complete bundle of ${option.quantity}`);
        const cost = option.unitCost * (option.bundle ? 1 : entry.quantity);
        totalCost += cost;
        costs[item.name] = (costs[item.name] ?? 0) + cost;
        items.push({ ...item, stacks: entry.quantity });
      }
      if (!Number.isFinite(totalCost) || totalCost > input.maxTotalCost)
        throw new Error(`Total ${totalCost} exceeds maxTotalCost.`);
      if (config.balance >= 0 && totalCost > config.balance)
        throw new Error('Insufficient currency.');
      return {
        summary: { mode: config.mode, currency: config.currency, totalCost, items: input.items },
        commit: () => config.purchase(items, costs, totalCost),
      };
    },
  });
}
