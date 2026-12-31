import { genericWoman6 } from '../../../characters/generic/genericWoman6';
import { EnemyEntity } from '../../../../types/entity';

import { craneStance } from '../../../techniques/fist/1/craneStance';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { meteorKick } from '../../../techniques/fist/1/meteorKick';
import { nineMountainHammer } from '../../../items/artefacts/nineMountainHammer';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { visualiseVictory } from '../../../techniques/fist/2/visualiseVictory';

export const linXiaolan: EnemyEntity = {
  ...genericWoman6,
  name: 'Lin Xiaolan',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'focus',
      techniques: [sealMeridian, craneStance, visualiseSuccess, visualiseSuccess, visualiseVictory],
    },
    {
      name: 'kick',
      techniques: [dragonInfusion, sealMeridian, craneStance, craneStance, meteorKick],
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
  artefacts: [nineMountainHammer],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
  ],
};
