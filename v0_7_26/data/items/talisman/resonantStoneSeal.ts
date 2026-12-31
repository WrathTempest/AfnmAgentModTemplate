import { Buff, TalismanItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/talisman/ResonantStoneSeal.png';

const crystalPhase: Buff = {
  name: 'Crystal Phase',
  icon: iconAsset,
  canStack: false,
  stats: {
    protection: { value: 30, stat: undefined },
  },
  beforeTechniqueEffects: [{ kind: 'heal', amount: { value: 0.1, stat: 'power' } }],
  onRoundEffects: [{ kind: 'negate' }],
  stacks: 1,
};

const crystalPhasePlus: Buff = {
  ...crystalPhase,
  stats: {
    protection: { value: 40, stat: undefined },
  },
  beforeTechniqueEffects: [{ kind: 'heal', amount: { value: 0.15, stat: 'power' } }],
};

const crystalPhaseS: Buff = {
  ...crystalPhase,
  stats: {
    protection: { value: 50, stat: undefined, upgradeKey: 'protection' },
  },
  beforeTechniqueEffects: [
    { kind: 'heal', amount: { value: 0.2, stat: 'power', upgradeKey: 'crystalHeal' } },
  ],
};

const energisedPhase: Buff = {
  name: 'Energised Phase',
  icon: iconAsset,
  canStack: false,
  stats: {
    power: { value: 0.3, stat: 'power' },
  },
  onRoundEffects: [{ kind: 'negate' }],
  stacks: 1,
};

const energisedPhasePlus: Buff = {
  ...energisedPhase,
  stats: {
    power: { value: 0.4, stat: 'power' },
  },
};

const energisedPhaseS: Buff = {
  ...energisedPhase,
  stats: {
    power: { value: 0.5, stat: 'power', upgradeKey: 'energisedPower' },
  },
};

// Stacks oscillate 1->2->1. At stacks==1: Crystal Phase. At stacks==2: Energised Phase.
// Round start: check own stacks, spawn phase, increment, wrap 3->1.
const makePhaseSpawner = (name: string, crystal: Buff, energised: Buff): Buff => ({
  name: name,
  icon: iconAsset,
  canStack: true,
  stats: undefined,
  tooltip: `At the start of each round, cycles between <name>Crystal Phase</name>  and <name>Energised Phase</name>.`,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: 'self', mode: 'equal', count: 1 },
      buff: crystal,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: 'self', mode: 'equal', count: 2 },
      buff: energised,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'add',
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'add',
      condition: { kind: 'buff', buff: 'self', mode: 'equal', count: 3 },
      amount: { value: -2, stat: undefined },
    },
  ],
  stacks: 1,
});

const phaseSpawner = makePhaseSpawner('Resonant Stone Seal', crystalPhase, energisedPhase);
const phaseSpawnerPlus = makePhaseSpawner(
  'Resonant Stone Seal+',
  crystalPhasePlus,
  energisedPhasePlus,
);
const phaseSpawnerS = makePhaseSpawner('Resonant Stone Seal S', crystalPhaseS, energisedPhaseS);

const description =
  "The Tianshan move by redistributing their own weight: the orbiting stone formations they shed and recall are extensions of the same principle that makes them nearly impossible to knock off balance. Craftsmen who first worked with stone hearts extracted from those beasts found the material still carried that property in a concentrated form, absorbing force rather than deflecting it, and built the seal as a way to put that quality in a cultivator's hands.";

export const resonantStoneSeal: TalismanItem = {
  kind: 'talisman',
  buffs: [{ buff: phaseSpawner, buffStacks: { value: 1, stat: undefined } }],
  name: 'Resonant Stone Seal',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const resonantStoneSealPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [{ buff: phaseSpawnerPlus, buffStacks: { value: 1, stat: undefined } }],
  name: 'Resonant Stone Seal+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const resonantStoneSealS: TalismanItem = {
  kind: 'talisman',
  buffs: [{ buff: phaseSpawnerS, buffStacks: { value: 1, stat: undefined } }],
  name: 'Resonant Stone Seal S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('protection', 'Protection', {
        tooltip:
          'Increase <name>Protection</name> during <name>Crystal Phase</name> by <num>{change}%</num>',
      }),
    alchemical: harmonyStatUpgrade('crystalHeal', 'Healing', {
        tooltip: 'Increase <name>Crystal Phase</name> healing by <num>{change}%</num>',
      }),
    resonance: harmonyStatUpgrade('energisedPower', 'Power', {
        tooltip:
          'Increase <name>Power</name> during <name>Energised Phase</name> by <num>{change}%</num>',
      }),
  },
};

export const resonantStoneSeals = [resonantStoneSeal, resonantStoneSealPlus, resonantStoneSealS];
