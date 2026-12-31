import { EnemyCharacterDefinition } from '../../../../types/character';
import {
  herbGardenName,
  nineMountainSectName,
  spiritOreMineName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { cloudTalismanI } from '../../../items/talisman/cloudTalisman';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { createMoneyTheftEncounter } from '../utils/createMoneyTheftEncounter';
import { createCoreITheftEncounter } from '../utils/createCoreITheftEncounter';
import { createExchangePointersEncounter } from '../utils/createExchangePointersEncounter';
import { createWeakEncounter } from '../utils/createWeakEncounter';
import { createAttackEncounter } from '../utils/createAttackEncounter';
import { shiaoGianUnlocked } from '../shiaoGianFlags';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';

export const shiaoGian1Late: EnemyCharacterDefinition = {
  kind: 'enemy',
  condition: shiaoGianUnlocked,
  realm: 'bodyForging',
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
            techniques: [gatherClouds, windWall, windCutter],
          },
          {
            name: 'attack2',
            techniques: [gatherClouds, windCutter, lightningStrike],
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
        talismans: [{ name: cloudTalismanI.name }],
        artefacts: [{ name: bladeOfFirstMountain.name }],
      },
    },
  ],
  attackEvent: [createAttackEncounter('bodyForging', 'Late')],
  beatenResetMonths: 5,
  encounters: [
    createMoneyTheftEncounter('bodyForging', 'Late'),
    createCoreITheftEncounter('bodyForging', 'Late'),
    createExchangePointersEncounter('bodyForging', 'Late'),
    createWeakEncounter('bodyForging', 'Late'),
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
