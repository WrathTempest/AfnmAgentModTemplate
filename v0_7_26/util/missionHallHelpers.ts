import Prando from 'prando';
import { EnemyEntity } from '../types/entity';
import { EventStep, ConditionalStep, CraftingTeamUpStep } from '../types/event';
import { Item } from '../types/item';
import { Quest } from '../types/quest';
import { Realm, realmScaling } from '../types/realm';
import { ReputationTier, reputationTierToReputation } from '../types/stat';
import type { Translatable } from '../types/translatable';
import { tr } from './translation';
import { CharacterCraftingEncounter } from '../types/CharacterCraftingEncounter';
import {
  innerToCorePromotionRule,
  outerToInnerPromotionRule,
  sectPromotionMissionPointsFlag,
} from '../data/sect/sectPromotionSchedule';

/**
 * Build a translatable "A or B or C" list from an array of translatables.
 * Each "or" is wrapped in a translatable so it can be localized.
 */
const buildOrList = (translatables: Translatable[]): Translatable => {
  if (translatables.length === 0) return '';
  if (translatables.length === 1) return translatables[0];

  // Build right-to-left: "A or (B or C)" structure
  return translatables.reduceRight(
    (acc, curr) => (acc === null ? curr : tr('{item} or {rest}', { item: curr, rest: acc })),
    null as Translatable | null,
  ) as Translatable;
};

/**
 * Randomises a reward amount slightly using the description as a seed,
 * so the same quest always yields the same reward while varying across quests.
 */
export const randomiseReward = (base: number, name: string): number => {
  const range = Math.ceil(base * 0.2);
  const amount = new Prando(name).nextInt(0, base);

  return Math.ceil(base + amount - range / 2);
};

export const createCullingMission = (
  monster: EnemyEntity,
  location: string,
  description: string,
  favour: number,
): Quest => {
  return {
    name: `Culling: ${monster.name}`,
    displayName: tr('Culling: {monster_name}', {
      monster_name: monster.displayName ?? monster.name,
    }),
    description: description,
    category: 'missionHall',
    steps: [
      {
        kind: 'kill',
        hint: tr('Travel to the {location} and kill 3 {monster_name} ({killed} killed).', {
          location: location,
          monster_name: monster.displayName ?? monster.name,
        }),
        enemy: monster.name,
        amount: 3,
      },
      {
        kind: 'missionHall',
        hint: `Return to the sect and accept your reward.`,
      },
    ],
    rewards: [
      {
        kind: 'favour',
        amount: randomiseReward(favour, description),
      },
    ],
  };
};

export const createCollectionMission = (
  item: Item,
  location: Translatable,
  description: string,
  favour: number,
): Quest => {
  return {
    name: `Collection: ${item.name}`,
    displayName: tr('Collection: {item_name}', { item_name: item.displayName ?? item.name }),
    description: description,
    category: 'missionHall',
    steps: [
      {
        kind: 'collect',
        hint: tr('Travel to the <loc>{location}</loc> and collect 3 {item_name} ({held} held).', {
          location: location,
          item_name: item.displayName ?? item.name,
        }),
        item: item.name,
        amount: 3,
      },
      {
        kind: 'missionHall',
        hint: tr('Return to the sect and hand in the {item_name}s.', {
          item_name: item.displayName ?? item.name,
        }),
        consume: {
          item: item.name,
          amount: 3,
        },
      },
    ],
    rewards: [
      {
        kind: 'favour',
        amount: randomiseReward(favour, description),
      },
    ],
  };
};

export const createDeliveryMission = (
  items: Item[],
  count: number,
  location: string,
  description: string,
  preDeliverySteps: EventStep[],
  postDeliverySteps: EventStep[],
  favour: number,
): Quest => {
  const itemList = buildOrList(
    items.map((e) => tr('{count} {item}', { count, item: e.displayName ?? e.name })),
  );
  return {
    name: `Delivery: ${items[0].name}`,
    displayName: tr('Delivery: {item_name}', { item_name: items[0].displayName ?? items[0].name }),
    description,
    category: 'missionHall',
    steps: [
      {
        kind: 'collect',
        hint: tr('Collect {items} ({held} held).', { items: itemList }),
        craftableHint: tr('Craft or collect {items} ({held} held).', { items: itemList }),
        item: items[0].name,
        alternates: items.filter((e, i) => i > 0).map((e) => e.name),
        amount: count,
      },
      {
        kind: 'event',
        hint: tr('Go to {location} and deliver the {item_name}.', {
          location: location,
          item_name: items[0].displayName ?? items[0].name,
        }),
        event: {
          location: location,
          steps: [
            ...preDeliverySteps,
            {
              kind: 'removeItem',
              item: { name: items[0].name },
              alternates: items.filter((e, i) => i > 0).map((e) => ({ name: e.name })),
              amount: '' + count,
            },
            ...postDeliverySteps,
          ],
        },
      },
      {
        kind: 'missionHall',
        hint: 'Return to the sect to accept your reward.',
      },
    ],
    rewards: [
      {
        kind: 'favour',
        amount: randomiseReward(favour, description),
      },
    ],
  };
};

