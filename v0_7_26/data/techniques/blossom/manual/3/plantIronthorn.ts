import { Technique } from '../../../../../types/technique';
import {
  createPlant,
  ironBlossom,
  ironthornMultiplier,
  ironthornName,
  razorBlossom,
} from '../../blossom';
import icon from '../../../../../assets/techniques/blossom/ironthorn.png';
import growingImage from '../../../../../assets/techniques/blossom/growingIronthorn.png';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

const ingredientAmount = 6;

export const ironthornPlant = createPlant(
  {
    name: ironthornName,
    icon,
    tooltip: `Increase <name>Razor Blossom</name> damage and <name>Iron Blossom</name> barrier by <num>${(ironthornMultiplier - 1) * 100}%</num>.
      <br/><br/>At the end of each round lose a stack and gain {round.buffSelf.amount} of <name>Rot</name>.`,
  },
  [
    { blossom: razorBlossom, amount: ingredientAmount },
    { blossom: ironBlossom, amount: ingredientAmount },
  ],
  growingImage,
);

export const plantIronthorn: Technique = {
  name: 'Plant Ironthorn',
  icon,
  type: 'blossom',
  realm: 'qiCondensation',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: ironthornPlant.growing,
      amount: { value: 1, stat: undefined },
    },
  ],
  upgradeMasteries: {
    lifespan: createStacksUpgradeMap('lifespan', 'empowered', ironthornName, 2),
  },
};
