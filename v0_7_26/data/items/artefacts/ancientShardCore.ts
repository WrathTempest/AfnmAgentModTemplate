import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import barrierTechniqueIcon from '../../../assets/item/artefact/techniques/icon3.png';
import healingTechniqueIcon from '../../../assets/item/artefact/techniques/icon4.png';
import iconAsset from '../../../assets/item/artefact/AncientShardCore.png';

const makeBarrierTechnique = (value: number, upgradeKey?: string): ArtefactTechnique => ({
  icon: barrierTechniqueIcon,
  effects: [
    {
      kind: 'barrier',
      amount: { value, stat: 'artefactpower', upgradeKey },
    },
  ],
});
const barrierTechnique = makeBarrierTechnique(0.5);
const barrierTechniquePlus = makeBarrierTechnique(0.6);
const barrierTechniqueS = makeBarrierTechnique(0.7, 'barrier');

const makeHealTechnique = (value: number, upgradeKey?: string): ArtefactTechnique => ({
  icon: healingTechniqueIcon,
  effects: [
    {
      kind: 'heal',
      amount: { value, stat: 'artefactpower', upgradeKey },
    },
  ],
});
const healTechnique = makeHealTechnique(0.3);
const healTechniquePlus = makeHealTechnique(0.4);
const healTechniqueS = makeHealTechnique(0.5, 'heal');

const description =
  'An artefact core fitted with sections of compressed yumao plume, wound linghuang thread, shujing crystal, and tianshan stone, all seated in a frame of pale ivory stone that is cold and smooth under the hand. The four materials press against each other where they meet, held apart only by the channels cut into the frame. When infused with qi it spins around its owner, constantly infusing them with restorative energy.';

export const ancientShardCore: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    barrierTechnique,
    healTechnique,
    barrierTechnique,
    healTechnique,
    barrierTechnique,
    healTechnique,
    barrierTechnique,
    healTechnique,
  ],
  name: 'Ancient Shard Core',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const ancientShardCorePlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    barrierTechniquePlus,
    healTechniquePlus,
    barrierTechniquePlus,
    healTechniquePlus,
    barrierTechniquePlus,
    healTechniquePlus,
    barrierTechniquePlus,
    healTechniquePlus,
  ],
  name: 'Ancient Shard Core+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const ancientShardCoreS: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    barrierTechniqueS,
    healTechniqueS,
    barrierTechniqueS,
    healTechniqueS,
    barrierTechniqueS,
    healTechniqueS,
    barrierTechniqueS,
    healTechniqueS,
  ],
  name: 'Ancient Shard Core S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('barrier', 'Artefact Technique Barrier'),
    alchemical: harmonyStatUpgrade('heal', 'Artefact Technique Healing'),
  },
};

export const ancientShardCores = [ancientShardCore, ancientShardCorePlus, ancientShardCoreS];
