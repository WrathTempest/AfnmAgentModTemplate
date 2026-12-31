import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { hundredYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { suppressingGale } from '../../../techniques/cloud/2/suppressingGale';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { buildingStorm } from '../../../techniques/cloud/1/buildingStorm';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Gian',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [buildingStorm, lingeringSpiritDew, emboldeningShroud, suppressingGale],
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
  artefacts: [hundredYearBlade],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
  ],
};
