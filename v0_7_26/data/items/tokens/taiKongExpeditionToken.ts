import { TokenItem } from '../../../types';
import icon from '../../../assets/item/tokens/taiKongExpeditionToken.png';

export const taiKongExpeditionToken: TokenItem = {
  kind: 'token',
  name: 'Tai Kong Expedition Token',
  description:
    'A bronze token issued by the Heavenly Sword Sect for joining a Tai Kong expedition team. The stamped flame records your place on the team roster.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
};
