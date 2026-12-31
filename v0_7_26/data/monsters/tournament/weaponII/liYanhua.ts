import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeDancingAxe } from '../../../techniques/weapon/2/forgeDancingAxe';
import { igniteFurnace } from '../../../techniques/weapon/2/igniteFurnace';
import { armourUp } from '../../../techniques/weapon/2/armourUp';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { metalShardTalismanII } from '../../../items/talisman/metalShardTalisman';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [hammerAnvil, forgeFleetingShield, hammerAnvil, armourUp],
    },
    {
      name: 'setup',
      techniques: [igniteFurnace, forgeDancingSword, hammerFoe, forgeDancingAxe],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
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
  talismans: [metalShardTalismanII],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.meridianOpening,
    },
  ],
};
