import { EnemyEntity } from '../../../../types';
import { applyCoreFormationMastery } from '../../../../util/techniqueFromKnown';
import { artefactEnhancedBarrierEnchantmentMap } from '../../../enchantment/artefact/enhancedBarrier';
import { talismanFlowEnchantmentMap } from '../../../enchantment/talisman/flowEnchant';
import { dualitySphereUV } from '../../../items/artefacts/dualitySphere';
import { fragrantBlossomTalismanV } from '../../../items/talisman/fragrantBlossomTalisman';
import { ironRose } from '../../../techniques/blossom/1/ironRose';
import { radiantRose } from '../../../techniques/blossom/2/radiantRose';
import { sustainedPlantation } from '../../../techniques/blossom/3/sustainedPlantation';
import { seedToxicRose } from '../../../techniques/blossom/5/seedToxicRose';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { dayspring } from '../../../techniques/celestial/3/dayspring';
import { infestedStrike } from '../../../techniques/dual/4/blossomRuin/infestedStrike';
import { craneStance } from '../../../techniques/fist/1/craneStance';
import { rippleFist } from '../../../techniques/fist/1/rippleFist';
import { visualiseSuccess } from '../../../techniques/fist/1/visualiseSuccess';
import { visualiseVictory } from '../../../techniques/fist/2/visualiseVictory';

export const beishiJi5Stats: {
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
          seedToxicRose,
          applyCoreFormationMastery(infestedStrike, 'flowCost', 'incandescent'),
        ],
      },
      {
        name: 'first',
        techniques: [
          dayspring,
          ironRose,
          radiantRose,
          craneStance,
          rippleFist,
          seedToxicRose,
          applyCoreFormationMastery(infestedStrike, 'flowCost', 'incandescent'),
        ],
      },
      {
        name: 'second',
        techniques: [
          dayspring,
          sustainedPlantation,
          ironRose,
          craneStance,
          rippleFist,
          seedToxicRose,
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
        name: fragrantBlossomTalismanV.name,
        enchantment: talismanFlowEnchantmentMap.pillarCreation.incandescent,
      },
    ],
    artefacts: [
      {
        name: dualitySphereUV.name,
        enchantment: artefactEnhancedBarrierEnchantmentMap.pillarCreation.incandescent,
      },
    ],
    affinities: {
      fist: 550,
      celestial: 550,
      blossom: 550,
    },
    drops: [],
  },
};
