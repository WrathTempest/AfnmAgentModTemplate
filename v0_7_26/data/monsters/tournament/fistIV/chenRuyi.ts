import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';
import { spinningKick } from '../../../techniques/fist/3/spinningKick';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { craneStance } from '../../../techniques/fist/1/craneStance';
import { sacrificialThrow } from '../../../techniques/fist/3/sacrificialThrow';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'punch',
      techniques: [
        dragonInfusion,
        craneStance,
        spinningKick,
        spinningKick,
        spinningKick,
        sacrificialThrow,
      ],
    },
    {
      name: 'blast',
      techniques: [
        dragonInfusion,
        craneStance,
        flashingFootwork,
        craneStance,
        palmBlast,
        crashingMountain,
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
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.coreFormation,
    },
  ],
};
