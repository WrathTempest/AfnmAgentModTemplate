import type { Technique, TechniqueEffect } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';
import { flow } from '../../../fist/flow';
import { clouds } from '../../../cloud/cloud';
import { metalShard } from '../../../weapon/weapon';
import transmutationIcon from '../../../../../assets/techniques/tri/trifoldTransmutation.png';

const resources = [flow, clouds, metalShard];
const consumeResources: TechniqueEffect[] = resources.map((buff) => ({
  kind: 'consumeSelf',
  buff,
  amount: { value: 1, stat: undefined, eqn: `original_${flag(buff.name)}` },
  instant: true,
}));

export const trifoldTransmutation: Technique = {
  name: 'Trifold Transmutation',
  icon: transmutationIcon,
  type: ['fist', 'cloud', 'weapon'],
  realm: 'pillarCreation',
  maxInstances: 1,
  disableCrystalDrop: true,
  tooltip:
    'Convert all your <name>Flow</name> into <name>Clouds</name>, all your <name>Clouds</name> into <name>Metal Shards</name>, and all your <name>Metal Shards</name> into <name>Flow</name>. This conversion cannot be intercepted or modified.',
  effects: [
    ...consumeResources,
    ...resources.map<TechniqueEffect>((source, index) => ({
      kind: 'buffSelf',
      buff: resources[(index + 1) % resources.length],
      amount: {
        value: 1,
        stat: undefined,
        eqn: `original_${flag(source.name)}`,
      },
      instant: true,
    })),
  ],
};
