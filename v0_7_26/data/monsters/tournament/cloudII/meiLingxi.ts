import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { ballLightning } from '../../../techniques/cloud/2/ballLightning';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { controlledTempest } from '../../../techniques/cloud/2/controlledTempest';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';
import { cracklingShield } from '../../../techniques/cloud/2/cracklingShield';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Lingxi',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [gatherClouds, emboldeningShroud, cracklingShield, thunderClap],
    },
    {
      name: 'attack2',
      techniques: [controlledTempest, ballLightning, lightningStrike, lightningStrike],
    },
    {
      name: 'setup',
      techniques: [gatherClouds, soothingMist, gatherClouds, controlledTempest],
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
  artefacts: [bladeOfFirstMountainPlus],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.meridianOpening,
    },
  ],
};
