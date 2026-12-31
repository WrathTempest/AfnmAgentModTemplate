import { EventStep, ConditionalStep, CraftingTeamUpStep } from '../types/event';
import { RecipeItem, TokenItem } from '../types/item';
import { Quest } from '../types/quest';
import { Realm, realmToTier } from '../types/realm';
import type { Translatable } from '../types/translatable';
import { tr } from './translation';
import { randomiseReward } from './missionHallHelpers';
import { CharacterCraftingEncounter } from '../types/CharacterCraftingEncounter';

export const createCraftSupplyQuest = (
  recipe: RecipeItem,
  location: string,
  title: string,
  description: string,
  introSteps: EventStep[],
  perfectSteps: EventStep[],
  basicSteps: EventStep[],
  failureSteps: EventStep[],
  spiritStones: number,
  sectFavour: number,
  approval: number,
  guild: string,
  token: TokenItem,
  tokenCount: number,
  sublimeSteps: EventStep[],
  rank?: number,
  craftingCompanion?: CharacterCraftingEncounter,
): Quest => {
  const money = randomiseReward(spiritStones, recipe.name);
  const favour = randomiseReward(sectFavour, location);

  return {
    name: title,
    description: description,
    category: 'guild',
    guild: guild,
    steps: [
      {
        kind: 'event',
        hint: tr("{location} is lacking supplies. Travel there and create what they're lacking.", {
          location: location,
        }),
        event: {
          location: location,
          steps: [
            ...introSteps,
            ...(craftingCompanion
              ? [
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: craftingCompanion.condition,
                        children: [
                          ...craftingCompanion.introSteps,
                          {
                            kind: 'craftingTeamUp',
                            character: craftingCompanion.character,
                          } satisfies CraftingTeamUpStep,
                        ],
                      },
                    ],
                  } satisfies ConditionalStep,
                ]
              : []),
            {
              kind: 'crafting',
              recipe: recipe.name,
              basic: [
                ...basicSteps,
                {
                  kind: 'money',
                  amount: '' + Math.floor(money),
                },
                {
                  kind: 'favour',
                  amount: '' + Math.floor(favour),
                },
                {
                  kind: 'addGuildApproval',
                  amount: '' + approval,
                  guild,
                  ...(rank !== undefined ? { maxRank: rank } : {}),
                },
              ],
              perfect: [
                ...perfectSteps,
                {
                  kind: 'money',
                  amount: '' + Math.floor(money * 1.1),
                },
                {
                  kind: 'favour',
                  amount: '' + Math.floor(favour * 1.3),
                },
                {
                  kind: 'addGuildApproval',
                  amount: '' + approval,
                  guild,
                  ...(rank !== undefined ? { maxRank: rank } : {}),
                },
                {
                  kind: 'addItem',
                  item: {
                    name: token.name,
                  },
                  amount: '' + tokenCount,
                },
              ],
              sublime: [
                ...sublimeSteps,
                {
                  kind: 'money',
                  amount: '' + Math.floor(money * 1.3),
                },
                {
                  kind: 'favour',
                  amount: '' + Math.floor(favour * 1.8),
                },
                {
                  kind: 'addGuildApproval',
                  amount: '' + approval * 2,
                  guild,
                  ...(rank !== undefined ? { maxRank: rank } : {}),
                },
                {
                  kind: 'addItem',
                  item: {
                    name: token.name,
                  },
                  amount: '' + tokenCount * 2,
                },
              ],
              failed: [...failureSteps],
              basicCraftSkill: 1,
              perfectCraftSkill: 2,
              sublimeCraftSkill: 4,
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
        amount: approval,
        guild,
      },
    ],
  };
};

