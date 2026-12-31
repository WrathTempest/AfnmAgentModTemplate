import { EnemyCharacterDefinition } from '../../../../types/character';
import { cloudTalismanII } from '../../../items/talisman/cloudTalisman';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { createAttackEncounter } from '../utils/createAttackEncounter';
import { shiaoGianGoToShenHenda } from '../shiaoGianFlags';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';

export const shiaoGian2LateShenHenda: EnemyCharacterDefinition = {
  kind: 'enemy',
  condition: shiaoGianGoToShenHenda,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'medium',
        battleLength: 'medium',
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
  encounters: [],
  locations: [
    {
      kind: 'static',
      condition: '1',
      location: '',
    },
  ],
};
