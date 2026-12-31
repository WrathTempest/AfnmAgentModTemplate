import { EnemyEntity, EventStep, GameEvent, IncreaseInstabilityStep, Rarity } from '../../types';
import { ExpeditionTeam, ExpeditionTiles } from '../../types/expedition';
import { randomInt } from '../../util/randomInt';
import { vitalSurgeBuffs, vitalSurgeDurationDays } from '../../data/expedition/healerRestBuff';

export function createTileEventSteps(
  tile: ExpeditionTiles,
  instability: number,
  location: string,
  enemy: EnemyEntity,
  roleBoon: Record<string, number>,
  team: ExpeditionTeam,
  ambushEnemies?: EnemyEntity[],
  ambush?: boolean,
): GameEvent {
  const event: GameEvent = {
    location: location,
    steps: [
      {
        kind: 'flag',
        flag: 'complete',
        value: '1',
        global: false,
      },
    ],
  };

  const locationStep: EventStep = {
    kind: 'location',
    location: tile.name,
  };

  const instabilityStep: IncreaseInstabilityStep = {
    kind: 'instability',
  };

  const ambushEnemyList: EnemyEntity[] = [];
  const stabilizerReduction = 1 - Math.min(roleBoon['stabilizer'] ?? 0, 100) / 100;
  const instabilityStatScale = (instability * stabilizerReduction) / 65;
  const instabilityCountScale = (instability * stabilizerReduction) / 10;
  if (ambushEnemies) {
    let count = Math.round(1 * (1 + instabilityCountScale));
    for (let i = 0; i < count; i++) {
      const index = randomInt(0, ambushEnemies.length - 1);
      ambushEnemyList.push({
        ...ambushEnemies[index],
        statMultipliers: {
          hp: Math.ceil(1 * (1 + instabilityStatScale)),
          power: Math.ceil(1 * (1 + instabilityStatScale)),
        },
        shardMult: 0,
      });
    }
  }

  const ambushSteps: EventStep[] = [
    {
      kind: 'text',
      text: `You cautiously roam the area while carefully sensing your surroundings for danger.`,
    },
    {
      kind: 'text',
      text: `You quickly stop as suddenly numerous enemies enter your senses, barreling towards your direction from miles away. The innate nature of the beasts here is thrown to the wind, and you prepare yourself for the worst.`,
    },
    {
      kind: 'text',
      text: `Just as you had anticipated, the beasts were on the hunt for you. Their stampede continues, now only a few hundred feet away. You settle your mind and throw yourself into the fray.`,
    },
    {
      kind: 'combat',
      enemies: ambushEnemyList,
      victory: [
        {
          kind: 'text',
          text: `With the beasts slain you settle your tense nerves. The longer you stay here the more these stampedes have been occurring, so you remind yourself to hurry up locating the exit.`,
        },
        {
          kind: 'text',
          text: `After catching your breath you continue searching for whatever secrets this region holds.`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: `The stampeding beasts wear you down until you finally fall. In a flash of light, you are transported away, saved before your final moments truly occur.`,
        },
        { kind: 'endExpedition', failed: true },
        { kind: 'exit' },
      ],
    },
  ];

  switch (tile.kind) {
    case 'entrance':
      const entranceSteps = tile.intro;
      return { ...event, steps: [locationStep, ...entranceSteps, ...event.steps] };
    case 'exit':
      const exitSteps = tile.intro;
      return {
        ...event,
        steps: [
          locationStep,
          ...(ambush ? ambushSteps : []),
          ...exitSteps,
          {
            kind: 'choice',
            choices: [
              {
                text: 'Activate exit formation',
                children: [
                  {
                    kind: 'text',
                    text: `After briefly inspecting the array for problems you are satisfied with it's condition. You slowly guide energy through the carved lines, while it's glow slowly becomes more and more intense.`,
                  },
                  { kind: 'endExpedition', failed: false },
                  {
                    kind: 'text',
                    text: `With a final prismatic collection of light, a portal is ripped open in the center of the array. Steeling yourself for the gut wrenching journey ahead, you step into the portal and leave behind this forsaken world.`,
                  },
                ],
              },
              {
                text: 'Return later',
                children: [
                  {
                    kind: 'text',
                    text: `You turn away and decide to continue the expedition, perhaps more rewards are yet to be uncovered.`,
                  },
                  {
                    kind: 'exit',
                  },
                ],
              },
            ],
          },
          {
            kind: 'flag',
            flag: 'complete',
            value: '1',
            global: false,
            condition: 'exited = 1',
          },
        ],
      };
    case 'combat':
      const combatSteps = tile.intro;
      const combatItems = tile.items ?? [];
      const combatMap = combatItems.map(({ item, count }) => ({
        item,
        count,
      }));
      return {
        ...event,
        steps: [
          locationStep,
          ...combatSteps,
          {
            kind: 'combat',
            enemies: [
              {
                ...enemy!,
                statMultipliers: {
                  hp: tile.modifier
                    ? Math.floor(tile.modifier * (1 + instabilityStatScale))
                    : Math.ceil(1 * (1 + instabilityStatScale)),
                  power: tile.modifier
                    ? Math.floor(tile.modifier * (1 + instabilityStatScale))
                    : Math.ceil(1 * (1 + instabilityStatScale)),
                },
                shardMult: 0,
              },
            ],
            numEnemies: tile.enemyCount
              ? Math.round(tile.enemyCount * (1 + instabilityCountScale))
              : Math.round(1 * (1 + instabilityCountScale)),
            victory: [
              {
                kind: `text`,
                text: `Your precise strike lashes out and brings the battlefield to an eerie silence. You look around at the remains of the beasts you felled and begin to collect yourself.`,
              },
              ...(combatMap.length
                ? ([
                    {
                      kind: 'addToFound',
                      items: combatMap,
                    },
                  ] as EventStep[])
                : []),
              {
                kind: 'text',
                text: `With your breathing now stable and the battlefield cleaned up, you prepare yourself to continue your expedition.`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `The group of enemies proves too much, their strength and number overwhelming you. Just as you see a blow shooting towards you, certain to end your life, a piercing flash of light erupts and you are pulled out of the expedition into a spatial channel.`,
              },
              {
                kind: 'endExpedition',
                failed: true,
              },
              { kind: 'exit' },
            ],
          },
          ...event.steps,
          instabilityStep,
        ],
      };
    case 'boss':
      const bossSteps = tile.intro;
      const bossItems = tile.items ?? [];
      const bossMap = bossItems.map(({ item, count }) => ({
        item,
        count,
      }));
      return {
        ...event,
        steps: [
          locationStep,
          ...bossSteps,
          {
            kind: 'combat',
            enemies: [
              {
                ...enemy!,
                statMultipliers: {
                  hp: tile.modifier
                    ? Math.floor(
                        tile.modifier *
                          (1 + instabilityStatScale) *
                          (roleBoon['fighter'] ? 1 - Math.min(roleBoon['fighter'], 99) / 100 : 1),
                      )
                    : Math.ceil(
                        1 *
                          (1 + instabilityStatScale) *
                          (roleBoon['fighter'] ? 1 - Math.min(roleBoon['fighter'], 99) / 100 : 1),
                      ),
                  power: tile.modifier
                    ? Math.floor(tile.modifier * (1 + instabilityStatScale))
                    : Math.ceil(1 * (1 + instabilityStatScale)),
                },
                shardMult: 0,
              },
            ],
            victory: [
              {
                kind: `text`,
                text: `Deftly avoiding a desperate dying strike, you counterattack fiercely, causing the beast to crumble and breath it's last. You look around to ensure there are no more threats while steadying your chaotic qi.`,
              },
              ...(bossMap.length
                ? ([
                    {
                      kind: 'addToFound',
                      items: bossMap,
                    },
                  ] as EventStep[])
                : []),
              {
                kind: 'text',
                text: `With the threat eliminated and your body regulated to the best condition it can be, you prepare to continue the expedition.`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `The power released in each blow threatens to shatter bones, and rip sinew at the slightest touch. You are overwhelmed and on the verge of defeat when a blinding flash of light appears. With it, you are dragged into a spatial tunnel, pulled from the failed expedition.`,
              },
              {
                kind: 'endExpedition',
                failed: true,
              },
              { kind: 'exit' },
            ],
          },
          ...event.steps,
          instabilityStep,
        ],
      };
    case 'challenge':
      const challengeSteps = tile.intro;
      const challengeItems = tile.items ?? [];
      const challengeMap = challengeItems.map(({ item, count }) => ({
        item,
        count,
      }));
      return {
        ...event,
        steps: [
          locationStep,
          ...challengeSteps,
          {
            kind: 'combat',
            enemies: [
              {
                ...enemy!,
                statMultipliers: {
                  hp: tile.modifier
                    ? Math.floor(
                        tile.modifier *
                          (1 + instabilityStatScale) *
                          (roleBoon['fighter'] ? 1 - Math.min(roleBoon['fighter'], 99) / 100 : 1),
                      )
                    : Math.ceil(
                        1 *
                          (1 + instabilityStatScale) *
                          (roleBoon['fighter'] ? 1 - Math.min(roleBoon['fighter'], 99) / 100 : 1),
                      ),
                  power: tile.modifier
                    ? Math.floor(tile.modifier * (1 + instabilityStatScale))
                    : Math.ceil(1 * (1 + instabilityStatScale)),
                },
                shardMult: 0,
              },
            ],
            victory: [
              {
                kind: `text`,
                text: `The intensity of this fight easily rivals anything experienced on the Linghe continent. Each blow could easily have been your last, but with extreme focus and well practised motions you arise victorious against the behemoth guarding this region.`,
              },
              ...(challengeMap.length
                ? ([
                    {
                      kind: 'addToFound',
                      items: challengeMap,
                    },
                  ] as EventStep[])
                : []),
              {
                kind: 'text',
                text: `After finishing your recovery following that tense fight, you rise and prepare to continue your expedition.`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `The power on display from this beast outclasses anything you've seen before, and your defeat just as intense. Luckily, right before an early demise through unjust means, a flash of light blinds everything and you are pulled from the expedition.`,
              },
              {
                kind: 'endExpedition',
                failed: true,
              },
              { kind: 'exit' },
            ],
          },
          ...event.steps,
          instabilityStep,
        ],
      };
    case 'buff':
      const buffSteps = tile.intro;
      return {
        ...event,
        steps: [
          locationStep,
          ...(ambush ? ambushSteps : []),
          ...buffSteps,
          ...event.steps,
          instabilityStep,
        ],
      };
    case 'debuff':
      const debuffSteps = tile.intro;
      return {
        ...event,
        steps: [
          locationStep,
          ...(ambush ? ambushSteps : []),
          ...debuffSteps,
          ...event.steps,
          instabilityStep,
        ],
      };
    case 'boonBane':
      const boonBaneSteps = tile.intro;
      return {
        ...event,
        steps: [
          locationStep,
          ...(ambush ? ambushSteps : []),
          ...boonBaneSteps,
          ...event.steps,
          instabilityStep,
        ],
      };
    case 'puzzle':
      const puzzleSteps = tile.intro;
      return {
        ...event,
        steps: [locationStep, ...(ambush ? ambushSteps : []), ...puzzleSteps, instabilityStep],
      };
    case 'treasure':
      const treasureSteps = tile.intro;
      return {
        ...event,
        steps: [
          locationStep,
          ...(ambush ? ambushSteps : []),
          ...treasureSteps,
          ...event.steps,
          instabilityStep,
        ],
      };
    case 'extract':
      const extractSteps = tile.intro;
      const isMultiExtract = tile.extractCount !== 1;
      return {
        ...event,
        steps: [
          locationStep,
          ...(ambush ? ambushSteps : []),
          ...extractSteps,
          {
            kind: 'choice',
            choices: [
              {
                text: isMultiExtract ? 'Insert items' : 'Insert item',
                children: [
                  {
                    kind: 'addToExtracted',
                    extractSlots: tile.extractCount,
                    cancel: [{ kind: 'exit' }],
                  },
                  {
                    kind: 'text',
                    text: `The array's glow blossoms around every item you placed inside. When it fades, an exact duplicate rests beside each original inserted.`,
                  },
                  { kind: 'flag', flag: 'extracted', value: '1', global: true },
                  instabilityStep,
                ],
              },
              {
                text: 'Return later',
                children: [
                  {
                    kind: 'exit',
                  },
                ],
              },
            ],
          },
          {
            kind: 'flag',
            flag: 'complete',
            value: '1',
            global: false,
            condition: 'extracted = 1',
          },
        ],
      };
    case 'rest':
      const restSteps = tile.intro;
      // Healers no longer pad the heal. Instead, resting grants a long-lived,
      // very beneficial buff (mirrors buff tiles). Each healer rarity present
      // grants its own independent Vital Surge (stronger at higher rarities),
      // and additional healers of the same rarity extend that buff's duration.
      const healerCountByRarity = new Map<Rarity, number>();
      for (const member of team) {
        if (member.role.role === 'healer') {
          healerCountByRarity.set(
            member.role.rarity,
            (healerCountByRarity.get(member.role.rarity) ?? 0) + 1,
          );
        }
      }
      const healerBuffSteps: EventStep[] = [...healerCountByRarity.entries()].map(
        ([rarity, count]) => ({
          kind: 'createBuff',
          buff: vitalSurgeBuffs[rarity],
          amount: `${vitalSurgeDurationDays(count)}`,
          debuff: false,
          persistBeyondEvent: true,
        }),
      );
      return {
        ...event,
        steps: [
          locationStep,
          ...(ambush ? ambushSteps : []),
          ...restSteps,
          {
            kind: 'choice',
            choices: [
              {
                text: 'Rest and recover',
                children: [
                  {
                    kind: 'changeHp',
                    amount: `maxhp*${tile.baseRestore}`,
                  },
                  ...healerBuffSteps,
                  {
                    kind: 'flag',
                    flag: 'rested',
                    value: '1',
                    global: false,
                  },
                  instabilityStep,
                ],
              },
              {
                text: 'Return later',
                children: [
                  {
                    kind: 'exit',
                  },
                ],
              },
            ],
          },
          {
            kind: 'flag',
            flag: 'complete',
            value: '1',
            global: false,
            condition: 'rested = 1',
          },
        ],
      };
  }
}
