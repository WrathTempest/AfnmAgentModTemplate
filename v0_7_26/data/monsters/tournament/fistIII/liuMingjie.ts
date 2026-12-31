import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { visualiseVictory } from '../../../techniques/fist/2/visualiseVictory';
import { rendingClaw } from '../../../techniques/fist/3/rendingClaw';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Mingjie',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'seal',
      techniques: [sealMeridian, sealMeridian, craneStance, craneStance, flashingFootwork],
    },
    {
      name: 'blast',
      techniques: [flashingFootwork, visualiseVictory, focusBlast, focusBlast, rendingClaw],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'seal',
    },
    {
      kind: 'single',
      stance: 'blast',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [skyfallBow],
  pills: [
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
