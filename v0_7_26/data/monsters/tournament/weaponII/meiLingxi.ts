import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { armourUp } from '../../../techniques/weapon/2/armourUp';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { forgeDancingAxe } from '../../../techniques/weapon/2/forgeDancingAxe';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { igniteFurnace } from '../../../techniques/weapon/2/igniteFurnace';
import { metalShardTalismanII } from '../../../items/talisman/metalShardTalisman';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Jinshu',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [hammerAnvil, forgeFleetingShield, hammerAnvil, armourUp],
    },
    {
      name: 'setup',
      techniques: [igniteFurnace, forgeDancingSword, forgeDancingDagger, forgeDancingAxe],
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
      pill: innerFuryPillPlusMap.meridianOpening,
    },
  ],
};
