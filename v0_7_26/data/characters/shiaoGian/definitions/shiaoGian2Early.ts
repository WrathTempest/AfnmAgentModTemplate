import { EnemyCharacterDefinition } from '../../../../types/character';
import {
  herbGardenName,
  nineMountainSectName,
  spiritOreMineName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { cloudTalismanII } from '../../../items/talisman/cloudTalisman';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { createBeatenBranch } from '../utils/createBeatenBranch';
import { createMoneyTheftEncounter } from '../utils/createMoneyTheftEncounter';
import { createCoreITheftEncounter } from '../utils/createCoreITheftEncounter';
import { createExchangePointersEncounter } from '../utils/createExchangePointersEncounter';
import { createWeakEncounter } from '../utils/createWeakEncounter';
import { createAttackEncounter } from '../utils/createAttackEncounter';
import { shiaoGianIIEarly, shiaoGianName, shiaoGianUnlocked } from '../shiaoGianFlags';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';

export const shiaoGian2Early: EnemyCharacterDefinition = {
  kind: 'enemy',
  condition: shiaoGianIIEarly,
  realm: 'meridianOpening',
  realmProgress: 'Early',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
        battleLength: 'long',
        stances: [
          {
            name: 'attack1',
            techniques: [gatherClouds, windWall, gatherClouds, windCutter],
          },
          {
            name: 'attack2',
            techniques: [gatherClouds, galeShroud, lightningStrike, lightningStrike],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack1',
          },
          {
            kind: 'single',
            stance: 'attack2',
          },
        ],
        rotationOverrides: [],
        drops: [],
        talismans: [{ name: cloudTalismanII.name }],
        artefacts: [{ name: bladeOfFirstMountain.name }],
      },
    },
  ],
  breakthroughEncounter: {
    id: 'shiaoGianBully',
    cooldown: { min: 1, max: 3 },
    condition: 'hp >= maxhp * 0.5',
    event: [
      {
        kind: 'text',
        text: "You're simply minding your own business when a sneering voice comes from behind you.",
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'realm < meridianOpening',
            children: [
              {
                kind: 'speech',
                character: shiaoGianName,
                pose: 'smug',
                text: `"Well, look who it is. The backwater bumpkin is still lagging behind in cultivation. I've reached Meridian Opening through <name>Mortal Shedding</name>. Come, let me show you what a true sect cultivator can do."`,
              },
            ],
          },
          {
            condition: 'realm == meridianOpening',
            children: [
              {
                kind: 'speech',
                character: shiaoGianName,
                pose: 'smug',
                text: `"So you've reached Meridian Opening too. Matching my realm doesn't make us equals. I completed <name>Mortal Shedding</name> with the finest materials House Gian could provide. Come on. Let's see whether your cultivation can stand against mine."`,
              },
            ],
          },
          {
            condition: '1',
            children: [
              {
                kind: 'speech',
                character: shiaoGianName,
                pose: 'smug',
                text: `"So you've climbed beyond Meridian Opening. House Gian provided the finest materials for my <name>Mortal Shedding</name>, and they're still backing me. Come on. Let's see if your higher realm can save you."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'fightCharacter',
        character: shiaoGianName,
        victory: [
          ...createBeatenBranch(
            'meridianOpening',
            'Early',
            `"H-how!? But I got so much stronger! Heavens curse you!"`,
          ),
        ],
        defeat: [
          {
            kind: 'text',
            text: `You fall before ${shiaoGianName}, and he saunters over to stand above you, glowering fiercely.`,
          },
          {
            kind: 'speech',
            character: shiaoGianName,
            pose: 'stern',
            text: '"You are a disgrace. Leave the sect before you humiliate yourself any further."',
          },
        ],
      },
    ],
  },
  attackEvent: [createAttackEncounter('meridianOpening', 'Early')],
  beatenResetMonths: 5,
  encounters: [
    createMoneyTheftEncounter('meridianOpening', 'Early'),
    createCoreITheftEncounter('meridianOpening', 'Early'),
    createExchangePointersEncounter('meridianOpening', 'Early'),
    createWeakEncounter('meridianOpening', 'Early'),
  ],
  locations: [
    {
      kind: 'wander',
      condition: shiaoGianUnlocked,
      route: [
        {
          location: nineMountainSectName,
          duration: { min: 1, max: 1 },
        },
        {
          location: '',
          duration: { min: 1, max: 3 },
        },
        {
          location: xiDianOutpostName,
          duration: { min: 1, max: 1 },
        },
        {
          location: nineMountainSectName,
          duration: { min: 1, max: 1 },
        },
        {
          location: '',
          duration: { min: 1, max: 3 },
        },
        {
          location: spiritOreMineName,
          duration: { min: 1, max: 1 },
        },
        {
          location: nineMountainSectName,
          duration: { min: 1, max: 1 },
        },
        {
          location: herbGardenName,
          duration: { min: 1, max: 1 },
        },
        {
          location: '',
          duration: { min: 1, max: 3 },
        },
      ],
    },
  ],
};
