import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import image from '../../../assets/item/artefact/azuritePuppet.png';

import shardIcon from '../../../assets/item/artefact/techniques/icon13.png';
import { metalFragment } from '../../techniques/weapon/weapon';

const shard: ArtefactTechnique = {
  icon: shardIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalFragment,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const shardPlus: ArtefactTechnique = {
  icon: shardIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalFragment,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const azuritePuppet: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [shard, shard, shard, shard, shard],
  name: 'Azurite Puppet',
  description:
    'An artefact-puppet fashioned in the likeness of an ancient Azurite Automaton. Interfacing perfectly with the weapon techniques of its original creator, it can produce shards to be used by a cultivator in vast numbers.',
  icon: image,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const azuritePuppetPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [shardPlus, shardPlus, shardPlus, shardPlus, shardPlus],
  name: 'Azurite Puppet+',
  description:
    'An artefact-puppet fashioned in the likeness of an ancient Azurite Automaton. Interfacing perfectly with the weapon techniques of its original creator, it can produce shards to be used by a cultivator in vast numbers.',
  icon: image,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
};

export const azuritePuppets = [azuritePuppet, azuritePuppetPlus];