export const createFlameBrewerQuest = (
  recipe: RecipeItem,
  location: string,
  title: string,
  description: Translatable,
  introSteps: EventStep[],
  sublimeSteps: EventStep[],
  perfectSteps: EventStep[],
  basicSteps: EventStep[],
  failureSteps: EventStep[],
  spiritStones: number,
  approval: number,
  guild: string,
  token: TokenItem,
  tokenCount: number,
  rank?: number,
  craftingCompanion?: CharacterCraftingEncounter,
): Quest => {
  const money = randomiseReward(spiritStones, recipe.name);

  return {
    name: title,
    description: description,
    category: 'guild',
    guild: guild,
    steps: [
      {
        kind: 'event',
        hint: tr('Go to the {location} and complete the commission.', { location: location }),
        event: {
          location: location,
          steps: [
            ...introSteps,
            ...(craftingCompanion
              ? [
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: craftingCompanion.condition,
                        children: [
                          ...craftingCompanion.introSteps,
                          {
                            kind: 'craftingTeamUp',
                            character: craftingCompanion.character,
                          } satisfies CraftingTeamUpStep,
                        ],
                      },
                    ],
                  } satisfies ConditionalStep,
                ]
              : []),
            {
              kind: 'crafting',
              recipe: recipe.name,
              forceSublimeCrafting: true,
              sublime: [
                ...sublimeSteps,
                {
                  kind: 'money',
                  amount: '' + Math.floor(money * 1.2),
                },
                {
                  kind: 'addGuildApproval',
                  amount: '' + approval,
                  guild,
                  ...(rank !== undefined ? { maxRank: rank } : {}),
                },
                {
                  kind: 'addItem',
                  item: {
                    name: token.name,
                  },
                  amount: '' + tokenCount,
                },
              ],
              perfect: [
                ...perfectSteps,
                {
                  kind: 'money',
                  amount: '' + money,
                },
                {
                  kind: 'addGuildApproval',
                  amount: '' + approval,
                  guild,
                  ...(rank !== undefined ? { maxRank: rank } : {}),
                },
                {
                  kind: 'addItem',
                  item: {
                    name: token.name,
                  },
                  amount: '' + tokenCount,
                },
              ],
              basic: [
                ...basicSteps,
                {
                  kind: 'money',
                  amount: '' + Math.floor(money * 0.8),
                },
              ],
              failed: failureSteps,
              sublimeCraftSkill: 4,
              perfectCraftSkill: 2,
              basicCraftSkill: 1,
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
        kind: 'item',
        item: { name: token.name },
        amount: tokenCount,
      },
      {
        kind: 'approval',
        amount: approval,
        guild,
      },
    ],
  };
};

export const createRefineSoulQuest = (
  recipe: RecipeItem,
  location: string,
  spiritStones: number,
  approval: number,
  guild: string,
  token: TokenItem,
  tokenCount: number,
  rank?: number,
): Quest => {
  return {
    ...createFlameBrewerQuest(
      recipe,
      location,
      `Commission: Refine ${location} Remnants (${realmToTier[recipe.realm as Realm]})`,
      tr(
        'A commission has come in to refine the lingering remnants of the deceased at the {location} into a pill. The value of this commission is high, and the Celadon Flame Brewers strongly urge you to complete it to the utmost perfection.',
        { location },
      ),
      [
        {
          kind: 'text',
          text: 'When you finally arrive at the commission destination, you can feel the energies of many deceased cultivators raging throughout the environs. Power that can be refined, distilled, and harnessed by an expert alchemist. An alchemist like you.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'As the result finally comes together you cannot help but let a fierce grin cross your face. The pill is beyond perfect, a sublime masterpiece of alchemical skill. The Celadon Flame Brewers will be pleased.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'As the result finally comes together you cannot help but let a smile cross your face. The pill is perfect, a masterpiece of alchemical skill. The Celadon Flame Brewers will be pleased.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'As the result finally comes together you cannot help but be disappointed. The pill is merely complete, devoid of the raging energies you know you could have teased out of these remnants.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'The energies resist your attempts to refine them, eventually tearing themselves apart and dissipating into the breeze. Disappointed in yourself, you stand and leave.',
        },
      ],
      spiritStones,
      approval,
      guild,
      token,
      tokenCount,
      rank,
    ),
    displayName: tr('Commission: Refine {location} Remnants ({computed_value})', {
      location,
      computed_value: realmToTier[recipe.realm as Realm],
    }),
  };
};

