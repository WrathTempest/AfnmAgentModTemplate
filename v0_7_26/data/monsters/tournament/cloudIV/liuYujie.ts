import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { controlledTempest } from '../../../techniques/cloud/2/controlledTempest';
import { bottledStorm } from '../../../techniques/cloud/4/bottledStorm';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';
import { chokingFog } from '../../../techniques/cloud/3/chokingFog';
import { supercellCyclone } from '../../../techniques/cloud/3/supercellCyclone';
import { headwind } from '../../../techniques/cloud/4/headwind';
import { vitalMist } from '../../../techniques/cloud/4/vitalMist';
import { greaterCloudTalismanPlusIV } from '../../../items/talisman/cloudTalisman';
import { attunedPuppetCloud } from '../../../items/artefacts/attunedPuppet';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [
        headwind,
        chokingFog,
        chokingFog,
        emboldeningShroud,
        chokingFog,
        supercellCyclone,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        headwind,
        chokingFog,
        chokingFog,
        lingeringSpiritDew,
        controlledTempest,
        supercellCyclone,
      ],
    },
    {
      name: 'setup',
      techniques: [
        bottledStorm,
        controlledTempest,
        emboldeningShroud,
        lingeringSpiritDew,
        vitalMist,
        supercellCyclone,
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
  artefacts: [attunedPuppetCloud],
  talismans: [greaterCloudTalismanPlusIV],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.coreFormation,
    },
  ],
};
