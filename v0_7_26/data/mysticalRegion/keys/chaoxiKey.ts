import { MysticalKeyItem } from '../../../types/item';
import { chaoxiBlessing } from '../blessings/chaoxi';
import { berryPoolIV } from './rewardPools/berryPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { corruptKeyPoolIV } from './rewardPools/corruptKeyPool';
import { mountPoolMap } from './rewardPools/mountPool';
import { pillPoolIV } from './rewardPools/pillPool';
import { talismanPoolMap } from './rewardPools/talismanPool';

import icon from '../../../assets/item/mysticalKey/chaoxiKey.png';

export const chaoxiKeyIV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['qitouched', 'empowered'],
  factionCurses: [chaoxiBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    mountPoolMap.coreFormation.name,
    talismanPoolMap.coreFormation.name,
    pillPoolIV.name,
    berryPoolIV.name,
  ],
  hasCorePedestal: false,
  name: 'Chaoxi Key (IV)',
  description:
    "A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. The enchantments extracted from within one of these regions are strange indeed. Small crystalline qi-formations, they discharge their energy in an instant when touched to a relevant object. A few other researchers and natural locations have managed to replicate this effect, but Lu Bu Lin's tomb remains their foremost source.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const chaoxiKeyIVPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['empowered', 'resplendent'],
  factionCurses: [chaoxiBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    mountPoolMap.coreFormation.name,
    talismanPoolMap.coreFormation.name,
    pillPoolIV.name,
    berryPoolIV.name,
    corruptKeyPoolIV.name,
  ],
  hasCorePedestal: true,
  name: 'Chaoxi Key+ (IV)',
  description:
    "A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. The enchantments extracted from within one of these regions are strange indeed. Small crystalline qi-formations, they discharge their energy in an instant when touched to a relevant object. A few other researchers and natural locations have managed to replicate this effect, but Lu Bu Lin's tomb remains their foremost source.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const chaoxiKeys = [chaoxiKeyIV, chaoxiKeyIVPlus];