export const createRefineNaturalTreasureQuest = (
  recipe: RecipeItem,
  location: string,
  spiritStones: number,
  approval: number,
  guild: string,
  token: TokenItem,
  tokenCount: number,
  rank?: number,
): Quest => {
  return {
    ...createFlameBrewerQuest(
      recipe,
      location,
      `Commission: Distill ${location} Energies (${realmToTier[recipe.realm as Realm]})`,
      tr(
        'A commission has come in to distil the natural energies of the {location} into elixirs. The value of this commission is high, and the Celadon Flame Brewers strongly urge you to complete it to the utmost perfection.',
        { location },
      ),
      [
        {
          kind: 'text',
          text: 'When you finally arrive at the commission destination, you can feel the natural energies of its qi raging throughout the environs. Power that can be refined, distilled, and harnessed by an expert alchemist. An alchemist like you.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'As the result finally comes together you cannot help but let a fierce grin cross your face. The pill is beyond perfect, a sublime masterpiece of alchemical skill. The Celadon Flame Brewers will be pleased.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'As the result finally comes together you cannot help but let a smile cross your face. The pill is perfect, a masterpiece of alchemical skill. The Celadon Flame Brewers will be pleased.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'As the result finally comes together you cannot help but be disappointed. The pill is merely complete, devoid of the raging energies you know you could have teased out of this natural resource.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'The energies resist your attempts to refine them, eventually tearing themselves apart and dissipating into the breeze. Disappointed in yourself, you stand and leave.',
        },
      ],
      spiritStones,
      approval,
      guild,
      token,
      tokenCount,
      rank,
    ),
    displayName: tr('Commission: Distill {location} Energies ({computed_value})', {
      location,
      computed_value: realmToTier[recipe.realm as Realm],
    }),
  };
};

export const createBreakthroughCraftQuest = (
  recipe: RecipeItem,
  location: string,
  spiritStones: number,
  approval: number,
  guild: string,
  token: TokenItem,
  tokenCount: number,
  rank?: number,
): Quest => {
  return {
    ...createFlameBrewerQuest(
      recipe,
      location,
      `Commission: Craft ${recipe.name}`,
      tr(
        'A commission has come in from the exalted ones in the upper city to produce the {recipe_name}, for a young scion of a powerful house. You are required to do it under their supervision, and so the Celadon Flame Brewers strongly urge you to complete it to the utmost perfection.',
        { recipe_name: recipe.displayName ?? recipe.name },
      ),
      [
        {
          kind: 'text',
          text: 'When you finally arrive at the commission destination, you find a number of stoney faced cultivators standing around a pile of pre-prepared ingredients. It seems you will need to complete this craft under their watchful eyes, so they can ensure their precious scion is not harmed by some malicious fake.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'As the result finally comes together you cannot help but let a fierce grin cross your face. The result is beyond perfect, a sublime masterpiece of alchemical skill. The client, and the Celadon Flame Brewers, will be pleased.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'As the result finally comes together you cannot help but let a smile cross your face. The result is perfect, a masterpiece of alchemical skill. The client, and the Celadon Flame Brewers, will be pleased.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'As the result finally comes together you cannot help but be disappointed. The result is merely complete, devoid of the raging energies you know you could have teased out of these pricey ingredients.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'The ingredients resist your attempts to refine them, eventually tearing themselves apart and dissipating into the breeze. Disappointed in yourself, you stand and leave, the accusatory glares of your watchers drilling holes in your back as you go.',
        },
      ],
      spiritStones,
      approval,
      guild,
      token,
      tokenCount,
      rank,
    ),
    displayName: tr('Commission: Craft {recipe_name}', {
      recipe_name: recipe.displayName ?? recipe.name,
    }),
  };
};
