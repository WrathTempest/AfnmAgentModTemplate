import { genericAlchemistBoy } from '../../characters/generic/genericAlchemistBoy';

import { AuctionCharacter } from '../../../types/auction';

/** A Star Observer from the Falling Star Observatory. Core Formation tier and above. */
export const auctionStarObserver: AuctionCharacter = {
  ...genericAlchemistBoy,
  name: 'Star Observer',
  allegiance: 'Star Observers',
  condition: undefined,

  funds: {
    min: 8,
    max: 14,
  },
  maxSpend: 0.8,
  minSpend: 0.1,
  opener: {
    none: [
      'No celestial resonance. Useless to the Observatory.',
      'Terrestrial. Not my area.',
      'The stars have nothing to say about this one.',
      'Not what I was sent for.',
    ],
    low: [
      'Faint astral traces. Worth monitoring.',
      'Astronomer Jia mentioned something like this in a lecture.',
      'Could serve as a calibration reference, at least.',
    ],
    medium: [
      'The firmament resonance is genuine. I want a closer look.',
      'This fell from the sky, or something very close did. I need it.',
      'The Observatory would pay double for confirmed celestial material.',
    ],
    high: [
      'I have tracked falling stars for years. This has the same signature.',
      'Astronomer Jia will promote me on the spot if I bring this back.',
      'Confirmed astral origin. The Observatory needs this above all else.',
      'The Firmasphere readings I could take from this alone are worth a fortune.',
    ],
  },
  bowOut: [
    'The Observatory budget is modest. Stars do not pay well.',
    'I will file a sighting report and hope we find one in the field.',
    'Withdrawn. The next falling star will provide.',
    'Too expensive for an observer. Back to the telescopes.',
  ],
  bid: [
    'The Star Observers do not attend auctions often. When we do, it is for good reason.',
    'I have crawled through impact craters in freezing weather for materials like this. A bidding war is nothing.',
    'Astronomer Jia gave me a budget and clear instructions. I intend to follow both.',
    'The Observatory has patrons in every major sect. The funds are there.',
    'You can buy weapons and pills anywhere. Celestial material is irreplaceable.',
  ],
};
