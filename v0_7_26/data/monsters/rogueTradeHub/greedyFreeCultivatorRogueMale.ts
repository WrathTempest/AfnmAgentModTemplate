import { freeCultivatorRogueMale1 } from '../../characters/generic/freeCultivatorRogueMale1';
import { EnemyEntity } from '../../../types';
import { soothingMist } from '../../techniques/cloud/1/soothingMist';
import { controlledTempest } from '../../techniques/cloud/2/controlledTempest';
import { emboldeningShroud } from '../../techniques/cloud/2/emboldeningShroud';
import { lingeringSpiritDew } from '../../techniques/cloud/2/lingeringSpiritDew';
import { chokingFog } from '../../techniques/cloud/3/chokingFog';
import { supercellCyclone } from '../../techniques/cloud/3/supercellCyclone';
import { bottledStorm } from '../../techniques/cloud/4/bottledStorm';
import { headwind } from '../../techniques/cloud/4/headwind';
import { vitalMist } from '../../techniques/cloud/4/vitalMist';

export const greedyFreeCultivatorRogueMale: EnemyEntity = {
  ...freeCultivatorRogueMale1,
  name: 'Greedy Loan Shark',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  isCharacter: true,
  stances: [
    {
      name: 'attack1',
      techniques: [
        headwind,
        chokingFog,
        chokingFog,
        emboldeningShroud,
        chokingFog,
        supercellCyclone,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        headwind,
        chokingFog,
        chokingFog,
        soothingMist,
        controlledTempest,
        supercellCyclone,
      ],
    },
    {
      name: 'setup',
      techniques: [
        bottledStorm,
        controlledTempest,
        emboldeningShroud,
        lingeringSpiritDew,
        vitalMist,
        supercellCyclone,
      ],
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

};
