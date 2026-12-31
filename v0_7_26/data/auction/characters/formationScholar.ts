import { genericMan2 } from '../../characters/generic/genericMan2';

import { AuctionCharacter } from '../../../types/auction';

/** An independent formation researcher and scholar. Pillar Creation tier and above. */
export const auctionFormationScholar: AuctionCharacter = {
  ...genericMan2,
  name: 'Formation Scholar',
  allegiance: '',
  condition: undefined,

  funds: {
    min: 12,
    max: 20,
  },
  maxSpend: 0.8,
  minSpend: 0.15,
  opener: {
    none: [
      'No formation applications. Irrelevant.',
      'The energy structure is wrong for my purposes.',
      'Useless. I need conductors, not clutter.',
      'Pass.',
    ],
    low: [
      'The qi lattice has some interesting properties.',
      'Marginal, but I could test it as a formation node.',
      'There might be something in the internal structure.',
    ],
    medium: [
      'The resonance frequency is exactly what I have been searching for.',
      'This would solve a problem I have been working on for months.',
      'Genuine quality. The formation matrices I could build with this.',
    ],
    high: [
      'I have been theorising about materials like this for years. Here one is.',
      'This could redefine what my formations are capable of. I must have it.',
      'Do you understand what this is? The energy density alone is extraordinary.',
      'This is a keystone material. Everything I have been building toward needs this.',
    ],
  },
  bowOut: [
    'The mathematics no longer work at this price.',
    'I will synthesise a substitute in my workshop.',
    'Overvalued. The market does not understand formation economics.',
    'Withdrawn. Research funding has limits.',
  ],
  bid: [
    'I have spent decades studying energy structures. I know exactly what this is worth.',
    'My research has been funded by courts and sects alike. The money is there.',
    'Formation mastery requires specific materials. This is one of them.',
    'You are bidding against a scholar who has nothing to spend money on except his work.',
    'I have calculated the value down to the last stone. It is still worth it.',
  ],
};
