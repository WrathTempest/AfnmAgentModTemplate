import { Technique } from '../../../../types/technique';
import { flag } from '../../../../util/flag';
import { createMaxIncreaseUpgradeMap } from '../../mastery/createUpgradeMap';
import {
  razorBlossom,
  ironBlossom,
  radiantBlossom,
  toxicBlossom,
  witheringBlossom,
  sovereignBlossom,
} from '../blossom';

import icon from '../../../../assets/techniques/blossom/crosspollination.png';

const r = `original_${flag(razorBlossom.name)}`;
const i = `original_${flag(ironBlossom.name)}`;
const ra = `original_${flag(radiantBlossom.name)}`;
const t = `original_${flag(toxicBlossom.name)}`;
const w = `original_${flag(witheringBlossom.name)}`;
const j = `original_${flag(sovereignBlossom.name)}`;

// For each blossom type to win it must:
//  1. Have stacks > 0 (is active)
//  2. Be <= all other active types (inactive types at 0 are excluded via `== 0 || B <= other`)
//  3. Ties broken by list order: Razor > Iron > Radiant > Toxic > Withering > Jagged
//  4. At least one OTHER type must also be active (requires 2+ active blossom types)
const razorCond =
  `${r} > 0` +
  ` && (${i} == 0 || ${r} <= ${i})` +
  ` && (${ra} == 0 || ${r} <= ${ra})` +
  ` && (${t} == 0 || ${r} <= ${t})` +
  ` && (${w} == 0 || ${r} <= ${w})` +
  ` && (${j} == 0 || ${r} <= ${j})` +
  ` && (${i} > 0 || ${ra} > 0 || ${t} > 0 || ${w} > 0 || ${j} > 0)`;

const ironCond =
  `${i} > 0` +
  ` && (${r} == 0 || ${i} < ${r})` +
  ` && (${ra} == 0 || ${i} <= ${ra})` +
  ` && (${t} == 0 || ${i} <= ${t})` +
  ` && (${w} == 0 || ${i} <= ${w})` +
  ` && (${j} == 0 || ${i} <= ${j})` +
  ` && (${r} > 0 || ${ra} > 0 || ${t} > 0 || ${w} > 0 || ${j} > 0)`;

const radiantCond =
  `${ra} > 0` +
  ` && (${r} == 0 || ${ra} < ${r})` +
  ` && (${i} == 0 || ${ra} < ${i})` +
  ` && (${t} == 0 || ${ra} <= ${t})` +
  ` && (${w} == 0 || ${ra} <= ${w})` +
  ` && (${j} == 0 || ${ra} <= ${j})` +
  ` && (${r} > 0 || ${i} > 0 || ${t} > 0 || ${w} > 0 || ${j} > 0)`;

const toxicCond =
  `${t} > 0` +
  ` && (${r} == 0 || ${t} < ${r})` +
  ` && (${i} == 0 || ${t} < ${i})` +
  ` && (${ra} == 0 || ${t} < ${ra})` +
  ` && (${w} == 0 || ${t} <= ${w})` +
  ` && (${j} == 0 || ${t} <= ${j})` +
  ` && (${r} > 0 || ${i} > 0 || ${ra} > 0 || ${w} > 0 || ${j} > 0)`;

const witheringCond =
  `${w} > 0` +
  ` && (${r} == 0 || ${w} < ${r})` +
  ` && (${i} == 0 || ${w} < ${i})` +
  ` && (${ra} == 0 || ${w} < ${ra})` +
  ` && (${t} == 0 || ${w} < ${t})` +
  ` && (${j} == 0 || ${w} <= ${j})` +
  ` && (${r} > 0 || ${i} > 0 || ${ra} > 0 || ${t} > 0 || ${j} > 0)`;

const jaggedCond =
  `${j} > 0` +
  ` && (${r} == 0 || ${j} < ${r})` +
  ` && (${i} == 0 || ${j} < ${i})` +
  ` && (${ra} == 0 || ${j} < ${ra})` +
  ` && (${t} == 0 || ${j} < ${t})` +
  ` && (${w} == 0 || ${j} < ${w})` +
  ` && (${r} > 0 || ${i} > 0 || ${ra} > 0 || ${t} > 0 || ${w} > 0)`;

const maxStacks = { value: 11, stat: undefined, upgradeKey: 'maxStacks' };

export const crosspollination: Technique = {
  name: 'Cross-pollination',
  icon: icon,
  type: 'blossom',
  realm: 'pillarCreation',
  tooltip:
    'Double your lowest active <name>Blossom</name> type (except <name>Fragrant Blossom</name>). Requires at least <num>2</num> active Blossom types, not counting <name>Fragrant Blossom</name>. (Maximum gain of {max}).',
  effects: [
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      condition: { kind: 'condition', condition: razorCond },
      amount: { value: 1, stat: undefined, scaling: razorBlossom.name, max: maxStacks },
      hideBuff: true,
    },
    {
      kind: 'buffSelf',
      buff: ironBlossom,
      condition: { kind: 'condition', condition: ironCond },
      amount: { value: 1, stat: undefined, scaling: ironBlossom.name, max: maxStacks },
      hideBuff: true,
    },
    {
      kind: 'buffSelf',
      buff: radiantBlossom,
      condition: { kind: 'condition', condition: radiantCond },
      amount: { value: 1, stat: undefined, scaling: radiantBlossom.name, max: maxStacks },
      hideBuff: true,
    },
    {
      kind: 'buffSelf',
      buff: toxicBlossom,
      condition: { kind: 'condition', condition: toxicCond },
      amount: { value: 1, stat: undefined, scaling: toxicBlossom.name, max: maxStacks },
      hideBuff: true,
    },
    {
      kind: 'buffSelf',
      buff: witheringBlossom,
      condition: { kind: 'condition', condition: witheringCond },
      amount: { value: 1, stat: undefined, scaling: witheringBlossom.name, max: maxStacks },
      hideBuff: true,
    },
    {
      kind: 'buffSelf',
      buff: sovereignBlossom,
      condition: { kind: 'condition', condition: jaggedCond },
      amount: { value: 1, stat: undefined, scaling: sovereignBlossom.name, max: maxStacks },
      hideBuff: true,
    },
  ],
  upgradeMasteries: {
    maxStacks: createMaxIncreaseUpgradeMap('maxStacks', 'empowered', 'Blossom', 5),
  },
};
