/**
 * Twisted beast and caravan quest factory helpers.
 *
 * Creates guild quests involving twisted spirit beasts, alpha variants,
 * and caravan escort missions.
 */

import { EnemyEntity } from '../types/entity';
import { EventStep } from '../types/event';
import { Quest } from '../types/quest';
import { GameLocation, Realm, realms } from '../types';
import { alpha } from './alphaBuff';
import { twisted } from './twisted';
import { scenicTavernName } from '../data/locations/locationNames';
import { randomInt } from './randomInt';
import type { Translatable } from '../types/translatable';
import { tr } from './translation';
import { randomiseReward } from './missionHallHelpers';

const CARAVAN_QUEST_DURATION_DAYS = 13;

export const createAlphaTwistedQuest = (
  title: string,
  monster: EnemyEntity,
  location: string,
  description: string,
  encounter: string,
  spiritStones: number,
  sectFavour: number,
  approval: number,
  guild: string,
  rank?: number,
): Quest => {
  const money = randomiseReward(spiritStones, location);
  const favour = randomiseReward(sectFavour, location);

  const twistedMonster = alpha(monster);

  return {
    name: title,
    description,
    category: 'guild',
    steps: [
      {
        kind: 'event',
        hint: tr(
          'An extremely powerful variant of {monster_name} has appeared. Track it down and eliminate it.',
          { monster_name: monster.displayName ?? monster.name },
        ),
        event: {
          location: location,
          steps: [
            {
              kind: 'text',
              text: encounter,
            },
            {
              kind: 'combat',
              enemies: [twistedMonster],
              victory: [
                {
                  kind: 'text',
                  text: `With a final roar of defiance, the beast falls still.`,
                },
                {
                  kind: 'money',
                  amount: '' + money,
                },
                {
                  kind: 'favour',
                  amount: '' + favour,
                },
                {
                  kind: 'addGuildApproval',
                  amount: '' + approval,
                  guild,
                  ...(rank !== undefined ? { maxRank: rank } : {}),
                },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: `The swelling energies contained within the beast blast out suddenly, catching you off guard. Barely surviving, you rush away to escape.`,
                },
              ],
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

export const createCaravanQuest = (
  location: string,
  title: string,
  description: Translatable,
  introSteps: EventStep[],
  enemies: EnemyEntity[],
  questCompleteSteps: EventStep[],
  spiritStones: number,
  sectFavour: number,
  approval: number,
  guild: string,
  realm: Realm,
  rank?: number,
): Quest => {
  const money = randomiseReward(spiritStones, location);
  const favour = randomiseReward(sectFavour, location);
  const randomEnemyCount = randomInt(0, 2); //random num of enemies 0-2
  const modifier = realms.indexOf(realm); //number based on realm
  const total = randomEnemyCount + modifier;

  return {
    name: title,
    description: description,
    category: 'guild',
    guild: guild,
    timeCostDays: CARAVAN_QUEST_DURATION_DAYS,
    steps: [
      {
        kind: 'event',
        hint: tr('Go to the {location} and escort the trade caravan to safety.', {
          location: location,
        }),
        event: {
          location,
          steps: [
            ...introSteps,
            {
              kind: 'combat',
              enemies: enemies,
              numEnemies: 1 + total,
              victory: [
                {
                  kind: 'text',
                  text: `Your calculated movements and merciless execution result in the defeat of the twisted spirit beasts. With this victory you've earned time for the caravan to flee to a safe distance.`,
                },
                {
                  kind: 'passTime',
                  days: `${CARAVAN_QUEST_DURATION_DAYS}`,
                },
                {
                  kind: 'location',
                  location: scenicTavernName,
                },
                ...questCompleteSteps,
                {
                  kind: 'money',
                  amount: '' + money,
                },
                {
                  kind: 'favour',
                  amount: '' + favour,
                },
                {
                  kind: 'addGuildApproval',
                  amount: '' + approval,
                  guild,
                  ...(rank !== undefined ? { maxRank: rank } : {}),
                },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: `As the fight drags on, you are slowly overwhelmed. Looking to the side you see a couple of the beasts have veered off and chase down the caravan. All you can do now is rush away, hoping to survive the chase.`,
                },
                {
                  kind: 'passTime',
                  days: `${CARAVAN_QUEST_DURATION_DAYS}`,
                },
                {
                  kind: 'exit',
                },
              ],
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

export const createTwistedCullingQuest = (
  location: GameLocation,
  intro: string,
  monster: EnemyEntity,
  spiritStones: number,
  sectFavour: number,
  approval: number,
  guild: string,
  rank?: number,
): Quest => {
  const twistedMonster = twisted(monster);

  const money = randomiseReward(spiritStones, monster.name);
  const favour = randomiseReward(sectFavour, monster.name);

  return {
    name: `hunt_twisted_${twistedMonster.name}`,
    displayName: tr('Hunt: {monster_name}', {
      monster_name: twistedMonster.displayName ?? twistedMonster.name,
    }),
    description: tr(
      "A {monster_name} has been reported near the {location}. Their tainted energies result in valuable resources we are in short supply of. This strange change happens quickly, but they are still weak and haven't fully converted. If left to it's devices, it will quickly bring ruin to the surroundings. Hunt it down.",
      {
        monster_name: twistedMonster.displayName ?? twistedMonster.name,
        location: location.displayName ?? location.name,
      },
    ),
    category: 'guild',
    guild: guild,
    steps: [
      {
        kind: 'event',
        hint: tr('Go to the {location} and slay the {monster_name}.', {
          location: location.displayName ?? location.name,
          monster_name: twistedMonster.displayName ?? twistedMonster.name,
        }),
        event: {
          location: location.name,
          steps: [
            {
              kind: 'text',
              text: intro,
            },
            {
              kind: 'combat',
              enemies: [twistedMonster],
              numEnemies: 1,
              victory: [
                {
                  kind: 'text',
                  text: 'With deft and finely aimed strikes, the monster falls.',
                },
                {
                  kind: 'money',
                  amount: '' + money,
                },
                {
                  kind: 'favour',
                  amount: '' + favour,
                },
                {
                  kind: 'addGuildApproval',
                  amount: '' + approval,
                  guild,
                  ...(rank !== undefined ? { maxRank: rank } : {}),
                },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: "The twisted abomination has progressed too quickly, you are not it's match. You flee after taking a heavy strike.",
                },
                {
                  kind: 'exit',
                },
              ],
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
