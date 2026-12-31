import { puppetHammer } from '../creations/puppetHammer';
import type { BattleCreation } from '../../../types/battle';
import idle from '../../../assets/monster/azuritePuppet.png';
import hit from '../../../assets/monster/azuritePuppet-hit.png';
import offensive from '../../../assets/monster/azuritePuppet-offensive.png';
import defensive from '../../../assets/monster/azuritePuppet-defensive.png';

export const boundPuppet: BattleCreation = {
  name: 'Frontline Puppet',
  school: 'weapon',
  image: { idle, hit, offensive, defensive },
  arts: { martial: puppetHammer },
  behaviour: 'pursue',
  family: 'supportPuppets',
  familyLimit: 1,
  scale: 1.25,
  stats: {
    maxhp: { value: 3.5, stat: 'power' },
    power: { value: 0.08, stat: 'power' },
    maxbarrier: { value: 1, stat: 'power' },
    speed: { value: 2, stat: undefined },
  },
};
