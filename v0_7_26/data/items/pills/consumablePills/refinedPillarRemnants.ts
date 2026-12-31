import { ConsumablePillItem } from '../../../../types';
import {
  pillarRemnantDantian,
  pillarRemnantDigestion,
  pillarRemnantEyes,
  pillarRemnantFlesh,
  pillarRemnantMeridians,
  pillarRemnantMuscles,
} from '../../material/pillarRemnants';

export const refinedPillarRemnantDantianPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Refined Pillar Remnant Pill (Dantian)',
  description: `Crafted from the recovered remains of a soul pillar, empowered by the firmament and brought to earth atop a fallen star. This pill is a potent source of power, capable of enhancing the <name>Dantian</name> of those who consume it.`,
  icon: pillarRemnantDantian.icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  kind: 'pill',
  max: 2,
  physicalStats: {
    dantian: 1,
  },
  socialStats: {},
};

export const refinedPillarRemnantDigestionPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Refined Pillar Remnant Pill (Insight)',
  description: `Crafted from the recovered remains of a soul pillar, empowered by the firmament and brought to earth atop a fallen star. This pill is a potent source of power, capable of enhancing the <name>Insight</name> of those who consume it.`,
  icon: pillarRemnantDigestion.icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  kind: 'pill',
  max: 2,
  physicalStats: {
    digestion: 1,
  },
  socialStats: {},
};

export const refinedPillarRemnantFleshPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Refined Pillar Remnant Pill (Flesh)',
  description: `Crafted from the recovered remains of a soul pillar, empowered by the firmament and brought to earth atop a fallen star. This pill is a potent source of power, capable of enhancing the <name>Flesh</name> of those who consume it.`,
  icon: pillarRemnantFlesh.icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  kind: 'pill',
  max: 2,
  physicalStats: {
    flesh: 1,
  },
  socialStats: {},
};

export const refinedPillarRemnantMusclesPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Refined Pillar Remnant Pill (Muscles)',
  description: `Crafted from the recovered remains of a soul pillar, empowered by the firmament and brought to earth atop a fallen star. This pill is a potent source of power, capable of enhancing the <name>Muscles</name> of those who consume it.`,
  icon: pillarRemnantMuscles.icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  kind: 'pill',
  max: 2,
  physicalStats: {
    muscles: 1,
  },
  socialStats: {},
};

export const refinedPillarRemnantMeridiansPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Refined Pillar Remnant Pill (Meridians)',
  description: `Crafted from the recovered remains of a soul pillar, empowered by the firmament and brought to earth atop a fallen star. This pill is a potent source of power, capable of enhancing the <name>Meridians</name> of those who consume it.`,
  icon: pillarRemnantMeridians.icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  kind: 'pill',
  max: 2,
  physicalStats: {
    meridians: 1,
  },
  socialStats: {},
};

export const refinedPillarRemnantEyesPill: ConsumablePillItem = {
  pillKind: 'consumable',
  name: 'Refined Pillar Remnant Pill (Eyes)',
  description: `Crafted from the recovered remains of a soul pillar, empowered by the firmament and brought to earth atop a fallen star. This pill is a potent source of power, capable of enhancing the <name>Eyes</name> of those who consume it.`,
  icon: pillarRemnantEyes.icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  kind: 'pill',
  max: 2,
  physicalStats: {
    eyes: 1,
  },
  socialStats: {},
};

export const refinedPillarRemnants = [
  refinedPillarRemnantDantianPill,
  refinedPillarRemnantDigestionPill,
  refinedPillarRemnantFleshPill,
  refinedPillarRemnantMusclesPill,
  refinedPillarRemnantMeridiansPill,
  refinedPillarRemnantEyesPill,
];
