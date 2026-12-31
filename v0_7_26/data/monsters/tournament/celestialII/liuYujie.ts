import { genericWoman } from '../../../characters/generic/genericWoman';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { eclipticBlast } from '../../../techniques/celestial/2/eclipticBlast';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { sunStrike } from '../../../techniques/celestial/1/sunStrike';

export const luiYujie: EnemyEntity = {
  ...genericWoman,
  name: 'Liu Yujie',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [sunStrike, deepenShadows, sunrise, eclipticBlast],
    },
    {
      name: 'setup',
      techniques: [moonrise, deepenShadows, sunrise, intensifyLight],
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
  artefacts: [celestialTalon],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.meridianOpening,
    },
  ],
};
