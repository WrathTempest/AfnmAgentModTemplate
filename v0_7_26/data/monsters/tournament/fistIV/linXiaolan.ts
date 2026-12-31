import { genericWoman6 } from '../../../characters/generic/genericWoman6';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { turtleInfusion } from '../../../techniques/fist/4/turtleInfusion';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';
import { visualiseVictory } from '../../../techniques/fist/2/visualiseVictory';

export const linXiaolan: EnemyEntity = {
  ...genericWoman6,
  name: 'Lin Xiaolan',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'focus',
      techniques: [
        turtleInfusion,
        sealMeridian,
        craneStance,
        visualiseSuccess,
        visualiseSuccess,
        visualiseVictory,
      ],
    },
    {
      name: 'kick',
      techniques: [
        dragonInfusion,
        sealMeridian,
        craneStance,
        craneStance,
        flashingFootwork,
        crashingMountain,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'focus',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
    {
      kind: 'single',
      stance: 'kick',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [nineMountainHammerPlus],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.coreFormation,
    },
  ],
};
