import { EnemyCharacterDefinition } from '../../../../types/character';
import {
  herbGardenName,
  nineMountainSectName,
  spiritOreMineName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { cloudTalismanII } from '../../../items/talisman/cloudTalisman';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { createBeatenBranch } from '../utils/createBeatenBranch';
import { createMoneyTheftEncounter } from '../utils/createMoneyTheftEncounter';
import { createCoreIITheftEncounter } from '../utils/createCoreIITheftEncounter';
import { createExchangePointersEncounter } from '../utils/createExchangePointersEncounter';
import { createWeakEncounter } from '../utils/createWeakEncounter';
import { createAttackEncounter } from '../utils/createAttackEncounter';
import { shiaoGianIIMid, shiaoGianName, shiaoGianUnlocked } from '../shiaoGianFlags';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';

export const shiaoGian2Mid: EnemyCharacterDefinition = {
  kind: 'enemy',
  condition: shiaoGianIIMid,
  realm: 'meridianOpening',
  realmProgress: 'Middle',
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
        kind: 'rankReactiveDialogue',
        playerBelow: [
          {
            kind: 'speech',
            character: shiaoGianName,
            pose: 'smug',
            text: `"Well, look who it is. The backwater bumpkin, looking just as pitiful as ever. Unlike you, I have been working hard, and acquired new gear and new techniques. Come, let me show you the strength a disciple of the sect truly should wield."`,
          },
        ],
        playerEqual: [
          {
            kind: 'speech',
            character: shiaoGianName,
            pose: 'smug',
            text: `"Still standing beside me? Matching my rank does not make us equals. I have spent this whole stage sharpening my techniques while you chased a title. Come on, and let us see whether your promotion bought you anything worth fearing."`,
          },
        ],
        playerAbove: [
          {
            kind: 'speech',
            character: shiaoGianName,
            pose: 'stern',
            text: `"Your promotion changed the order of the robes, not the weakness underneath. The sect may expect me to step aside for you, but I will not bow because a ledger changed your place. Come on. I will make them watch their new favourite fail."`,
          },
        ],
      },
      {
        kind: 'fightCharacter',
        character: shiaoGianName,
        victory: [
          ...createBeatenBranch(
            'meridianOpening',
            'Middle',
            `"W-what!? Impossible! How are you this strong! Curse you!"`,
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
  attackEvent: [createAttackEncounter('meridianOpening', 'Middle')],
  beatenResetMonths: 5,
  encounters: [
    createMoneyTheftEncounter('meridianOpening', 'Middle'),
    createCoreIITheftEncounter('meridianOpening', 'Middle'),
    createExchangePointersEncounter('meridianOpening', 'Middle'),
    createWeakEncounter('meridianOpening', 'Middle'),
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
