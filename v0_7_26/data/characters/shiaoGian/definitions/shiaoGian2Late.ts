import { EnemyCharacterDefinition } from '../../../../types/character';
import {
  herbGardenName,
  nineMountainSectName,
  spiritOreMineName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { cloudTalismanII } from '../../../items/talisman/cloudTalisman';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { createBeatenBranch } from '../utils/createBeatenBranch';
import { createMoneyTheftEncounter } from '../utils/createMoneyTheftEncounter';
import { createCoreIITheftEncounter } from '../utils/createCoreIITheftEncounter';
import { createExchangePointersEncounter } from '../utils/createExchangePointersEncounter';
import { createWeakEncounter } from '../utils/createWeakEncounter';
import { createAttackEncounter } from '../utils/createAttackEncounter';
import { shiaoGianIILate, shiaoGianName, shiaoGianUnlocked } from '../shiaoGianFlags';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';

export const shiaoGian2Late: EnemyCharacterDefinition = {
  kind: 'enemy',
  condition: shiaoGianIILate,
  realm: 'meridianOpening',
  realmProgress: 'Late',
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
        artefacts: [{ name: bladeOfFirstMountainPlus.name }],
      },
    },
  ],
  attackEvent: [createAttackEncounter('meridianOpening', 'Late')],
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
        kind: 'rankReactiveDialogue',
        playerBelow: [
          {
            kind: 'speech',
            character: shiaoGianName,
            pose: 'smug',
            text: `"Still around, I see, and still pushing on. That might have been an admirable trait where you came from, but here you have to face reality. You do not belong here, and I'm going to show you why. My family has the resources to buy me the very best in cultivator equipment, and I'm going to show you what that looks like."`,
          },
        ],
        playerEqual: [
          {
            kind: 'speech',
            character: shiaoGianName,
            pose: 'smug',
            text: `"Still here? House Gian paid for every weapon I carry, and you think one breakthrough puts us on the same footing. Come closer. I want to hear what that confidence sounds like when my blade breaks it."`,
          },
        ],
        playerAbove: [
          {
            kind: 'speech',
            character: shiaoGianName,
            pose: 'stern',
            text: `"The sect may bow when your new title enters a room. House Gian does not. You have taken my place in their eyes, so I will take something from you in return. Come prove that title can survive a fight."`,
          },
        ],
      },
      {
        kind: 'fightCharacter',
        character: shiaoGianName,
        victory: [
          ...createBeatenBranch(
            'meridianOpening',
            'Late',
            `"This cannot be! All those resources, all that gear, and I can't even beat <i>you</i>!? Monster! Demon!"`,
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
  encounters: [
    createMoneyTheftEncounter('meridianOpening', 'Late'),
    createCoreIITheftEncounter('meridianOpening', 'Late'),
    createExchangePointersEncounter('meridianOpening', 'Late'),
    createWeakEncounter('meridianOpening', 'Late'),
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
