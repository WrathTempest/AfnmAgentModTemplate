import type { TrophyItem } from '../../../types/item';
import icon from '../../../assets/item/trophy/NineRingSoulstone.png';

export const nineRingSoulstone: TrophyItem = {
  kind: 'trophy',
  name: 'Nine-Ring Soulstone',
  hint: 'Win a soul shard delve combat encounter at 9x strength or higher.',
  description:
    'A soulstone taken from a delve foe empowered to at least nine times its usual strength. Nine rings show through the cut face of the stone, the innermost barely wide enough to enclose a grain of amber.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  achievementID: 'ACH_NINE_RING_SOULSTONE',
};
