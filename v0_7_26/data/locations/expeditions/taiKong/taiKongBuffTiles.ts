import { Buff } from '../../../../types';
import { BuffTile } from '../../../../types/expedition';
import {
  auspiciousComplexName,
  qiSpringName,
  untouchedOrchardName,
} from './taiKongLocations/taiKongLocationNames';

import jadewoodBuffIcon from '../../../../assets/techniques/buffs/JadewoodEssence.png';
import vitalityBuffIcon from '../../../../assets/techniques/buffs/RipplingVitality.png';
import fieryInfusionIcon from '../../../../assets/techniques/buffs/FieryInfusion.png';

import qiSpringIcon from '../../../../assets/expedition/qiSpringIcon.png';
import complexIcon from '../../../../assets/expedition/complex.png';
import orchardIcon from '../../../../assets/expedition/orchard.png';

import qiSpringBG from '../../../../assets/expedition/backgrounds/qiSpringBG.png';
import untouchedOrchardBG from '../../../../assets/expedition/backgrounds/untouchedOrchardBG.png';
import complexBG from '../../../../assets/expedition/backgrounds/complexBG.png';

export const jadewoodEssence: Buff = {
  name: 'Jadewood Essence',
  icon: jadewoodBuffIcon,
  canStack: true,
  stats: {
    maxtoxicity: {
      value: 0.15,
      stat: 'maxtoxicity',
    },
    healingBoost: {
      value: 10,
      stat: undefined,
    },
  },
  onRoundEffects: [],
  stacks: 1,
  stacksAreDays: true,
};

const ripplingVitality: Buff = {
  name: 'Rippling Vitality',
  icon: vitalityBuffIcon,
  canStack: true,
  stats: {
    maxhp: {
      value: 0.05,
      stat: 'maxhp',
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'heal',
      amount: {
        value: 0.1,
        stat: 'power',
      },
    },
  ],
  onRoundEffects: [],
  stacks: 1,
  stacksAreDays: true,
};

const fieryInfusion: Buff = {
  name: 'Fiery Infusion',
  icon: fieryInfusionIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.1,
      stat: 'power',
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Seeping Inferno',
        icon: fieryInfusionIcon,
        canStack: true,
        stats: undefined,
        onRoundEffects: [
          {
            kind: 'damageSelf',
            amount: {
              value: 0.2,
              stat: 'power',
              scaling: 'stacks',
              max: {
                value: 1.6,
                stat: 'power',
              },
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onRoundEffects: [],
  stacks: 1,
  stacksAreDays: true,
};

export const healBuffTile: BuffTile = {
  kind: 'buff',
  name: untouchedOrchardName,
  icon: orchardIcon,
  bg: untouchedOrchardBG,
  description:
    'A nearly pristine orchard. While none of the trees bear any of their produce, the thick layers of qi are imbibed with beneficial properties.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `You journey through the orchard with your guard continuously raised. While the region seems peaceful, who knows what dangers could be hidden under a peaceful facade.`,
    },
    {
      kind: 'text',
      text: `As weeks pass without any sign of danger, your nerves grow more and more strained. Fatigue sets in, and when you reach your mental limit, you finally stop to rest.`,
    },
    {
      kind: 'text',
      text: `You choose to rest within the crown of one of the largest trees and spend a few days recuperating and settling your nerves. As you awaken you assess your surroundings and your body to ensure all is in order. As you do, you notice you've taken on some of the energies of the area.`,
    },
    {
      kind: 'text',
      text: `No dangers can be felt from it, and despite your best efforts it cannot be expelled easily, so you stand while accepting your circumstances. Either way, it will dispell on it's own over time, so you choose to move on while keeping an eye on it.`,
    },
    {
      kind: 'createBuff',
      buff: jadewoodEssence,
      amount: '240',
      debuff: false,
      persistBeyondEvent: true,
    },
  ],
};

export const vitalityBuffTile: BuffTile = {
  kind: 'buff',
  name: qiSpringName,
  icon: qiSpringIcon,
  bg: qiSpringBG,
  description:
    "A hidden spring of vitality infused qi mist. Covered by a rocky outcrop, it maintains much of it's original purity.",
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `The dying sun had settled overhead when thin wisps of barely-visible qi interrupted your journey. With little else of interest catching your attention, you follow the threads to find a condensed pool of jade green mist. Miraculously, it is untouched and sheltered from the elements by a pale rocky outcrop.`,
    },
    {
      kind: 'text',
      text: `The qi soothes as it touches bare skin, leaving neither chill or heat. An unnoticed scratch on your fingers heals as you watch. Even breathing the air here leaves you feeling revitalized and more resilient.`,
    },
    {
      kind: 'text',
      text: `You linger a while, meditating within the mist and absorbing its health enhancing properties.`,
    },
    {
      kind: 'createBuff',
      buff: ripplingVitality,
      amount: '240',
      debuff: false,
      persistBeyondEvent: true,
    },
  ],
};

export const fireBuffTile: BuffTile = {
  kind: 'buff',
  name: auspiciousComplexName,
  icon: complexIcon,
  bg: complexBG,
  description:
    'A chain of stone structures that have clearly faced much erosion. Arranged almost auspiciously, they stand as the only noteable landmark in the area.',
  rarity: 'incandescent',
  intro: [
    {
      kind: 'text',
      text: `You stumble upon a series of stonework structures that have stood the test of time, if only just. Remnants of a dead township, stone worn down by the elements to a mere memory  of ancient glory. Among the ruins, you discover the fragments of an old formation.`,
    },
    {
      kind: `text`,
      text: `Your skin tingles as you reach out to touch the formation\'s outer ring. Surprisingly, it\'s still active and thrumming with a ripple of power. You step further into the formation, accepting the rippling qi into your body. The incomplete formation lights up for one final time. Strength surges through you.`,
    },
    {
      kind: 'text',
      text: `You take a moment, adjusting to the unsettled energies as they ripple through your frame. A dull thrum distracts you, a pain that slowly lessens the deeper you breathe. As the formation dulls you assess your body and find naut but minute changes. With little else to do, you set off in search of new foes.`,
    },
    {
      kind: 'createBuff',
      buff: fieryInfusion,
      amount: '240',
      debuff: false,
      persistBeyondEvent: true,
    },
  ],
};

export const taiKongBuffTiles: BuffTile[] = [healBuffTile, vitalityBuffTile, fireBuffTile];
