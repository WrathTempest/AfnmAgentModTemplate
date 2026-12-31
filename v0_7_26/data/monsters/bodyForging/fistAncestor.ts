import image from '../../../assets/monster/fistAncestor.png';
import offensiveImage from '../../../assets/monster/fistAncestor-offensive.png';
import hitImage from '../../../assets/monster/fistAncestor-hit.png';
import { EnemyEntity } from '../../../types/entity';
import { flag } from '../../../util/flag';
import { remembranceOfFistI } from '../../items/material/remembrance';
import { crystalsIMap } from '../../items/technique/crystal';
import { acknowledgementOfFist } from '../../items/trophies/acknowledgementOfFist';
import { advancingFist } from '../../techniques/fist/1/advancingFist';
import { craneStance } from '../../techniques/fist/1/craneStance';
import { meteorKick } from '../../techniques/fist/1/meteorKick';
import { sealMeridian } from '../../techniques/fist/1/sealMeridian';
import { rippleFist } from '../../techniques/fist/1/rippleFist';

export const fistAncestor: EnemyEntity = {
  name: 'Fist Ancestor',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  battleLength: 'long',
  difficulty: 'mediumhard',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'build',
      techniques: [sealMeridian, advancingFist, rippleFist],
    },
    {
      name: 'consume',
      techniques: [rippleFist, craneStance, meteorKick],
    },
  ],
  puppetStances: {
    meridianOpening: [
      { name: 'build', techniques: [sealMeridian, advancingFist, advancingFist, rippleFist] },
      { name: 'consume', techniques: [rippleFist, craneStance, rippleFist, meteorKick] },
    ],
    qiCondensation: [
      {
        name: 'build',
        techniques: [sealMeridian, advancingFist, advancingFist, sealMeridian, rippleFist],
      },
      {
        name: 'consume',
        techniques: [rippleFist, craneStance, rippleFist, craneStance, meteorKick],
      },
    ],
    coreFormation: [
      {
        name: 'build',
        techniques: [
          sealMeridian,
          advancingFist,
          advancingFist,
          sealMeridian,
          rippleFist,
          rippleFist,
        ],
      },
      {
        name: 'consume',
        techniques: [rippleFist, craneStance, rippleFist, craneStance, rippleFist, meteorKick],
      },
    ],
    pillarCreation: [
      {
        name: 'build',
        techniques: [
          sealMeridian,
          advancingFist,
          advancingFist,
          sealMeridian,
          rippleFist,
          advancingFist,
          rippleFist,
        ],
      },
      {
        name: 'consume',
        techniques: [
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          meteorKick,
        ],
      },
    ],
    lifeFlourishing: [
      {
        name: 'build',
        techniques: [
          sealMeridian,
          advancingFist,
          advancingFist,
          sealMeridian,
          rippleFist,
          advancingFist,
          sealMeridian,
          rippleFist,
        ],
      },
      {
        name: 'consume',
        techniques: [
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          rippleFist,
          meteorKick,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'build',
        techniques: [
          sealMeridian,
          advancingFist,
          advancingFist,
          sealMeridian,
          rippleFist,
          advancingFist,
          sealMeridian,
          rippleFist,
          rippleFist,
        ],
      },
      {
        name: 'consume',
        techniques: [
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          meteorKick,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'build',
        techniques: [
          sealMeridian,
          advancingFist,
          advancingFist,
          sealMeridian,
          rippleFist,
          advancingFist,
          sealMeridian,
          rippleFist,
          advancingFist,
          rippleFist,
        ],
      },
      {
        name: 'consume',
        techniques: [
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          rippleFist,
          meteorKick,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'build',
        techniques: [
          sealMeridian,
          advancingFist,
          advancingFist,
          sealMeridian,
          rippleFist,
          advancingFist,
          sealMeridian,
          rippleFist,
          advancingFist,
          sealMeridian,
          rippleFist,
        ],
      },
      {
        name: 'consume',
        techniques: [
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          rippleFist,
          craneStance,
          meteorKick,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'build',
    },
    {
      kind: 'single',
      stance: 'consume',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: remembranceOfFistI,
      chance: 1,
      amount: 1,
    },
    {
      item: acknowledgementOfFist,
      condition: `equipped_${flag('Vow of Fist')} == 1`,
      chance: 1,
      amount: 1,
    },
    {
      item: crystalsIMap.fist,
      chance: 1,
      amount: 1,
    },
  ],
};
