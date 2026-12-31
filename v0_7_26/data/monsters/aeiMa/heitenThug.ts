import { genericThug } from '../../characters/generic/genericThug';
import { EnemyEntity } from '../../../types/entity';
import { nineMountainHammer } from '../../items/artefacts/nineMountainHammer';
import { innerFuryPillPlusMap } from '../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../items/pills/combatPills/ironskinPill';
import { advancingFist } from '../../techniques/fist/1/advancingFist';
import { backstep } from '../../techniques/fist/2/backstep';
import { dragonInfusion } from '../../techniques/fist/3/dragonInfusion';

import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { exsanguinate } from '../../techniques/blood/2/exsanguinate';
import { arterialEjection } from '../../techniques/blood/1/arterialEjection';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { focusBlast } from '../../techniques/fist/2/focusBlast';
import { visualiseVictory } from '../../techniques/fist/2/visualiseVictory';
import { meteorKick } from '../../techniques/fist/1/meteorKick';
import { surgingCorruption } from '../../techniques/blood/3/surgingCorruption';

export const heitenThug1: EnemyEntity = {
  ...genericThug,
  name: 'Thug',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'hard',
  battleLength: 'long',
  isCharacter: true,
  stances: [
    {
      name: 'punch',
      techniques: [advancingFist, advancingFist, craneStance, craneStance, visualiseVictory],
    },
    {
      name: 'blast',
      techniques: [dragonInfusion, flashingFootwork, backstep, focusBlast, meteorKick],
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

export const heitenThug2: EnemyEntity = {
  ...genericThug,
  name: 'Thug',

  imageScale: 1,

  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'hard',
  battleLength: 'long',
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        surgingCorruption,
        exsanguinate,
        arterialEjection,
        exsanguinate,
        consumeCorruption,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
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

export const heitenThugs = [heitenThug1, heitenThug2];
