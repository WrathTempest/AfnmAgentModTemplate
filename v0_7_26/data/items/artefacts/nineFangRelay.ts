import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/artefact/nineFangRelay.png';
import barrierIcon from '../../../assets/item/artefact/techniques/icon3.png';
import healingIcon from '../../../assets/item/artefact/techniques/icon4.png';
import { qiVial } from '../../techniques/none/immortalFang/qiVial';

const makeVialTechnique = (vials: number): ArtefactTechnique => ({
  icon: qiVial.icon,
  effects: [
    {
      kind: 'buffSelf',
      buff: qiVial,
      amount: {
        value: vials,
        stat: undefined,
      },
    },
  ],
});

const makeBarrierTechnique = (barrier: number, upgradeKey?: string): ArtefactTechnique => ({
  icon: barrierIcon,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: barrier,
        stat: 'artefactpower',
        upgradeKey,
      },
    },
  ],
});

const makeHealingTechnique = (healing: number, upgradeKey?: string): ArtefactTechnique => ({
  icon: healingIcon,
  effects: [
    {
      kind: 'heal',
      amount: {
        value: healing,
        stat: 'artefactpower',
        upgradeKey,
      },
    },
  ],
});

const description =
  'Nine jointed silver fangs surround a cyan reservoir inside a flat black-metal frame. Empty glass ampoules lock into clips along its lower edge, connected to the reservoir by hair-thin channels. Once the ampoules fill, the fangs close in sequence, sending cool blue barrier qi and warm green restorative qi through alternating sets of glyphs.';

const makeRelay = (
  name: string,
  rarity: ArtefactItem['rarity'],
  vials: number,
  barrier: number,
  healing: number,
  barrierUpgradeKey?: string,
  healingUpgradeKey?: string,
): ArtefactItem => {
  const vialTechnique = makeVialTechnique(vials);
  const barrierTechnique = makeBarrierTechnique(barrier, barrierUpgradeKey);
  const healingTechnique = makeHealingTechnique(healing, healingUpgradeKey);

  return {
    kind: 'artefact',
    techniques: [
      vialTechnique,
      barrierTechnique,
      healingTechnique,
      barrierTechnique,
      healingTechnique,
      barrierTechnique,
      healingTechnique,
      barrierTechnique,
    ],
    name,
    description,
    icon,
    stacks: 1,
    rarity,
    realm: 'lifeFlourishing',
  };
};

export const nineFangRelay = makeRelay('Nine-Fang Relay', 'empowered', 1, 0.5, 0.3);

export const nineFangRelayPlus = makeRelay('Nine-Fang Relay+', 'resplendent', 2, 0.6, 0.4);

export const nineFangRelayS: ArtefactItem = {
  ...makeRelay('Nine-Fang Relay S', 'incandescent', 3, 0.7, 0.5, 'barrier', 'healing'),
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('barrier', 'Artefact Technique Barrier'),
    alchemical: harmonyStatUpgrade('healing', 'Artefact Technique Healing'),
  },
};

export const nineFangRelays = [nineFangRelay, nineFangRelayPlus, nineFangRelayS];
