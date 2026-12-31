import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { controlledTempest } from '../../../techniques/cloud/2/controlledTempest';
import { bottledStorm } from '../../../techniques/cloud/4/bottledStorm';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';
import { vitalMist } from '../../../techniques/cloud/4/vitalMist';
import { supercellCyclone } from '../../../techniques/cloud/3/supercellCyclone';
import { headwind } from '../../../techniques/cloud/4/headwind';
import { chokingFog } from '../../../techniques/cloud/3/chokingFog';
import { greaterCloudTalismanPlusIV } from '../../../items/talisman/cloudTalisman';
import { attunedPuppetCloud } from '../../../items/artefacts/attunedPuppet';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Gian',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard+',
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
        emboldeningShroud,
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
      pill: ironskinPillPlusMap.coreFormation,
    },
  ],
};
