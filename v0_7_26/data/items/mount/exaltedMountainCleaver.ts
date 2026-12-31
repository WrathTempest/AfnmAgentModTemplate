import { MountItem } from '../../../types';
import icon from '../../../assets/item/mount/exaltedMountainCleaver.png';
import { getMountSpeed } from '../../../util/getMountSpeed';

export const exaltedMountainCleaver: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('meridianOpening', 'Late', 1.15),
  name: 'Exalted Mountain Cleaver',
  description:
    'A fierce mount of the Nine Mountain Sect, used to send a  clear message. The rider of this cleaver is watched with keen interest, attack them if you dare.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const exaltedMountainCleaverPlus: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('meridianOpening', 'Late', 1.27),
  name: 'Exalted Mountain Cleaver+',
  description:
    'A fierce mount of the Nine Mountain Sect, used to send a  clear message. The rider of this cleaver is watched with keen interest, attack them if you dare.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'meridianOpening',
};

export const exaltedMountainCleavers = [exaltedMountainCleaver, exaltedMountainCleaverPlus];
