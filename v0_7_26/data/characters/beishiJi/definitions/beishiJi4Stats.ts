import { EnemyEntity } from '../../../../types';
import { applyCoreFormationMastery } from '../../../../util/techniqueFromKnown';
import { artefactEnhancedBarrierEnchantmentMap } from '../../../enchantment/artefact/enhancedBarrier';
import { talismanFlowEnchantmentMap } from '../../../enchantment/talisman/flowEnchant';
import { dualitySphereS } from '../../../items/artefacts/dualitySphere';
import { fragrantBlossomTalismanIV } from '../../../items/talisman/fragrantBlossomTalisman';
import { sustainedPlantation } from '../../../techniques/blossom/3/sustainedPlantation';
import { toxicRose } from '../../../techniques/blossom/3/toxicRose';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { dayspring } from '../../../techniques/celestial/3/dayspring';
import { infestedStrike } from '../../../techniques/dual/4/blossomRuin/infestedStrike';
import { craneStance } from '../../../techniques/fist/1/craneStance';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { visualiseVictory } from '../../../techniques/fist/2/visualiseVictory';

export const beishiJi4Stats: {
  condition: string;
  stats: Omit<EnemyEntity, 'name' | 'image' | 'imageScale' | 'realm' | 'realmProgress'>;
} = {
  condition: '1',
  stats: {
    difficulty: 'hard+',
    battleLength: 'verylong',
    stances: [
      {
        name: 'setup',
        techniques: [
          sustainedPlantation,
          visualiseSuccess,
          visualiseSuccess,
          visualiseVictory,
          sunrise,
          applyCoreFormationMastery(infestedStrike, 'flowCost', 'incandescent'),
        ],
      },
      {
        name: 'first',
        techniques: [
          dayspring,
          toxicRose,
          toxicRose,
          craneStance,
          rippleFist,
          applyCoreFormationMastery(infestedStrike, 'flowCost', 'incandescent'),
        ],
      },
      {
        name: 'second',
        techniques: [
          dayspring,
          toxicRose,
          sustainedPlantation,
          craneStance,
          rippleFist,
          applyCoreFormationMastery(infestedStrike, 'flowCost', 'incandescent'),
        ],
      },
    ],
    stanceRotation: [
      {
        kind: 'single',
        stance: 'first',
      },
      {
        kind: 'single',
        stance: 'first',
      },
      {
        kind: 'single',
        stance: 'second',
      },
    ],
    rotationOverrides: [
      {
        kind: 'single',
        stance: 'setup',
      },
    ],
    talismans: [
      {
        name: fragrantBlossomTalismanIV.name,
        enchantment: talismanFlowEnchantmentMap.coreFormation.incandescent,
      },
    ],
    artefacts: [
      {
        name: dualitySphereS.name,
        enchantment: artefactEnhancedBarrierEnchantmentMap.coreFormation.incandescent,
      },
    ],
    affinities: {
      fist: 110,
      celestial: 110,
      blossom: 110,
    },
    drops: [],
  },
};
