import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'blast',
      techniques: [forgeFleetingShield, createWeakpoint, hammerAnvil],
    },
    {
      name: 'setup',
      techniques: [hammerAnvil, hammerAnvil, forgeDancingSword],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'blast',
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
  artefacts: [bladeOfFirstMountain],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.bodyForging,
    },
  ],
};
