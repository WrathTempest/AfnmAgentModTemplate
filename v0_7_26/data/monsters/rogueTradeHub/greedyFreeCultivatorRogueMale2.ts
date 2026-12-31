import { freeCultivatorRogueMale2 } from '../../characters/generic/freeCultivatorRogueMale2';
import { EnemyEntity } from '../../../types';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { soothingMist } from '../../techniques/cloud/1/soothingMist';
import { controlledTempest } from '../../techniques/cloud/2/controlledTempest';
import { cracklingShield } from '../../techniques/cloud/2/cracklingShield';
import { chokingFog } from '../../techniques/cloud/3/chokingFog';
import { megavolt } from '../../techniques/cloud/3/megavolt';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { headwind } from '../../techniques/cloud/4/headwind';
import { abundantDew } from '../../techniques/cloud/5/abundantDew';
import { fulguration } from '../../techniques/cloud/5/fulguration';
import { stormSurgeGenerator } from '../../techniques/cloud/5/stormSurgeGenerator';

export const greedyFreeCultivatorRogueMale2: EnemyEntity = {
  ...freeCultivatorRogueMale2,
  name: 'Gambling Debt Collector',

  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        headwind,
        fulguration,
        stormSurgeGenerator,
        cracklingShield,
        soothingMist,
        lightningStrike,
        megavolt,
      ],
    },
    {
      name: 'heal',
      techniques: [
        bottledStorm,
        chokingFog,
        gatherClouds,
        controlledTempest,
        abundantDew,
        gatherClouds,
        controlledTempest,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'heal',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],

};
