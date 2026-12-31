import { genericWoman8 } from '../../../characters/generic/genericWoman8';
import { EnemyEntity } from '../../../../types/entity';

import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { aggressiveAdvance } from '../../../techniques/fist/2/aggressiveAdvance';
import { flashingFootwork } from '../../../techniques/fist/2/flashingFootwork';
import { dragonInfusion } from '../../../techniques/fist/3/dragonInfusion';
import { shatterstrikePlus } from '../../../items/artefacts/shatterstrike';
import { sacrificialThrow } from '../../../techniques/fist/3/sacrificialThrow';
import { transcendFocus } from '../../../techniques/fist/4/transcendFocus';
import { perfectDodge } from '../../../techniques/fist/5/perfectDodge';
import { goldenTigerStrike } from '../../../techniques/fist/5/goldenTigerStrike';
import { baihuStance } from '../../../techniques/fist/5/baihuStance';
import { craneStance } from '../../../techniques/fist/1/craneStance';

export const liYanhua: EnemyEntity = {
  ...genericWoman8,
  name: 'Li Yanhua',

  imageScale: 1,
  realm: 'pillarCreation',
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
        sacrificialThrow,
      ],
    },
    {
      name: 'blast',
      techniques: [
        dragonInfusion,
        craneStance,
        transcendFocus,
        perfectDodge,
        goldenTigerStrike,
        baihuStance,
        flashingFootwork,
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
  artefacts: [shatterstrikePlus],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.pillarCreation,
    },
    {
      condition: '1',
      pill: regenPillPlusMap.pillarCreation,
    },
  ],
};
