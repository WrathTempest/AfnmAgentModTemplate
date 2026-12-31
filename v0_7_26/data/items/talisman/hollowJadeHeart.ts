import { Buff, RecipeHarmonyType, TalismanItem } from '../../../types';
import { expectedArtefactPowerPerMeridian, expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { bloomCorruption } from '../../mine/yuMai/bloomCorruption';

// TODO: replace placeholder asset with bespoke hollow jade heart art
import icon from '../../../assets/item/talisman/HollowJadeHeartV.png';

const description =
  'A hollow jade pendant carved in the shape of a stylised heart, suspended on a chain of braided bloom-fibre. A hairline crack runs the length of the front face and weeps a slow trickle of pale resin. Where the resin touches skin it burns and strengthens, a continual deadly dance of growth, decay, and seeping corruption.';

const buff: Buff = {
  name: 'Hollow Jade Heart',
  icon,
  canStack: false,
  stats: {},
  // The drain is the field every harmony upgrades, so it has to render from the
  // effect rather than a literal: a hardcoded "5%" left the player paying for an
  // upgrade the engine applied and the tooltip never showed.
  tooltip: `After each technique lose {damageSelf.amount} health as <name>True Damage</name>.<br>This scales with your <name>current</name> health, draining least when your health is <name>low</name>.`,
  afterTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.05, stat: 'hp', upgradeKey: 'hpDrain' },
      damageType: 'true',
    },
  ],
  stacks: 1,
};

// Forge reduces the self-inflicted drain along its protection axis. Alchemical
// Arts and Inscribed Patterns strengthen the item's base Artefact Power and
// Power, while the remaining harmonies improve their signature talisman stats.
const hollowJadeHeartHarmonies: TalismanItem['upgradeHarmonies'] = {
  alchemical: harmonyStatUpgrade('stats_artefactpower', 'Artefact Power'),
  forge: harmonyStatUpgrade('hpDrain', 'Health Drain', {
    percent: -20,
    tooltip: 'Reduce the <name>Health Drain</name> by <num>20%</num>',
  }),
  inscription: harmonyStatUpgrade('stats_power', 'Power'),
};

// Resonance (talisman -> power) is the martyred-zeal-class trap: every extra
// technique the bearer fires triggers another 5% HP drain, so a resonance
// harmony amplifies the downside. Restrict the random drop roll to harmonies
// whose talisman stat does not scale with technique count.
const hollowJadeHeartDropHarmonies: RecipeHarmonyType[] = [
  'forge',
  'alchemical',
  'inscription',
  'enhancingEcho',
  'eccentricDecree',
];

export const hollowJadeHeartV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: buff,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Hollow Jade Heart (V)',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  corruption: bloomCorruption,
  combatStats: {
    artefactpower: Math.floor(
      getScaledStat('pillarCreation', 'Late', expectedArtefactPowerPerMeridian) * 0.4,
    ),
    power: Math.floor(getScaledStat('pillarCreation', 'Late', expectedPowerPerMuscle) * 0.4),
  },
  hiddenPotential: 10,
  upgradeHarmonies: hollowJadeHeartHarmonies,
  dropHarmonies: [...hollowJadeHeartDropHarmonies],
};

export const hollowJadeHeartVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: buff,
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Hollow Jade Heart (VI)',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  corruption: bloomCorruption,
  combatStats: {
    artefactpower: Math.floor(
      getScaledStat('lifeFlourishing', 'Late', expectedArtefactPowerPerMeridian) * 0.4,
    ),
    power: Math.floor(getScaledStat('lifeFlourishing', 'Late', expectedPowerPerMuscle) * 0.4),
  },
  hiddenPotential: 12,
  upgradeHarmonies: hollowJadeHeartHarmonies,
  dropHarmonies: [...hollowJadeHeartDropHarmonies],
};

export const hollowJadeHearts = [hollowJadeHeartV, hollowJadeHeartVI];
