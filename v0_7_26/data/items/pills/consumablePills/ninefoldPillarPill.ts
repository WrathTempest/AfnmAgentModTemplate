import type { ConsumablePillItem } from '../../../../types/item';
import pillIcon from '../../../../assets/item/pill/ninefoldPillarPill.png';
export const ninefoldPillarPill: ConsumablePillItem = {
  kind: 'pill',
  pillKind: 'consumable',
  name: 'Ninefold Pillar Pill',
  description:
    'The sect requires its disciples to endure at least nine compressions before forming a pillar, a discipline that has killed many who might have advanced through an easier path. The reason is simple. To weed out weak disciples and produce only the worthy able to consume this pill. Exceedingly costly to refine, and only possible at the mother flame beneath the sect, there are only tiny stocks available in the treasure vault at any one time.',
  icon: pillIcon,
  stacks: 1,
  realm: 'pillarCreation',
  rarity: 'incandescent',
  valueTier: 0,
  max: 1,
  physicalStats: { eyes: 1, meridians: 1, dantian: 1, muscles: 1, digestion: 1, flesh: 1 },
  socialStats: {},
};
