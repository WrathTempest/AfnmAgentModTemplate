import { Technique } from '../../../../../types/technique';
import { createPlant, razorBlossom } from '../../blossom';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blossom/thornspitter.png';
import growingImage from '../../../../../assets/techniques/blossom/growingThornspitter.png';

const plantName = 'Thornspitter';

export const thornspitterPlant = createPlant(
  {
    name: plantName,
    icon,
    tooltip: `After each technique deal {afterTechnique.damage.amount} damage.
      <br/><br/>At the end of each round lose a stack and gain {round.buffSelf.amount} of <name>Rot</name>.`,
    afterTechniqueEffects: [
      {
        kind: 'damage',
        amount: { value: 1, stat: 'power' },
      },
    ],
  },
  [{ blossom: razorBlossom, amount: 6 }],
  growingImage,
);

export const plantThornspitter: Technique = {
  name: 'Plant Thornspitter',
  icon,
  type: 'blossom',
  realm: 'bodyForging',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: thornspitterPlant.growing,
      amount: { value: 1, stat: undefined },
    },
  ],
  upgradeMasteries: {
    lifespan: createStacksUpgradeMap('lifespan', 'empowered', plantName, 2),
  },
};
