import { TokenItem } from '../../../types';

import icon from '../../../assets/item/tokens/shenTianAccessToken.png';

export const shenTianAccessToken: TokenItem = {
  kind: 'token',
  name: 'Shen Tian Access Token',
  description:
    'A token that allows access to the Heavenly Court. Simply displaying this can bring great prestige to any cultivator, as it signifies the ability to enter the premier ruling court in the realm.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
  valueTier: 0,
};
