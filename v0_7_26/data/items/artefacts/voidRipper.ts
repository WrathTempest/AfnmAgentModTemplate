import { shadowVfx } from '../../vfx/techniques/shadow';
import { ArtefactItem, ArtefactTechnique, Buff } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { flag } from '../../../util/flag';

import attackIcon from '../../../assets/item/artefact/techniques/icon10.png';
import fractureIcon from '../../../assets/item/artefact/techniques/icon16.png';
import detonateIcon from '../../../assets/item/artefact/techniques/icon4.png';

import icon from '../../../assets/item/artefact/voidRipper.png';

// Void Ripper: crystallized void material from the chasm's lower layers.
//
// Fracture Strike: light hit + applies Void Fracture (vulnerability) to the enemy.
//   Vulnerability from Void Fracture amplifies ALL damage dealt, including subsequent
//   strikes and the final discharge.
//
// Void Discharge: base hit + bonus damage that explicitly scales with the enemy's
//   current Void Fracture stack count (via target variable eqn), then consumes them all.
//
// The fractures pay off twice: they amplify every strike that follows while they persist,
// and they determine how large the discharge burst is before they're wiped.
// Rotation order matters. Fractures front-loaded maximises both effects.

// ── Target debuff ─────────────────────────────────────────────────────────────

function makeVoidFracture(name: string, vulnerabilityPerStack: number, vulnKey?: string): Buff {
  return {
    name,
    icon,
    canStack: true,
    stats: {
      vulnerability: {
        value: vulnerabilityPerStack,
        stat: undefined,
        scaling: 'stacks',
        upgradeKey: vulnKey,
      },
    },
    stacks: 1,
  };
}

const voidFracture = makeVoidFracture('Void Fracture', 4);
const voidFracturePlus = makeVoidFracture('Void Fracture+', 5);
const voidFractureS = makeVoidFracture('Void Fracture S', 6, 'fractureVuln');

// ── Technique builders ────────────────────────────────────────────────────────

function makeFractureStrike(
  damage: number,
  fractureBuff: Buff,
  fractureStacks: number,
  damageKey?: string,
  stacksKey?: string,
): ArtefactTechnique {
  return {
    icon: fractureIcon,
    effects: [
      { kind: 'damage', amount: { value: damage, stat: 'artefactpower', upgradeKey: damageKey } },
      {
        kind: 'buffTarget',
        buff: fractureBuff,
        amount: { value: fractureStacks, stat: undefined, upgradeKey: stacksKey },
      },
    ],
  };
}

function makeResonantStrike(damage: number, damageKey?: string): ArtefactTechnique {
  return {
    icon: attackIcon,
    effects: [
      { kind: 'damage', amount: { value: damage, stat: 'artefactpower', upgradeKey: damageKey } },
    ],
  };
}

function makeDischarge(
  baseDamage: number,
  bonusPerStack: number,
  fractureBuff: Buff,
  damageKey?: string,
): ArtefactTechnique {
  const targetFlagName = `target.${flag(fractureBuff.name)}`;
  return {
    icon: detonateIcon,
    tooltip: `Deal {[0].amount} damage. For each <name>${fractureBuff.name}</name> on the enemy, deal an additional {[1].amount} damage, then consume all stacks.`,
    effects: [
      {
        kind: 'damage',
        amount: { value: baseDamage, stat: 'artefactpower', upgradeKey: damageKey },
      },
      {
        kind: 'damage',
        amount: {
          value: bonusPerStack,
          stat: 'artefactpower',
          eqn: targetFlagName,
          upgradeKey: damageKey,
        },
      },
      {
        kind: 'consumeTarget',
        buff: fractureBuff,
        // Consumes every stack (the eqn is the full count), so there is no
        // rate here for a harmony to move.
        amount: { value: 1, stat: undefined, eqn: targetFlagName },
      },
    ],
  };
}

// ── Technique instances ───────────────────────────────────────────────────────

const fractureStrike = makeFractureStrike(0.28, voidFracture, 2);
const resonantStrike = makeResonantStrike(0.4);
const discharge = makeDischarge(0.4, 0.12, voidFracture);

const fractureStrikePlus = makeFractureStrike(0.35, voidFracturePlus, 2);
const resonantStrikePlus = makeResonantStrike(0.5);
const dischargePlus = makeDischarge(0.5, 0.14, voidFracturePlus);

const fractureStrikeS = makeFractureStrike(0.4, voidFractureS, 3, 'damage', 'fractureStacks');
const resonantStrikeS = makeResonantStrike(0.6, 'damage');
const dischargeS = makeDischarge(0.6, 0.16, voidFractureS, 'damage');

// ── Items ─────────────────────────────────────────────────────────────────────

const description =
  'An artefact forged from crystallized void material retrieved from the lowest reaches of the Shugou Chasm. The particular shaping required to produce this weapon differs from other void pressure artefacts, and the craftsmen capable of it are few even among those who work the material regularly.';

export const voidRipper: ArtefactItem = {
  vfx: [shadowVfx],
  kind: 'artefact',
  techniques: [
    fractureStrike,
    fractureStrike,
    fractureStrike,
    resonantStrike,
    resonantStrike,
    resonantStrike,
    resonantStrike,
    discharge,
  ],
  name: 'Void Ripper',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const voidRipperPlus: ArtefactItem = {
  vfx: [shadowVfx],
  kind: 'artefact',
  techniques: [
    fractureStrikePlus,
    fractureStrikePlus,
    fractureStrikePlus,
    fractureStrikePlus,
    resonantStrikePlus,
    resonantStrikePlus,
    resonantStrikePlus,
    dischargePlus,
  ],
  name: 'Void Ripper+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const voidRipperS: ArtefactItem = {
  vfx: [shadowVfx],
  kind: 'artefact',
  techniques: [
    fractureStrikeS,
    fractureStrikeS,
    fractureStrikeS,
    fractureStrikeS,
    resonantStrikeS,
    resonantStrikeS,
    resonantStrikeS,
    dischargeS,
  ],
  name: 'Void Ripper S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    inscription: harmonyStatUpgrade('fractureVuln', 'Void Fracture Vulnerability'),
    resonance: harmonyStacksStep('fractureStacks', voidFractureS.name, 6),
  },
};

export const voidRippers = [voidRipper, voidRipperPlus, voidRipperS];
