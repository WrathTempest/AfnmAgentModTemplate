import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { spinningKick } from '../../../techniques/fist/3/spinningKick';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { craneStance } from '../../../techniques/fist/1/craneStance';

export const meiLingxi: EnemyEntity = {
  ...genericWoman2,
  name: 'Mei Lingxi',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'punch',
      techniques: [
        dragonInfusion,
        aggressiveAdvance,
        craneStance,
        spinningKick,
        spinningKick,
        focusBlast,
      ],
    },
    {
      name: 'blast',
      techniques: [
        dragonInfusion,
        visualiseSuccess,
        aggressiveAdvance,
        palmBlast,
        palmBlast,
        focusBlast,
      ],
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
  artefacts: [nineMountainHammerPlus],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: innerFuryPillPlusMap.coreFormation,
    },
  ],
};
