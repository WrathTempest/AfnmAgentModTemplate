import { genericMan } from '../../../characters/generic/genericMan';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { visualiseVictory } from '../../../techniques/fist/2/visualiseVictory';
import { rendingClaw } from '../../../techniques/fist/3/rendingClaw';
import { focusBlast } from '../../../techniques/fist/2/focusBlast';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { turtleInfusion } from '../../../techniques/fist/4/turtleInfusion';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';

export const liuMingjie: EnemyEntity = {
  ...genericMan,
  name: 'Liu Mingjie',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'seal',
      techniques: [
        turtleInfusion,
        sealMeridian,
        sealMeridian,
        craneStance,
        craneStance,
        flashingFootwork,
      ],
    },
    {
      name: 'blast',
      techniques: [
        dragonInfusion,
        flashingFootwork,
        visualiseVictory,
        focusBlast,
        focusBlast,
        rendingClaw,
      ],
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
  artefacts: [nineMountainHammerPlus],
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
