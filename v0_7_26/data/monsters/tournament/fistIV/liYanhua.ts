import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { rendingClaw } from '../../../techniques/fist/3/rendingClaw';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { spinningKick } from '../../../techniques/fist/3/spinningKick';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { craneStance } from '../../../techniques/fist/1/craneStance';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'stack',
      techniques: [
        sealMeridian,
        aggressiveAdvance,
        aggressiveAdvance,
        aggressiveAdvance,
        craneStance,
        flashingFootwork,
      ],
    },
    {
      name: 'blast',
      techniques: [
        dragonInfusion,
        rippleFist,
        spinningKick,
        spinningKick,
        spinningKick,
        rendingClaw,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'stack',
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
      pill: regenPillPlusMap.coreFormation,
    },
  ],
};
