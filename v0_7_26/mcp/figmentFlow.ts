import { ESSENCE_TIER_COSTS } from '../store/slices/breakthroughSlice';
import { z } from 'zod';
import type { StoredFigment } from '../types/breakthrough';
import { lifeformMap } from '../data/life/forms/forms';
import { essences } from '../data/life/essence/essences';
import { defineGameFlow } from './gameFlows';
import { mechanics } from './gameMechanics';

const schema = z
  .object({
    figment: z.string(),
    name: z.string().trim().max(100),
    primary: z.string(),
    secondary: z.string().nullable(),
    essences: z
      .array(
        z
          .object({
            name: z.string(),
            tier: z.number().int().min(1).max(ESSENCE_TIER_COSTS.length),
          })
          .strict(),
      )
      .max(9),
  })
  .strict();
export function figmentFlow(config: {
  figments: StoredFigment[];
  terminals: string[];
  unlockedTiers: Record<string, number>;
  commit: (input: z.infer<typeof schema>) => void;
}) {
  return defineGameFlow(schema, {
    name: 'configure_figment',
    description:
      'Set a stored figment name, both species and its entire essence allocation. Only unlocked terminal species and essence tiers are allowed. Evoking and manifesting remain separate actions.',
    priority: 0,
    state: { essencePointBudget: 9 },
    options: [
      ...config.figments.map((f) => ({
        id: f.id,
        kind: 'figment',
        name: f.customName ?? f.autoName,
        primary: f.primarySpecies,
        secondary: f.secondarySpecies,
        assignedTiers: f.assignedTiers,
      })),
      ...config.terminals.map((id) => ({
        id,
        kind: 'species',
        realm: lifeformMap[id]?.realm,
        role: lifeformMap[id]?.role,
      })),
      ...Object.entries(config.unlockedTiers)
        .filter(([, tier]) => tier > 0)
        .map(([id, tier]) => ({ id, kind: 'essence', maxTier: tier })),
    ],
    optionDetails: (option) => {
      const definition =
        option.kind === 'species' && typeof option.id === 'string'
          ? lifeformMap[option.id]
          : essences.find((entry) => entry.name === option.id);
      return definition ? { mechanics: mechanics(definition) } : {};
    },
    plan: (input) => {
      if (!config.figments.some((entry) => entry.id === input.figment))
        throw new Error('Figment unavailable.');
      if (
        !config.terminals.includes(input.primary) ||
        (input.secondary !== null &&
          (!config.terminals.includes(input.secondary) || input.primary === input.secondary))
      )
        throw new Error('Choose distinct unlocked terminal species.');
      if (input.essences.length && input.secondary === null)
        throw new Error('Both species are required before assigning essences.');
      const seen = new Set<string>();
      let total = 0;
      for (const essence of input.essences) {
        if (seen.has(essence.name) || essence.tier > (config.unlockedTiers[essence.name] ?? 0))
          throw new Error('Essence repeated or tier locked.');
        seen.add(essence.name);
        total += essence.tier;
      }
      if (total > 9) throw new Error('Essence allocation exceeds nine points.');
      return { summary: { ...input, pointsUsed: total }, commit: () => config.commit(input) };
    },
  });
}
