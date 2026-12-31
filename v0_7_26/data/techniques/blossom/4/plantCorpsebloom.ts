import { Technique } from '../../../../types/technique';
import { corpsebloomBonus, corpsebloomName, createPlant, toxicBlossom } from '../blossom';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import icon from '../../../../assets/techniques/blossom/corpsebloom.png';
import growingImage from '../../../../assets/techniques/blossom/growingCorpsebloom.png';

export const corpsebloomPlant = createPlant(
  {
    name: corpsebloomName,
    icon,
    tooltip: `Increase <name>Festering Toxicity</name> inflicted by <name>Toxic Blossom</name> by <num>${corpsebloomBonus * 100}%</num>.
      <br/><br/>At the end of each round lose a stack and gain {round.buffSelf.amount} of <name>Rot</name>.`,
  },
  [{ blossom: toxicBlossom, amount: 13 }],
  growingImage,
);

export const plantCorpsebloom: Technique = {
  name: 'Plant Corpsebloom',
  icon,
  type: 'blossom',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: corpsebloomPlant.growing,
      amount: { value: 1, stat: undefined },
    },
  ],
  upgradeMasteries: {
    lifespan: createStacksUpgradeMap('lifespan', 'empowered', corpsebloomName, 2),
  },
};
