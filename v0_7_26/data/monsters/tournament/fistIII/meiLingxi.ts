import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { nineMountainHammer } from '../../../items/artefacts/nineMountainHammer';
import { spinningKick } from '../../../techniques/fist/3/spinningKick';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sacrificialThrow } from '../../../techniques/fist/3/sacrificialThrow';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Lingxi',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'punch',
      techniques: [dragonInfusion, craneStance, spinningKick, spinningKick, sacrificialThrow],
    },
    {
      name: 'blast',
      techniques: [dragonInfusion, craneStance, palmBlast, palmBlast, rippleFist],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'punch',
    },
    {
      kind: 'single',
      stance: 'blast',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [nineMountainHammer],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.qiCondensation,
    },
  ],
};
