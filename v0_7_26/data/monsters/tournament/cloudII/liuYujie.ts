import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { suppressingGale } from '../../../techniques/cloud/2/suppressingGale';
import { buildingStorm } from '../../../techniques/cloud/1/buildingStorm';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';
import { cracklingShield } from '../../../techniques/cloud/2/cracklingShield';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [buildingStorm, lingeringSpiritDew, cracklingShield, suppressingGale],
    },
    {
      name: 'attack2',
      techniques: [buildingStorm, galeShroud, windCutter, windCutter],
    },
    {
      name: 'setup',
      techniques: [gatherClouds, thunderClap, soothingMist, windWall],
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
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'setup',
      condition: '1',
    },
  ],
  drops: [],
  artefacts: [celestialTalon],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.meridianOpening,
    },
  ],
};
