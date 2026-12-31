import { freeCultivatorRogueFemale2 } from '../../characters/generic/freeCultivatorRogueFemale2';
import { EnemyEntity } from '../../../types';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { windCutter } from '../../techniques/cloud/1/windCutter';
import { windWall } from '../../techniques/cloud/1/windWall';
import { flashStorm } from '../../techniques/cloud/3/flashStorm';
import { risingGale } from '../../techniques/cloud/3/risingGale';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { howlingWall } from '../../techniques/cloud/4/howlingWall';
import { fulguration } from '../../techniques/cloud/5/fulguration';
import { staticCharge } from '../../techniques/cloud/5/staticCharge';
import { stormSurgeGenerator } from '../../techniques/cloud/5/stormSurgeGenerator';

export const greedyFreeCultivatorRogueFemale: EnemyEntity = {
  ...freeCultivatorRogueFemale2,
  name: 'Gambling Den Guard',

  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
  battleLength: 'long',
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        flashStorm,
        staticCharge,
        fulguration,
        windCutter,
        gatherClouds,
        risingGale,
        howlingWall,
      ],
    },
    {
      name: 'setup',
      techniques: [
        bottledStorm,
        fulguration,
        stormSurgeGenerator,
        staticCharge,
        gatherClouds,
        windWall,
        howlingWall,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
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

};