export const createCraftingMission = (
  recipe: Item,
  cost: number,
  location: string | [string, ...string[]],
  appraiser: string,
  description: Translatable,
  introSteps: EventStep[],
  sublimeSteps: EventStep[],
  perfectSteps: EventStep[],
  basicSteps: EventStep[],
  failureSteps: EventStep[],
  favour: number,
  craftingCompanion?: CharacterCraftingEncounter,
): Quest => {
  const locations: [string, ...string[]] = typeof location === 'string' ? [location] : location;
  const favourReward = randomiseReward(favour, recipe.name);

  const days = Math.ceil(realmScaling[recipe.realm as Realm] * 0.5);
  const promotionPointStep: ConditionalStep = {
    kind: 'conditional',
    branches: [outerToInnerPromotionRule, innerToCorePromotionRule].map((rule) => {
      const flag = sectPromotionMissionPointsFlag(rule);
      return {
        condition: `sectRank_${rule.from} == 1`,
        children: [{ kind: 'flag', flag, global: true, value: `${flag} + 1` }],
      };
    }),
  };

  return {
    name: `Craft: ${recipe.name}`,
    displayName: tr('Craft: {recipe_name}', { recipe_name: recipe.displayName ?? recipe.name }),
    description,
    category: 'craftingMission',
    cost: cost,
    steps: [
      {
        kind: 'event',
        locations,
        hint: tr("Go to {location} when you're ready and prove your crafting abilities.", {
          location: buildOrList(locations),
        }),
        event: {
          location: locations[0],
          steps: [
            {
              kind: 'speech',
              character: appraiser,
              text: `"Have you come to complete a request?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: tr('"Yes." Begin the task ({days} [[{days} | 1 : day | days]])', { days: days }),
                  children: [],
                },
                {
                  text: '"Never mind." Leave the task for later',
                  children: [
                    {
                      kind: 'exit',
                      preventQuestStepCompletion: true,
                    },
                  ],
                },
              ],
            },
            ...introSteps,
            {
              kind: 'clearCharacter',
            },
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
              kind: 'passTime',
              days: '' + days,
            },
            {
              kind: 'crafting',
              recipe: recipe.name,
              sublime: [
                ...sublimeSteps,
                {
                  kind: 'favour',
                  amount: '' + Math.floor(favourReward * 1.4),
                },
                promotionPointStep,
              ],
              perfect: [
                ...perfectSteps,
                {
                  kind: 'favour',
                  amount: '' + Math.floor(favourReward * 1.2),
                },
                promotionPointStep,
              ],
              basic: [
                ...basicSteps,
                {
                  kind: 'favour',
                  amount: '' + favourReward,
                },
                promotionPointStep,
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
        kind: 'favour',
        amount: favourReward,
      },
      {
        kind: 'item',
        item: {
          name: recipe.name,
        },
        amount: 1,
      },
    ],
  };
};

export const createDeliveryQuest = (
  location: string,
  description: string,
  predelivery: EventStep[],
  item: Item,
  amount: number,
  postdelivery: EventStep[],
  spiritStones: number,
  reputation: number,
  reputationName: string,
  maxReputation: ReputationTier,
): Quest => {
  const money = randomiseReward(spiritStones, description);
  const itemName = item.displayName ?? item.name;
  return {
    name: `Delivery: ${item.name}`,
    displayName: tr('Delivery: {item_name}', { item_name: itemName }),
    description,
    category: 'requestBoard',
    steps: [
      {
        kind: 'collect',
        hint: tr('Collect {amount} {item_name} ({held} held).', {
          amount: amount,
          item_name: itemName,
        }),
        craftableHint: tr('Craft or collect {amount} {item_name} ({held} held).', {
          amount: amount,
          item_name: itemName,
        }),
        item: item.name,
        amount: amount,
      },
      {
        kind: 'event',
        hint: tr('Go to the {location} and deliver the {item_name}.', {
          location: location,
          item_name: item.displayName ?? item.name,
        }),
        event: {
          location: location,
          steps: [
            ...predelivery,
            {
              kind: 'removeItem',
              item: { name: item.name },
              amount: `${amount}`,
            },
            ...postdelivery,
            {
              kind: 'money',
              amount: '' + money,
            },
            {
              kind: 'reputation',
              amount: '' + reputation,
              name: reputationName,
              max: maxReputation,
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
        kind: 'reputation',
        amount: reputation,
        name: reputationName,
        max: reputationTierToReputation[maxReputation],
      },
    ],
  };
};

export const createFetchQuest = (
  title: string,
  description: string,
  srcLocation: string,
  srcHint: Translatable,
  srcSteps: EventStep[],
  dstLocation: string,
  dstHint: Translatable,
  dstSteps: EventStep[],
  spiritStones: number,
  reputation: number,
  reputationName: string,
  maxReputation: ReputationTier,
): Quest => {
  const money = randomiseReward(spiritStones, description);

  return {
    name: title,
    description,
    category: 'requestBoard',
    steps: [
      {
        kind: 'event',
        hint: srcHint,
        event: {
          location: srcLocation,
          steps: srcSteps,
        },
      },
      {
        kind: 'event',
        hint: dstHint,
        event: {
          location: dstLocation,
          steps: [
            ...dstSteps,
            {
              kind: 'money',
              amount: '' + money,
            },
            {
              kind: 'reputation',
              amount: '' + reputation,
              name: reputationName,
              max: maxReputation,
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
        kind: 'reputation',
        amount: reputation,
        name: reputationName,
        max: reputationTierToReputation[maxReputation],
      },
    ],
  };
};
