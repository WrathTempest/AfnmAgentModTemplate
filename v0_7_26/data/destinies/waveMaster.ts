import { Destiny } from '../../types/destiny';
import { shenHendaCityName } from '../locations/locationNames';

export const waveMaster: Destiny = {
  name: 'Wave Master',
  description:
    'You challenged and emerged victorious from the hardest difficulty of the Mausoleum Gate beast wave, and have earned the eternal adulation of the city as a result.',
  locationDiscount: {
    [shenHendaCityName]: 0.05,
  },
};
