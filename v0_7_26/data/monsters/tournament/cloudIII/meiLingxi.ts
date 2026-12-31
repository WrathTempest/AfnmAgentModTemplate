import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';
import { chokingFog } from '../../../techniques/cloud/3/chokingFog';
import { supercellCyclone } from '../../../techniques/cloud/3/supercellCyclone';
import { controlledTempest } from '../../../techniques/cloud/2/controlledTempest';
import { greaterCloudTalismanIII } from '../../../items/talisman/cloudTalisman';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Lingxi',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [gatherClouds, emboldeningShroud, lingeringSpiritDew, chokingFog, chokingFog],
    },
    {
      name: 'attack2',
      techniques: [controlledTempest, chokingFog, chokingFog, chokingFog, supercellCyclone],
    },
    {
      name: 'setup',
      techniques: [
        gatherClouds,
        soothingMist,
        controlledTempest,
        lingeringSpiritDew,
        emboldeningShroud,
      ],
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
  artefacts: [skyfallBow],
  talismans: [greaterCloudTalismanIII],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
  ],
};
