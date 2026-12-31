import { genericMan6 } from '../../../characters/generic/genericMan6';
import { EnemyEntity } from '../../../../types/entity';

import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { ballLightning } from '../../../techniques/cloud/2/ballLightning';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { controlledTempest } from '../../../techniques/cloud/2/controlledTempest';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';

export const wangFeiyun: EnemyEntity = {
  ...genericMan6,
  name: 'Wang Gian',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [gatherClouds, emboldeningShroud, soothingMist, soothingMist],
    },
    {
      name: 'attack2',
      techniques: [controlledTempest, thunderClap, ballLightning, lightningStrike],
    },
    {
      name: 'setup',
      techniques: [gatherClouds, soothingMist, gatherClouds, controlledTempest],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'setup',
      condition: '1',
    },
  ],
  drops: [],
  artefacts: [celestialTalon],
  pills: [
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.meridianOpening,
    },
  ],
};
