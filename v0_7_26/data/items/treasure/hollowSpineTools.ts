import type { TreasureItem } from '../../../types/item';
import needleIcon from '../../../assets/item/treasure/boneglassNeedle.png';
import filterIcon from '../../../assets/item/treasure/marrowFilter.png';
import vesselIcon from '../../../assets/item/treasure/marrowVessel.png';

export const boneglassNeedle: TreasureItem = {
  kind: 'treasure',
  name: 'Boneglass Extraction Needle',
  icon: needleIcon,
  description:
    'A fine channel runs through this translucent needle. The shaft tapers to a narrow point beneath a polished collar.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};
export const marrowFilter: TreasureItem = {
  kind: 'treasure',
  name: 'Porous Marrow Filter',
  icon: filterIcon,
  description:
    'Pale ceramic fills a shallow bone ring. Its closely packed pores catch the fine mineral grit carried by the preservative liquid.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};
export const marrowVessel: TreasureItem = {
  kind: 'treasure',
  name: 'Sealed Retrieval Vessel',
  icon: vesselIcon,
  description:
    'A squat ivory vessel has a narrow neck and a fitted lid. A recessed groove circles its rim, with small notches cut into the outer edge.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};
export const hollowSpineTools = [boneglassNeedle, marrowFilter, marrowVessel];
