import { Quest } from '../../../../types';
import { createCraftSupplyQuest } from '../../../../util/guildCraftQuestHelpers';
import { tr } from '../../../../util/translation';
import { getNumericReward } from '../../../../util/getNumericReward';
import { genericFemaleCultivator2 } from '../../../characters/genericFemaleCultivator';
import { observerReceptionist } from '../../../characters/observerReceptionist';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';
import { elixirVIRecipe } from '../../../items/recipes/misc/elixirRecipe';
import { twistedRemnant } from '../../../items/tokens/twistedRemnant';
import {
  fallingStarObservatoryName,
  researchCampName,
  starObserversName,
} from '../../../locations/locationNames';

const createWatcherRaid = (
  name: string,
  description: string,
  amount: number,
  money: number,
  favour: number,
): Quest => ({
  name,
  description,
  category: 'guild',
  guild: starObserversName,
  steps: [
    {
      kind: 'raid',
      amount,
      hint: tr('Raid fallen stars until the assignment is complete ({completed} of {amount} raids).', {
        amount,
      }),
    },
    {
      kind: 'event',
      hint: `Return to the ${fallingStarObservatoryName}.`,
      event: {
        location: fallingStarObservatoryName,
        steps: [
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'examining',
            text: 'Shen Ruoyun checks the completed raid reports against the assignment sheet. "All assigned raids are accounted for. The teams have confirmed your assistance, and your reward is ready."',
          },
          {
            kind: 'money',
            amount: `${money}`,
          },
          {
            kind: 'favour',
            amount: `${favour}`,
          },
          {
            kind: 'addGuildApproval',
            amount: '1',
            guild: starObserversName,
            maxRank: 5,
          },
        ],
      },
    },
  ],
  rewards: [
    {
      kind: 'money',
      amount: money,
    },
    {
      kind: 'favour',
      amount: favour,
    },
    {
      kind: 'approval',
      amount: 1,
      guild: starObserversName,
    },
  ],
});

const lingeringRaid = createWatcherRaid(
  'Lingering Star Raid (VI)',
  'No valuable material remains at a fallen star, but the star continues to produce beasts. Join the Observers who stayed behind and continue the raid.',
  1,
  getNumericReward(12500, 'lifeFlourishing', 'Late'),
  getNumericReward(420, 'lifeFlourishing', 'Late'),
);

const reliefRaid = createWatcherRaid(
  'Settlement Relief Raids (VI)',
  'Two fallen stars are holding Observer teams near populated routes. Reinforce both raids so the assigned members can finish the work and return to their other stations.',
  2,
  getNumericReward(19000, 'lifeFlourishing', 'Late'),
  getNumericReward(610, 'lifeFlourishing', 'Late'),
);

const exhaustedRaid = createWatcherRaid(
  'Exhausted Star Raid (VI)',
  'A fallen star has reached the final stage of a long raid. Its beasts are weakening, but the remaining material still has to be broken before the star will disappear.',
  1,
  getNumericReward(14000, 'lifeFlourishing', 'Late'),
  getNumericReward(465, 'lifeFlourishing', 'Late'),
);

const elixirReserves = createCraftSupplyQuest(
  elixirVIRecipe,
  researchCampName,
  'Raid Elixir Reserves (VI)',
  'Observer teams use condensed qi elixirs to accelerate the final stage of fallen-star raids. The Research Camp has exhausted its Life Flourishing supply and needs an alchemist to replenish it.',
  [
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      text: `An Observer sets a case of empty bottles beside your cauldron. "We need ${condensedQiElixirMap.lifeFlourishing.name}s. The camp keeps enough for ordinary impacts, but our entire reserve was spent on one unusually persistent star."`,
    },
  ],
  [
    {
      kind: 'text',
      text: 'You line up the finished elixirs beside the cauldron. Each holds a dense, even charge. The Observer tests one bottle against a brass gauge before you pack the batch into padded cases.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      text: '"These will last through transport and release cleanly at the crater. I will send half to the active team and hold the rest for the next impact."',
    },
  ],
  [
    {
      kind: 'text',
      text: 'You hold each completed elixir against the Observer’s gauge. Their colours vary slightly, but every bottle passes. She seals them and divides the batch between two transport cases.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      text: '"This meets the request. The raiding team can resume as soon as the first case reaches them."',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The mixture separates as it cools. Every bottle releases its qi against the testing gauge instead of retaining it, leaving the batch unusable for transport.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      pose: 'stern',
      text: '"We cannot carry these to an impact site safely. I will request another batch while you replace what was lost."',
    },
  ],
  getNumericReward(15500, 'lifeFlourishing', 'Late'),
  getNumericReward(520, 'lifeFlourishing', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  18,
  [
    {
      kind: 'text',
      text: 'The elixirs settle into identical clear layers, each one holding its charge without a flicker from the testing gauge. The Observer checks three bottles before closing the case.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      text: '"The concentration exceeds the request, and every bottle is stable. We can divide these into smaller applications and supply several raids."',
    },
  ],
  5,
);

export const rank5 = [lingeringRaid, reliefRaid, exhaustedRaid, elixirReserves];
