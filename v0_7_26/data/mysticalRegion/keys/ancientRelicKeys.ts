import { MysticalKeyItem } from '../../../types';
import { ancientBlessing } from '../blessings/ancient';
import { artefactPoolMap } from './rewardPools/artefactPool';
import { cauldronPoolMap } from './rewardPools/cauldronPool';
import { clothingPoolMap } from './rewardPools/clothingPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { corruptKeyPoolIV, corruptKeyPoolV } from './rewardPools/corruptKeyPool';
import { mountPoolMap } from './rewardPools/mountPool';
import { talismanPoolMap } from './rewardPools/talismanPool';
import mountIcon from '../../../assets/item/mysticalKey/mountRelicKey.png';
import artefactIcon from '../../../assets/item/mysticalKey/artefactRelicKey.png';
import cauldronIcon from '../../../assets/item/mysticalKey/cauldronRelicKey.png';
import clothingIcon from '../../../assets/item/mysticalKey/clothingRelicKey.png';
import condensationIcon from '../../../assets/item/mysticalKey/condensationRelicKey.png';
import talismanIcon from '../../../assets/item/mysticalKey/talismanRelicKey.png';
import { corruptKeyPoolVIName } from './rewardPools/corruptKeyPoolName';

export const mountRelicKeyIV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    mountPoolMap.coreFormation.name,
    mountPoolMap.coreFormation.name,
    corruptKeyPoolIV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (IV) - Mount',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: mountIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};

export const mountRelicKeyV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    mountPoolMap.pillarCreation.name,
    mountPoolMap.pillarCreation.name,
    corruptKeyPoolV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (V) - Mount',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: mountIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const mountRelicKeyVI: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    mountPoolMap.lifeFlourishing.name,
    mountPoolMap.lifeFlourishing.name,
    corruptKeyPoolVIName,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (VI) - Mount',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: mountIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

export const artefactRelicKeyIV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    artefactPoolMap.coreFormation.name,
    artefactPoolMap.coreFormation.name,
    corruptKeyPoolIV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (IV) - Artefact',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: artefactIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};

export const artefactRelicKeyV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    artefactPoolMap.pillarCreation.name,
    artefactPoolMap.pillarCreation.name,
    corruptKeyPoolV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (V) - Artefact',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: artefactIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const artefactRelicKeyVI: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    artefactPoolMap.lifeFlourishing.name,
    artefactPoolMap.lifeFlourishing.name,
    corruptKeyPoolVIName,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (VI) - Artefact',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: artefactIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

export const cauldronRelicKeyIV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    cauldronPoolMap.coreFormation.name,
    cauldronPoolMap.coreFormation.name,
    corruptKeyPoolIV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (IV) - Cauldron',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: cauldronIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};

export const cauldronRelicKeyV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    cauldronPoolMap.pillarCreation.name,
    cauldronPoolMap.pillarCreation.name,
    corruptKeyPoolV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (V) - Cauldron',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: cauldronIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const cauldronRelicKeyVI: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    cauldronPoolMap.lifeFlourishing.name,
    cauldronPoolMap.lifeFlourishing.name,
    corruptKeyPoolVIName,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (VI) - Cauldron',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: cauldronIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

export const clothingRelicKeyIV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    clothingPoolMap.coreFormation.name,
    clothingPoolMap.coreFormation.name,
    corruptKeyPoolIV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (IV) - Clothing',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: clothingIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};

export const clothingRelicKeyV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    clothingPoolMap.pillarCreation.name,
    clothingPoolMap.pillarCreation.name,
    corruptKeyPoolV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (V) - Clothing',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: clothingIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const clothingRelicKeyVI: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    clothingPoolMap.lifeFlourishing.name,
    clothingPoolMap.lifeFlourishing.name,
    corruptKeyPoolVIName,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (VI) - Clothing',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: clothingIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

export const condensationRelicKeyIV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    condensationArtPoolMap.coreFormation.name,
    corruptKeyPoolIV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (IV) - Condensation Art',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: condensationIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};

export const condensationRelicKeyV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.pillarCreation.name,
    condensationArtPoolMap.pillarCreation.name,
    corruptKeyPoolV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (V) - Condensation Art',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: condensationIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const condensationRelicKeyVI: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.lifeFlourishing.name,
    condensationArtPoolMap.lifeFlourishing.name,
    corruptKeyPoolVIName,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (VI) - Condensation Art',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: condensationIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

export const talismanRelicKeyIV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    talismanPoolMap.coreFormation.name,
    talismanPoolMap.coreFormation.name,
    corruptKeyPoolIV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (IV) - Talisman',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: talismanIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};

export const talismanRelicKeyV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    talismanPoolMap.pillarCreation.name,
    talismanPoolMap.pillarCreation.name,
    corruptKeyPoolV.name,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (V) - Talisman',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: talismanIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const talismanRelicKeyVI: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'ancientRelic',
  rewardRarities: ['incandescent', 'transcendent'],
  factionCurses: [ancientBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    talismanPoolMap.lifeFlourishing.name,
    talismanPoolMap.lifeFlourishing.name,
    corruptKeyPoolVIName,
  ],
  hasCorePedestal: false,
  name: 'Ancient Relic Key (VI) - Talisman',
  description:
    'A key owned exclusively by the Lin noble house, these regions were once very popular before they were stripped of most of their contents. Now, their latent energy continues to grow with no visitors exploring as they once were.',
  icon: talismanIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};

export const ancientRelicKeysIV = [
  mountRelicKeyIV,
  artefactRelicKeyIV,
  cauldronRelicKeyIV,
  clothingRelicKeyIV,
  condensationRelicKeyIV,
  talismanRelicKeyIV,
];

export const ancientRelicKeysV = [
  mountRelicKeyV,
  artefactRelicKeyV,
  cauldronRelicKeyV,
  clothingRelicKeyV,
  condensationRelicKeyV,
  talismanRelicKeyV,
];

export const ancientRelicKeysVI = [
  mountRelicKeyVI,
  artefactRelicKeyVI,
  cauldronRelicKeyVI,
  clothingRelicKeyVI,
  condensationRelicKeyVI,
  talismanRelicKeyVI,
];

export const ancientRelicKeys = [
  ...ancientRelicKeysIV,
  ...ancientRelicKeysV,
  ...ancientRelicKeysVI,
];
