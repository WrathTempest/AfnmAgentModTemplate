/**
 * Combat and hunt quest factory helpers.
 *
 * Creates request-board and guild quests involving monster hunts and raids.
 * Twisted beast and caravan quests are in twistedQuestHelpers.ts.
 */

import { EnemyEntity } from '../types/entity';
import { EventStep } from '../types/event';
import { GameLocation } from '../types/location';
import { Quest } from '../types/quest';
import { ReputationTier, reputationTierToReputation } from '../types/stat';
import { alpha } from './alphaBuff';
import { CharacterRequestEncounter } from '../types/CharacterRequestEncounter';
import { realmbreaker } from './realmbreaker';
import { fallingStarObservatoryName, starObserversName } from '../data/locations/locationNames';
import { observerReceptionist } from '../data/characters/observerReceptionist';
import { tr } from './translation';
import { randomiseReward } from './missionHallHelpers';

export const createHuntQuest = (
  monster: EnemyEntity,
  location: string,
  description: string,
  encounter: string,
  spiritStones: number,
  reputation: number,
  reputationName: string,
  maxReputation: ReputationTier,
  characterEncounters?: CharacterRequestEncounter | CharacterRequestEncounter[],
): Quest => {
  const alphaMonster = alpha(monster);

  const money = randomiseReward(spiritStones, description);

  const encounters: CharacterRequestEncounter[] = characterEncounters
    ? Array.isArray(characterEncounters)
      ? characterEncounters
      : [characterEncounters]
    : [];

  const produceCharacterBranch = (): EventStep[] => {
    if (encounters.length > 0) {
      return [
        {
          kind: 'conditional',
          branches: encounters.map((characterEncounter) => ({
            condition: characterEncounter.condition,
            children: [
              ...characterEncounter.introSteps,
              {
                kind: 'teamUp',
                character: characterEncounter.character,
              },
              {
                kind: 'text',
                text: encounter,
              },
              {
                kind: 'combat',
                enemies: [alphaMonster],
                victory: [
                  {
                    kind: 'text',
                    text: 'Finally, the creature falls before you.',
                  },
                  ...characterEncounter.preRewardSteps,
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
                  ...characterEncounter.postRewardSteps,
                ],
                defeat: [
                  {
                    kind: 'text',
                    text: 'The creature proves too much for you, and you are forced to flee.',
                  },
                  ...characterEncounter.failureSteps,
                  {
                    kind: 'exit',
                  },
                ],
              },
              {
                kind: 'exit',
              },
            ],
          })),
        },
      ];
    } else {
      return [];
    }
  };

  return {
    name: `Hunt: ${alphaMonster.name}`,
    displayName: tr('Hunt: {monster_name}', {
      monster_name: alphaMonster.displayName ?? alphaMonster.name,
    }),
    description,
    category: 'requestBoard',
    steps: [
      {
        kind: 'event',
        hint: tr('Go to the {location} and slay the {monster_name}.', {
          location: location,
          monster_name: alphaMonster.displayName ?? alphaMonster.name,
        }),
        event: {
          location: location,
          steps: [
            ...produceCharacterBranch(),
            {
              kind: 'text',
              text: encounter,
            },
            {
              kind: 'combat',
              enemies: [alphaMonster],
              victory: [
                {
                  kind: 'text',
                  text: 'Finally, the creature falls before you.',
                },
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
              defeat: [
                {
                  kind: 'text',
                  text: 'The creature proves too much for you, and you are forced to flee.',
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
        kind: 'reputation',
        amount: reputation,
        name: reputationName,
        max: reputationTierToReputation[maxReputation],
      },
    ],
  };
};

export const createPackQuest = (
  monster: EnemyEntity,
  location: string,
  description: string,
  encounter: string,
  spiritStones: number,
  reputation: number,
  reputationName: string,
  maxReputation: ReputationTier,
): Quest => {
  const money = randomiseReward(spiritStones, description);

  return {
    name: `Hunt: ${monster.name} Pack`,
    displayName: tr('Hunt: {monster_name} Pack', {
      monster_name: monster.displayName ?? monster.name,
    }),
    description,
    category: 'requestBoard',
    steps: [
      {
        kind: 'event',
        hint: tr('Go to the {location} and slay the {monster_name} pack.', {
          location: location,
          monster_name: monster.displayName ?? monster.name,
        }),
        event: {
          location: location,
          steps: [
            {
              kind: 'text',
              text: encounter,
            },
            {
              kind: 'combat',
              enemies: [monster, monster, monster, monster],
              victory: [
                {
                  kind: 'text',
                  text: 'Finally, the last of the pack falls before you.',
                },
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
              defeat: [
                {
                  kind: 'text',
                  text: 'The pack of spirit beasts proves too much for you, and you are forced to flee.',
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
        kind: 'reputation',
        amount: reputation,
        name: reputationName,
        max: reputationTierToReputation[maxReputation],
      },
    ],
  };
};

export const createRealmbreakerQuest = (
  monster: EnemyEntity,
  location: string | Pick<GameLocation, 'name' | 'displayName'>,
  encounter: string,
  spiritStones: number,
  approval: number,
  guild: string,
  rank?: number,
): Quest => {
  const realmbreakerMonsters = realmbreaker(monster);
  const locationId = typeof location === 'string' ? location : location.name;
  const locationDisplayName =
    typeof location === 'string' ? location : location.displayName ?? location.name;

  const money = randomiseReward(spiritStones, monster.name);

  return {
    name: `hunt_realmbreaker_${realmbreakerMonsters[0].name}`,
    displayName: tr('Hunt: {monster_name}', {
      monster_name: realmbreakerMonsters[0].displayName ?? realmbreakerMonsters[0].name,
    }),
    description: tr(
      'A {monster_name} has been spotted near the {location}, causing havoc and destruction. The Immortal Fang Society has requested your aid in subduing the beast before it causes further damage.',
      {
        monster_name: realmbreakerMonsters[0].displayName ?? realmbreakerMonsters[0].name,
        location: locationDisplayName,
      },
    ),
    category: 'guild',
    guild: guild,
    steps: [
      {
        kind: 'event',
        hint: tr('Go to the {location} and slay the {monster_name}.', {
          location: locationDisplayName,
          monster_name: realmbreakerMonsters[0].displayName ?? realmbreakerMonsters[0].name,
        }),
        event: {
          location: locationId,
          steps: [
            {
              kind: 'text',
              text: encounter,
            },
            {
              kind: 'combat',
              enemies: realmbreakerMonsters,
              numEnemies: 1,
              victory: [
                {
                  kind: 'text',
                  text: 'Finally, the Realmbreaker falls before you.',
                },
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
              ],
              defeat: [
                {
                  kind: 'text',
                  text: 'The Realmbreaker proves too much for you, and you are forced to flee.',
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
        kind: 'approval',
        amount: approval,
        guild,
      },
    ],
  };
};

export const createRaidMission = (
  quantity: number,
  description: string,
  intensity: string,
  sectFavour: number,
  spiritStones: number,
  approval: number,
  guild: string,
  rank?: number,
): Quest => {
  const money = randomiseReward(spiritStones, description);
  const favour = randomiseReward(sectFavour, description);

  return {
    name: `Star Resources: ${intensity} Demand`,
    displayName: tr('Star Resources: {intensity} Demand', { intensity: intensity }),
    description: description,
    category: 'guild',
    guild: guild,
    steps: [
      {
        kind: 'raid',
        amount: quantity,
        hint: tr(
          'The resources from fallen stars are in high demand. Locate {quantity}, and clear the area for our collectors ({completed} raided).',
          { quantity: quantity },
        ),
      },
      {
        kind: 'event',
        event: {
          steps: [
            {
              kind: 'speech',
              character: observerReceptionist.name,
              pose: 'bowing',
              text: `"Welcome back honored {forename}. Thank you for your hard work, here is the posted reward."`,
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
              guild: starObserversName,
              ...(rank !== undefined ? { maxRank: rank } : {}),
            },
            {
              kind: 'speech',
              character: observerReceptionist.name,
              pose: 'smiling',
              text: `"Your assistance ensures our worker's safety, and we made quite the profit this time. Please keep up the good work."`,
            },
          ],
          location: fallingStarObservatoryName,
        },
        hint: `You've cleared enough stars for the request, return for your reward.`,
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

export const createLuYushanRangeHuntMission = (
  monster: EnemyEntity,
  location: string,
  description: string,
  encounter: string,
  spiritStones: number,
  reputation: number,
  reputationName: string,
  maxReputation: ReputationTier,
  characterEncounters?: CharacterRequestEncounter | CharacterRequestEncounter[],
): Quest => {
  const alphaMonster = alpha(monster);
  const money = randomiseReward(spiritStones, description);
  const center = location.startsWith('luYuShanCenter');
  const east = location.startsWith('luYuShanEast');
  const west = location.startsWith('luYuShanWest');

  const encounters: CharacterRequestEncounter[] = characterEncounters
    ? Array.isArray(characterEncounters)
      ? characterEncounters
      : [characterEncounters]
    : [];

  const produceCharacterBranch = (): EventStep[] => {
    if (encounters.length > 0) {
      return [
        {
          kind: 'conditional',
          branches: encounters.map((characterEncounter) => ({
            condition: characterEncounter.condition,
            children: [
              ...characterEncounter.introSteps,
              {
                kind: 'teamUp',
                character: characterEncounter.character,
              },
              {
                kind: 'text',
                text: encounter,
              },
              {
                kind: 'combat',
                enemies: [alphaMonster],
                victory: [
                  {
                    kind: 'text',
                    text: 'Finally, the creature falls before you.',
                  },
                  ...characterEncounter.preRewardSteps,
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
                  ...characterEncounter.postRewardSteps,
                ],
                defeat: [
                  {
                    kind: 'text',
                    text: 'The creature proves too much for you, and you are forced to flee.',
                  },
                  ...characterEncounter.failureSteps,
                  {
                    kind: 'exit',
                  },
                ],
              },
              {
                kind: 'exit',
              },
            ],
          })),
        },
      ];
    } else {
      return [];
    }
  };

  return {
    name: `Hunt: ${alphaMonster.name}`,
    displayName: tr('Hunt: {monster_name}', {
      monster_name: alphaMonster.displayName ?? alphaMonster.name,
    }),
    description,
    category: 'requestBoard',
    steps: [
      {
        kind: 'event',
        hint: tr('Search {region} Lu Yushan Range and slay the {monster_name}.', {
          region: center ? 'Central' : west ? 'Western' : east ? 'Eastern' : '',
          monster_name: alphaMonster.displayName ?? alphaMonster.name,
        }),
        event: {
          location: location,
          steps: [
            ...produceCharacterBranch(),
            {
              kind: 'text',
              text: encounter,
            },
            {
              kind: 'combat',
              enemies: [alphaMonster],
              victory: [
                {
                  kind: 'text',
                  text: 'Finally, the creature falls before you.',
                },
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
              defeat: [
                {
                  kind: 'text',
                  text: 'The creature proves too much for you, and you are forced to flee.',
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
        kind: 'reputation',
        amount: reputation,
        name: reputationName,
        max: reputationTierToReputation[maxReputation],
      },
    ],
  };
};

export const createLuYushanRangePackQuest = (
  monster: EnemyEntity,
  location: string,
  description: string,
  encounter: string,
  spiritStones: number,
  reputation: number,
  reputationName: string,
  maxReputation: ReputationTier,
): Quest => {
  const money = randomiseReward(spiritStones, description);
  const center = location.startsWith('luYuShanCenter');
  const east = location.startsWith('luYuShanEast');
  const west = location.startsWith('luYuShanWest');

  return {
    name: `Hunt: ${monster.name} Pack`,
    displayName: tr('Hunt: {monster_name} Pack', {
      monster_name: monster.displayName ?? monster.name,
    }),
    description,
    category: 'requestBoard',
    steps: [
      {
        kind: 'event',
        hint: tr('Explore the {region} Lu Yushan Range and slay the {monster_name} pack.', {
          region: center ? 'Central' : west ? 'Western' : east ? 'Eastern' : '',
          monster_name: monster.displayName ?? monster.name,
        }),
        event: {
          location: location,
          steps: [
            {
              kind: 'text',
              text: encounter,
            },
            {
              kind: 'combat',
              enemies: [monster, monster, monster, monster],
              victory: [
                {
                  kind: 'text',
                  text: 'Finally, the last of the pack falls before you.',
                },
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
              defeat: [
                {
                  kind: 'text',
                  text: 'The pack of spirit beasts proves too much for you, and you are forced to flee.',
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
        kind: 'reputation',
        amount: reputation,
        name: reputationName,
        max: reputationTierToReputation[maxReputation],
      },
    ],
  };
};
