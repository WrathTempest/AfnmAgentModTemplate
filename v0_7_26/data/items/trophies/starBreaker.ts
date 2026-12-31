import { TrophyItem } from '../../../types/item';

import icon from '../../../assets/item/trophy/starbreaker.png';

export const starbreaker: TrophyItem = {
  kind: 'trophy',
  hint: 'Win a fallen star raid in the VI tier solo.',
  name: 'Starbreaker',
  description:
    'A shard of something that fell from the firmament above. It shimmers with an energy not of this world, and staring into its depths reveals glimpses of some place else.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  achievementID: 'ACH_STARBREAKER',
};
