import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { puppetFlag } from '../../techniques/weapon/weapon';

import strikeIcon from '../../../assets/item/artefact/techniques/icon8.png';
import repairIcon from '../../../assets/item/artefact/techniques/icon13.png';
import icon from '../../../assets/item/artefact/MarionetteHeart.png';

const description =
  "Te Jinshu built the first puppets to fight in his place, since his own body was frail. The artefact takes that doctrine to its conclusion: the wielder's true presence on the field is found in the puppets they command, and the body holding the heart is little more than the conductor.";

const makeStrike = (power: number, upgradeKey?: string): ArtefactTechnique => ({
  icon: strikeIcon,
  tooltip: 'Deal {damage.amount} damage for each <name>Puppet</name> you control.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: power,
        stat: 'artefactpower',
        scaling: puppetFlag,
        upgradeKey,
      },
    },
  ],
});

const makeRepair = (power: number, upgradeKey?: string): ArtefactTechnique => ({
  icon: repairIcon,
  tooltip: 'Repair all your <name>Puppets</name> for {repair.amount}.',
  effects: [
    {
      kind: 'repair',
      group: puppetFlag,
      rule: 'all',
      amount: {
        value: power,
        stat: 'artefactpower',
        upgradeKey,
      },
    },
  ],
});

const strike = makeStrike(0.25);
const strikePlus = makeStrike(0.3);
const strikeS = makeStrike(0.35, 'damage');
const repair = makeRepair(1.5);
const repairPlus = makeRepair(1.8);
const repairS = makeRepair(2.1, 'repair');

export const marionetteHeart: ArtefactItem = {
  kind: 'artefact',
  techniques: [repair, strike, strike, strike, strike, strike, strike, strike],
  name: 'Marionette Heart',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const marionetteHeartPlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    repairPlus,
    strikePlus,
    strikePlus,
    repairPlus,
    strikePlus,
    strikePlus,
    strikePlus,
    strikePlus,
  ],
  name: 'Marionette Heart+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const marionetteHeartS: ArtefactItem = {
  kind: 'artefact',
  techniques: [repairS, strikeS, strikeS, repairS, strikeS, strikeS, repairS, strikeS],
  name: 'Marionette Heart S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    alchemical: harmonyStatUpgrade('repair', 'Puppet Repair'),
  },
};

export const marionetteHearts = [marionetteHeart, marionetteHeartPlus, marionetteHeartS];
