import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { meteorKick } from '../../../techniques/fist/1/meteorKick';
import { palmBlast } from '../../../techniques/fist/1/palmBlast';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { crashingMountain } from '../../../techniques/fist/2/crashingMountain';
import { nineMountainHammer } from '../../../items/artefacts/nineMountainHammer';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { rendingClaw } from '../../../techniques/fist/3/rendingClaw';
import { visualiseVictory } from '../../../techniques/fist/2/visualiseVictory';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

  imageScale: 1,
  realm: 'qiCondensation',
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
        flashingFootwork,
      ],
    },
    {
      name: 'blast',
      techniques: [palmBlast, meteorKick, visualiseVictory, crashingMountain, rendingClaw],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'stack',
    },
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
  artefacts: [nineMountainHammer],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.qiCondensation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.qiCondensation,
    },
  ],
};
