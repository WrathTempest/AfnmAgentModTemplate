import { Technique } from '../../../../types';
import { bloodEcho } from '../bloodEcho';
import iconAsset from '../../../../assets/techniques/blood/EchoingTorrent.png';

export const echoingTorrent: Technique = {
  vfxPriority: 'featured',
  name: 'Echoing Torrent',
  icon: iconAsset,
  type: 'blood',
  realm: 'pillarCreation',
  maxInstances: 1,
  tooltip:
    'Lose <num>30%</num> health as <name>True Damage</name>. Then, increase your {buffSelf.buff} by <num>30%</num>.',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.3,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: bloodEcho,
      amount: {
        value: 0.3,
        stat: undefined,
        scaling: bloodEcho.name,
      },
    },
  ],
};
