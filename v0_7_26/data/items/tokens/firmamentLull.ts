import { TokenItem } from '../../../types';

import icon from '../../../assets/item/treasure/milkNephrite.png';

/**
 * Consumed from the Life tab World view to suppress the firmament for nine
 * months: while the timer is active, the incursion-chance counter
 * accumulates at half speed. Using a second token before the first expires
 * refreshes the timer rather than stacking it.
 */

export const firmamentLull: TokenItem = {
  kind: 'token',
  name: 'Firmament Lull',
  description:
    'A fragment of the firmament, recovered from the remains of a star. On touch, it echoes with the memory of a shattered world, a vision said to drive some who gaze upon it to madness. When absorbed it can alter the shape of a cultivators inner soul, temporarily shielding it from the focus of the firmament.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
