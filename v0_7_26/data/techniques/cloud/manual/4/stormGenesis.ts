import icon from '../../../../../assets/techniques/cloud/stormGenesis.png';
import { Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { aspectType, clouds } from '../../cloud';

export const stormGenesis: Technique = {
  name: 'Storm Genesis',
  icon,
  type: 'cloud',
  realm: 'coreFormation',
  disableCrystalDrop: true,
  tooltip: `Consume all your <name>Clouds</name>. For every <num>9</num> stacks consumed, add <num>1</num> stack to each of your <name>Storm Aspects</name> (maximum gain of {modifyBuffGroup.max} each).`,
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: aspectType,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(clouds.name)} / 9)`,
        max: { value: 100, stat: undefined },
      },
    },
    {
      kind: 'consumeSelf',
      buff: clouds,
      amount: {
        value: 1,
        stat: undefined,
        scaling: clouds.name,
      },
    },
  ],
};
