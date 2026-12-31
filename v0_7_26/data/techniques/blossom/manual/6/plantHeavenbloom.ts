import { Technique } from '../../../../../types';
import {
  createPlant,
  plantEffectMultiplier,
  radiantBlossom,
  razorBlossom,
  sovereignBlossom,
  witheringBlossom,
} from '../../blossom';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blossom/heavenbloom.png';
import growingImage from '../../../../../assets/techniques/blossom/growingHeavenbloom.png';

const plantName = 'Heavenbloom';
const damageBonus = 0.3;

export const heavenbloomPlant = createPlant(
  {
    name: plantName,
    icon,
    tooltip: `Increase all <name>Blossom</name> damage dealt by {amplifier.percent}. After each technique deal {afterTechnique.damage.amount} damage.
      <br/><br/>At the end of each round lose a stack and gain {round.buffSelf.amount} of <name>Rot</name>.`,
    techniqueAmplifierEffects: [
      {
        techniqueElements: ['blossom'],
        includeUnscaledDamage: true,
        additiveAcrossInstances: true,
        appliesTo: ['damage'],
        amplifier: { value: 1 + damageBonus, stat: undefined },
      },
    ],
    afterTechniqueEffects: [
      {
        kind: 'damage',
        // Amplifiers skip their own buff name, including other instances.
        amount: {
          value: 1.5,
          stat: 'power',
          eqn: plantEffectMultiplier(plantName, damageBonus),
        },
      },
    ],
  },
  [
    { blossom: sovereignBlossom, amount: 6 },
    { blossom: witheringBlossom, amount: 6 },
    { blossom: radiantBlossom, amount: 6 },
    { blossom: razorBlossom, amount: 6 },
  ],
  growingImage,
  'heavenbloom',
);

export const plantHeavenbloom: Technique = {
  name: 'Plant Heavenbloom',
  icon,
  type: 'blossom',
  realm: 'lifeFlourishing',
  dropletCost: 2,
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: heavenbloomPlant.growing,
      amount: { value: 1, stat: undefined },
    },
  ],
  upgradeMasteries: {
    lifespan: createStacksUpgradeMap('lifespan', 'empowered', plantName, 2),
  },
};
