import { ArtefactItem, ArtefactTechnique, Buff } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { bloomCorruption } from '../../mine/yuMai/bloomCorruption';

import strikeIcon from '../../../assets/item/artefact/techniques/icon8.png';
import barbIcon from '../../../assets/item/artefact/techniques/icon7.png';
import harvestIcon from '../../../assets/item/artefact/techniques/icon4.png';

// TODO: replace placeholder asset with bespoke jade bloomtongue art
import icon from '../../../assets/item/artefact/JadeBloomtongueV.png';

const description =
  'A short jade lance whose haft is wrapped in cordyceps-like growth from a Yu Mai bloom-cyst, killed and lacquered while the strands were still active. When planted in living flesh the barbs continue to grow and spread, sapping the vitality of the victim to fuel a new sprout of jade corruption.';

// ── Target debuff: Jade Seed ──────────────────────────────────────────────────

function makeJadeSeed(name: string, vulnerabilityPerStack: number): Buff {
  return {
    name,
    icon: icon,
    canStack: true,
    stats: {
      vulnerability: {
        value: vulnerabilityPerStack,
        stat: undefined,
        scaling: 'stacks',
        upgradeKey: 'jadeSeedVulnerability',
      },
    },
    stacks: 1,
    onRoundEffects: [
      {
        kind: 'multiply',
        amount: {
          value: -0.5,
          stat: undefined,
        },
      },
    ],
  };
}

const jadeSeedV = makeJadeSeed('Jade Seed', 10);
const jadeSeedVI = makeJadeSeed('Jade Seed', 15);

// ── Self debuff: Bloomback Strain ─────────────────────────────────────────────

function makeBloombackStrain(name: string, hpDrainPercentPerStack: number): Buff {
  return {
    name,
    icon: icon,
    canStack: true,
    stats: undefined,
    onRoundEffects: [
      {
        kind: 'damageSelf',
        amount: {
          value: hpDrainPercentPerStack / 100,
          stat: 'maxhp',
          scaling: 'stacks',
          max: {
            value: 30,
            stat: 'power',
          },
        },
      },
    ],
    stacks: 1,
  };
}

const bloombackStrain = makeBloombackStrain('Bloomback Strain', 3);

// ── Technique builders ────────────────────────────────────────────────────────

function makeStrike(damage: number): ArtefactTechnique {
  return {
    icon: strikeIcon,
    effects: [{ kind: 'damage', amount: { value: damage, stat: 'artefactpower', upgradeKey: 'jadeStrike' } }],
  };
}

function makeBarb(damage: number, seedBuff: Buff): ArtefactTechnique {
  return {
    icon: barbIcon,
    effects: [
      { kind: 'damage', amount: { value: damage, stat: 'artefactpower', upgradeKey: 'jadeStrike' } },
      {
        kind: 'buffTarget',
        buff: seedBuff,
        amount: { value: 1, stat: undefined },
      },
    ],
  };
}

function makeHarvest(damage: number): ArtefactTechnique {
  return {
    icon: harvestIcon,
    effects: [
      {
        kind: 'damage',
        amount: { value: damage, stat: 'artefactpower', upgradeKey: 'jadeStrike' },
      },
      {
        kind: 'buffTarget',
        buff: bloombackStrain,
        amount: { value: 1, stat: undefined },
      },
    ],
  };
}

// ── Technique instances ───────────────────────────────────────────────────────

const strikeV = makeStrike(0.3);
const barbV = makeBarb(0.3, jadeSeedV);
const harvestV = makeHarvest(0.3);

const strikeVI = makeStrike(0.35);
const barbVI = makeBarb(0.35, jadeSeedVI);
const harvestVI = makeHarvest(0.35);

// ── Items ─────────────────────────────────────────────────────────────────────

// One harmony per upgradeable field: the Jade Seed's vulnerability per stack
// and the base damage the techniques share. The other four are undeclared and
// resolve to their own signature artefact stat.
const jadeBloomtongueHarmonies: ArtefactItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('jadeSeedVulnerability', 'Jade Seed Vulnerability'),
  inscription: harmonyStatUpgrade('jadeStrike', 'Strike Damage'),
};

export const jadeBloomtongueV: ArtefactItem = {
  kind: 'artefact',
  techniques: [barbV, strikeV, barbV, strikeV, barbV, strikeV, harvestV],
  name: 'Jade Bloomtongue (V)',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  corruption: bloomCorruption,
  hiddenPotential: 10,
  upgradeHarmonies: jadeBloomtongueHarmonies,
};

export const jadeBloomtongueVI: ArtefactItem = {
  kind: 'artefact',
  techniques: [barbVI, strikeVI, barbVI, strikeVI, barbVI, strikeVI, barbVI, harvestVI],
  name: 'Jade Bloomtongue (VI)',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  corruption: bloomCorruption,
  hiddenPotential: 12,
  upgradeHarmonies: jadeBloomtongueHarmonies,
};

export const jadeBloomtongues = [jadeBloomtongueV, jadeBloomtongueVI];
