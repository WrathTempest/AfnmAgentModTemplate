import { z } from 'zod';
import { defineGameFlow } from './gameFlows';
import { childBackgrounds } from '../data/childBackgrounds';
import { startingTreasures } from '../data/newGame';
import { alternativeStarts } from '../data/alternativeStarts/alternativeStarts';
import { isNobleHouseSurname, nobleHouseSurnames } from '../data/characters/nobleHouseSurnames';
import { sexes } from '../types/entity';
import { remainingStatPoints, startingStatCosts, pointBuyBudget } from '../util/newGamePointBuy';
import { t } from '../util/translation';

const stat = z.number().int().min(8).max(15);
const schema = z
  .object({
    forename: z.string().trim().min(1).max(100),
    surname: z.string().trim().max(100),
    sex: z.enum(sexes),
    stats: z
      .object({
        flesh: stat,
        muscles: stat,
        digestion: stat,
        eyes: stat,
        meridians: stat,
        dantian: stat,
      })
      .strict(),
    background: z.string(),
    treasure: z.string(),
    scenario: z.string(),
  })
  .strict();

export function newCharacterFlow(commit: (input: z.infer<typeof schema>) => void) {
  return defineGameFlow(schema, {
    name: 'prepare_character',
    description:
      'Set identity, all starting stats, childhood, treasure and scenario together. Opens the normal opening-choice dialog. Tutorial and duplicate-name choices remain separate actions.',
    priority: 0,
    state: { pointBuyBudget, startingStatCosts },
    options: [
      ...childBackgrounds.map((entry) => ({
        id: entry.name,
        kind: 'background',
        description: t(entry.description),
        physicalStats: entry.physicalStats,
        socialStats: entry.socialStats,
        rawStats: entry.rawStats,
        charismaMultiplier: entry.charismaMultiplier,
      })),
      ...startingTreasures.map((entry) => ({
        id: entry.name,
        kind: 'treasure',
        description: t(entry.description),
        items: entry.items.map((item) => ({ name: item.name, kind: item.kind, realm: item.realm })),
      })),
      ...alternativeStarts.map((entry) => ({
        id: entry.name,
        kind: 'scenario',
        description: t(entry.description),
      })),
    ],
    plan: (input) => {
      if (remainingStatPoints(input.stats) < 0)
        throw new Error('Starting stats exceed the point-buy budget.');
      if (
        isNobleHouseSurname(
          input.surname,
          nobleHouseSurnames.map((name) => t(name)),
        )
      )
        throw new Error('This surname belongs to a noble house.');
      if (!childBackgrounds.some((entry) => entry.name === input.background))
        throw new Error('Unknown childhood background.');
      if (!startingTreasures.some((entry) => entry.name === input.treasure))
        throw new Error('Unknown starting treasure.');
      if (!alternativeStarts.some((entry) => entry.name === input.scenario))
        throw new Error('Unknown starting scenario.');
      return {
        summary: { ...input, unspentPoints: remainingStatPoints(input.stats) },
        commit: () => commit(input),
      };
    },
  });
}
