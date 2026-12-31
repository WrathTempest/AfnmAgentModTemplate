import icon from '../../../../assets/item/pill/sixfoldRecasting.png';
import type { StatRedistributionPillItem } from '../../../../types/item';

export const sixfoldRecastingPill = {
  kind: 'pill',
  pillKind: 'stat_redistribution',
  name: 'Sixfold Recasting Pill',
  description:
    'Six veins of gold curl around a bead of cinnabar at the centre of this jade-green pill. As you roll it across your palm, you feel your pulse in the tips of all five fingers.',
  icon,
  realm: 'coreFormation',
  rarity: 'transcendent',
  stacks: 1,
  // A 168,940 opening bid typically closes near 500,000 without auction abilities.
  valueTier: 12,
  lifespanCost: 33,
} satisfies StatRedistributionPillItem;
