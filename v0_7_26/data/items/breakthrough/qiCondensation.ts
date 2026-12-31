import { BreakthroughItem } from '../../../types/item';

import qiVesselIcon from '../../../assets/item/breakthrough/qiVessel.png';

export const qiVessel: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Qi Vessel',
  description:
    'A spirit core enhanced to hold Qi Droplets. When used as part of the Qi Condensation breakthrough, this allows a cultivator to utilize the Qi Droplets stored within to deliver devastating attacks.',
  icon: qiVesselIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const qiCondensation = [qiVessel];
