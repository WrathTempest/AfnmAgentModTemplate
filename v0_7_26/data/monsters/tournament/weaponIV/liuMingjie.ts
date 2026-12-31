import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { forgeDancingAxe } from '../../../techniques/weapon/2/forgeDancingAxe';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { unleashArsenal } from '../../../techniques/weapon/3/unleashArsenal';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { attunedPuppetWeapon } from '../../../items/artefacts/attunedPuppet';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Mingjie',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        endlessShattering,
        hammerAnvil,
        forgeFleetingShield,
        hammerAnvil,
        hammerAnvil,
        unleashArsenal,
      ],
    },
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        hammerAnvil,
        forgeDancingSword,
        forgeDancingDagger,
        forgeDancingAxe,
        fracturingHammer,
      ],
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
  artefacts: [attunedPuppetWeapon],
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
