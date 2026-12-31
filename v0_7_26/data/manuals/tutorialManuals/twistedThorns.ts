import icon from '../../../assets/manual/blossomManual.png';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { razorRose } from '../../techniques/blossom/1/razorRose';
import { ManualItem } from '../../../types';

export const twistedThornsManual: ManualItem = {
  name: 'Twisted Thorns',
  icon: icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: razorRose.name,
  style: {
    name: 'Twisted Thorns',
    stances: [
      {
        name: 'Entangling Rose',
        stance: [razorRose.name, ironRose.name, ironRose.name],
      },
    ],
  },
  description:
    'In the early years of the Nine Mountain Sect, disciples who had learnt to summon a rose were given a second variety to cultivate alongside it. The pairing preserved in this manual was among the simplest. The iron rose bears the weight of an incoming blow, whilst the exposed petals of the razor rose cut whatever presses against them. A disciple could learn both halves of the guard without leaving the Body Forging realm.',
  stacks: 1,
  rarity: 'qitouched',
};
