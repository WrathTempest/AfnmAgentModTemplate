import { celestialVfx } from '../../vfx/techniques/celestial';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { sunlight, moonlight } from '../../techniques/celestial/celestial';
import { flag } from '../../../util/flag';

import strikeIcon from '../../../assets/item/artefact/techniques/icon8.png';
import rotationIcon from '../../../assets/item/artefact/techniques/icon14.png';
import icon from '../../../assets/item/artefact/HeavensOrrery.png';

const description =
  "A small mechanical model of sun and moon mounted on dark metal rings, weighted so the heavier of the two pieces tilts slowly toward the lighter whenever the device is held still. The rings reflect the wielder's own sun-moon balance live: a glance at the orrery saves the inward-check a celestial cultivator would otherwise need to make mid-fight.";

const sunGreater = `${flag(sunlight.name)} > ${flag(moonlight.name)}`;
const moonGreater = `${flag(moonlight.name)} > ${flag(sunlight.name)}`;

const makeStrike = (power: number, upgradeKey?: string): ArtefactTechnique => ({
  icon: strikeIcon,
  effects: [
    {
      kind: 'damage',
      amount: { value: power, stat: 'artefactpower', upgradeKey },
    },
  ],
});

const rotation: ArtefactTechnique = {
  icon: rotationIcon,
  tooltip:
    'Convert {[0].amount} of the larger of <name>Sunlight</name> and <name>Moonlight</name> into the other.',
  effects: [
    {
      kind: 'convertSelf',
      source: sunlight,
      target: moonlight,
      condition: { kind: 'condition', condition: sunGreater },
      amount: { value: 1, stat: undefined, upgradeKey: 'convert' },
    },
    {
      kind: 'convertSelf',
      source: moonlight,
      target: sunlight,
      condition: { kind: 'condition', condition: moonGreater },
      amount: { value: 1, stat: undefined, upgradeKey: 'convert' },
    },
  ],
};

const strike = makeStrike(0.4);
const strikePlus = makeStrike(0.45);
const strikeS = makeStrike(0.5, 'damage');

export const heavensOrrery: ArtefactItem = {
  vfx: [celestialVfx],
  kind: 'artefact',
  techniques: [strike, rotation, strike, rotation, strike, rotation, strike, rotation],
  name: "Heavens' Orrery",
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const heavensOrreryPlus: ArtefactItem = {
  vfx: [celestialVfx],
  kind: 'artefact',
  techniques: [
    strikePlus,
    rotation,
    strikePlus,
    rotation,
    strikePlus,
    rotation,
    strikePlus,
    rotation,
  ],
  name: "Heavens' Orrery+",
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const heavensOrreryS: ArtefactItem = {
  vfx: [celestialVfx],
  kind: 'artefact',
  techniques: [strikeS, rotation, strikeS, rotation, strikeS, rotation, strikeS, rotation],
  name: "Heavens' Orrery S",
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    enhancingEcho: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    eccentricDecree: harmonyStatStep('convert', 'Sunlight and Moonlight Converted', 13, {
      step: 1,
    }),
  },
};

export const heavensOrreries = [heavensOrrery, heavensOrreryPlus, heavensOrreryS];
