import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { eclipticBlast } from '../../../techniques/celestial/2/eclipticBlast';
import { skyfallBowPlus } from '../../../items/artefacts/skyfallBow';
import { dayspring } from '../../../techniques/celestial/3/dayspring';
import { twilightFlare } from '../../../techniques/celestial/3/twilightFlare';
import { dawnFlash } from '../../../techniques/celestial/3/dawnFlash';
import { guardianStar } from '../../../techniques/celestial/3/guardianStar';
import { dawnTalismanIII } from '../../../items/talisman/dawnTalisman';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Mingjie',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [guardianStar, intensifyLight, twilightFlare, eclipticBlast, dawnFlash],
    },
    {
      name: 'setup',
      techniques: [dayspring, intensifyLight, twilightFlare, eclipticBlast, dawnFlash],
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
  talismans: [dawnTalismanIII],
  artefacts: [skyfallBowPlus],
  pills: [
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
  ],
};
