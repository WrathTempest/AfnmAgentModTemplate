import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { supercellCyclone } from '../../../techniques/cloud/3/supercellCyclone';
import { vitalMist } from '../../../techniques/cloud/4/vitalMist';
import { controlledTempest } from '../../../techniques/cloud/2/controlledTempest';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';
import { chokingFog } from '../../../techniques/cloud/3/chokingFog';
import { bottledStorm } from '../../../techniques/cloud/4/bottledStorm';
import { headwind } from '../../../techniques/cloud/4/headwind';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { attunedPuppetCloud } from '../../../items/artefacts/attunedPuppet';
import { greaterCloudTalismanPlusIV } from '../../../items/talisman/cloudTalisman';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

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
        gatherClouds,
        chokingFog,
        soothingMist,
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
      pill: ironskinPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.coreFormation,
    },
  ],
};
