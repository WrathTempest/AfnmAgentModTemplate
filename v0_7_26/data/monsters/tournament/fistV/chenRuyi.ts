import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { spinningKick } from '../../../techniques/fist/3/spinningKick';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';
import { targetPressurepoint } from '../../../techniques/fist/5/targetPressurepoint';
import { craneStance } from '../../../techniques/fist/1/craneStance';
import { exposeMeridian } from '../../../techniques/fist/5/exposeMeridian';
import { sacrificialThrow } from '../../../techniques/fist/3/sacrificialThrow';
import { rendingClaw } from '../../../techniques/fist/3/rendingClaw';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

  imageScale: 1,
  realm: 'pillarCreation',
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
        exposeMeridian,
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
        sealMeridian,
        aggressiveAdvance,
        craneStance,
        flashingFootwork,
        targetPressurepoint,
        rendingClaw,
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
  artefacts: [shatterstrikePlus],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.pillarCreation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.pillarCreation,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.pillarCreation,
    },
  ],
};
