import { genericMan7 } from '../../characters/generic/genericMan7';

import { AuctionCharacter } from '../../../types/auction';

/** Wei Gian, senior cultivator of Noble Gian at Shen Tian Court. Life Flourishing tier. */
export const auctionWeiGian: AuctionCharacter = {
  ...genericMan7,
  name: 'weiGian',
  displayName: 'Wei Gian',
  allegiance: 'Noble Gian',
  condition: undefined,

  funds: {
    min: 24,
    max: 38,
  },
  maxSpend: 0.85,
  minSpend: 0.25,
  opener: {
    none: [
      'Not worth the trouble.',
      'I have seen the Court vaults. This is a toy by comparison.',
      'Dull.',
      'Nothing of interest.',
    ],
    low: [
      'There is something here. Let me see what the room thinks of it.',
      'A useful piece, in the right context.',
      'The Court archives mention items like this. Might be worth a look.',
    ],
    medium: [
      'I know three people who would pay me double for this. I want it.',
      'A sound acquisition. The house will benefit.',
      'This aligns with several ongoing projects at Court.',
    ],
    high: [
      'The Patriarch asked me to attend for exactly this reason. I have authority.',
      'Rare quality. I have spent months tracking something of this calibre.',
      'This goes to Noble Gian. The alternative is not worth considering.',
      'I did not earn seven cloud patterns by being outbid.',
    ],
  },
  bowOut: [
    'A tactical withdrawal. The item will surface again through other channels.',
    'I will inform the Patriarch. He has other means.',
    'Overpriced. The market will correct.',
    'Pulled. There is no shame in patience.',
  ],
  bid: [
    'The seven cloud patterns on my sleeves are not decorative. They represent authority. And budget.',
    'I negotiate on behalf of Noble Gian at Shen Tian Court. An auction is a simple matter.',
    'The Patriarch trusts my judgment. That trust comes with resources.',
    'You are bidding against a man who has managed the Gian treasury for decades.',
    'I do not bluff. I calculate.',
  ],
};
