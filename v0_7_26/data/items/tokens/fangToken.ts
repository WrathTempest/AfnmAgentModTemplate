import { TokenItem } from '../../../types';

// Placeholder icon: reuses the Immortal Fang Society emblem until a dedicated
// token icon is authored. The token is thematically tied to this guild.
import icon from '../../../assets/guilds/FangToken.png';

export const fangToken: TokenItem = {
  kind: 'token',
  name: 'Fang Token',
  description:
    'A tally cast in the shape of a fang, issued by the Immortal Fang Society to outside cultivators who bring down a realmbreaker threatening the realms. The society accepts these tallies at their quartermaster stores in exchange for supplies that aid in the hunt.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
};
