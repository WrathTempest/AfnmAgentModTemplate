import { z } from 'zod';
import type { RolledMasteryBase } from '../components/game/techniques/MasteryRollDialog';
import { rarities, type Rarity } from '../types/rarity';
import { realms, type Realm } from '../types/realm';
import { defineGameFlow } from './gameFlows';

const record = z.object({
  masteryName: z.string().optional(),
  rarityMap: z.record(z.string(), z.unknown()).optional(),
});
export function masteryFlow<T extends RolledMasteryBase, M>(config: {
  rolls: T[];
  originals: M[] | undefined;
  reverted: boolean[];
  totalPoints: number;
  maxRealm: Realm;
  getUpgradeCost: (rarity: Rarity, realm: Realm) => number;
  commit: (rolls: T[], reverted: boolean[]) => void;
}) {
  const maxRarity =
    realms.indexOf(config.maxRealm) >= realms.indexOf('pillarCreation')
      ? 'transcendent'
      : 'incandescent';
  return defineGameFlow(
    z
      .object({
        choices: z
          .array(z.object({ revert: z.boolean(), rarity: z.enum(rarities) }).strict())
          .max(100),
      })
      .strict(),
    {
      name: 'allocate_mastery_roll',
      description:
        'Set every mastery choice and target rarity together. Reverting keeps an existing mastery. Costs are calculated from the original rolled rarity. Confirmation remains a separate action.',
      priority: 0,
      state: { totalPoints: config.totalPoints, maxRarity },
      options: config.rolls.map((roll, id) => ({
        id,
        name: record.parse(roll).masteryName,
        rolledRarity: roll.rolledRarity,
        rarity: roll.rarity,
        realm: roll.realm,
        revert: config.reverted[id] ?? false,
        canRevert: id < (config.originals?.length ?? 0),
        usedPoints: roll.usedMasteryPoints,
      })),
      optionDetails: (option) => {
        if (typeof option.id !== 'number') return {};
        const roll = config.rolls[option.id];
        const parsed = record.parse(roll);
        return {
          original: config.originals?.[option.id],
          rarityEffects: parsed.rarityMap,
          upgradeCosts: Object.fromEntries(
            rarities.map((rarity) => [rarity, config.getUpgradeCost(rarity, roll.realm)]),
          ),
        };
      },
      plan(input) {
        if (input.choices.length !== config.rolls.length)
          throw new Error('Provide one choice for every rolled mastery.');
        let points = 0;
        const rolls = config.rolls.map((roll, index) => {
          const choice = input.choices[index];
          if (choice.revert && index >= (config.originals?.length ?? 0))
            throw new Error('No original mastery exists in this slot.');
          const start = rarities.indexOf(roll.rolledRarity);
          const end = rarities.indexOf(choice.rarity);
          if (end < start || end > Math.max(start, rarities.indexOf(maxRarity)))
            throw new Error('Target rarity is below the roll or above the realm cap.');
          if (choice.revert && end !== start)
            throw new Error('Reverted slots must retain their rolled rarity.');
          let cost = 0;
          if (!choice.revert)
            for (let tier = start; tier < end; tier++)
              cost += config.getUpgradeCost(rarities[tier], roll.realm);
          points += cost;
          return { ...roll, rarity: choice.rarity, usedMasteryPoints: cost };
        });
        if (points > config.totalPoints)
          throw new Error('Allocation exceeds available mastery points.');
        const reverted = input.choices.map((choice) => choice.revert);
        return {
          summary: { choices: input.choices, points, remaining: config.totalPoints - points },
          commit: () => config.commit(rolls, reverted),
        };
      },
    },
  );
}
