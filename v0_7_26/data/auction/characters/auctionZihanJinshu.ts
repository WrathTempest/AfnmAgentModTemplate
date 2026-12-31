import { genericMan4 } from '../../characters/generic/genericMan4';

import { AuctionCharacter } from '../../../types/auction';

/** Zihan Jinshu, senior craftsman of Noble Jinshu at Shen Tian Court. Life Flourishing tier. */
export const auctionZihanJinshu: AuctionCharacter = {
  ...genericMan4,
  name: 'zihanJinshu',
  displayName: 'Zihan Jinshu',
  allegiance: 'Noble Jinshu',
  condition: undefined,

  funds: {
    min: 22,
    max: 35,
  },
  maxSpend: 0.85,
  minSpend: 0.2,
  opener: {
    none: [
      'Poor forging. The grain is uneven.',
      'I could build something better from scrap.',
      'Whoever made this did not understand the metal.',
      'No. Waste of materials.',
    ],
    low: [
      'The alloy has potential, even if the form is crude.',
      'Decent foundation. I could rework it.',
      'Worth acquiring if the price stays low.',
    ],
    medium: [
      'Good smithing. Whoever forged this knew what they were doing.',
      'The weapon patterns in my arms are reacting. That means quality.',
      'House Jinshu could put this to real use. I am interested.',
    ],
    high: [
      'Master-grade work. I have not seen forging this clean in years.',
      'My tattoos are singing. This is the genuine article.',
      'The house sent me here for finds like this. The budget is deep.',
      'I am taking this home to the Jinshu forges. Whatever it costs.',
    ],
  },
  bowOut: [
    'I will forge something equivalent. It only costs time.',
    'The price has outgrown the metal. Withdrawing.',
    'House Jinshu has its own mines. I do not need to overpay.',
    'Pulled. A craftsman knows when the cost exceeds the craft.',
  ],
  bid: [
    'I have built weapons for the Court and artefacts for elders. My eye is not wrong about this.',
    'The tattoos on my arms are living formation circuits. They know quality before I do.',
    'House Jinshu was built on metal and craft. We do not lose auctions on materials.',
    'I forge. I appraise. I acquire. That is what the house pays me for.',
    'Name your price. I have dismantled and rebuilt better, but I want this one intact.',
  ],
};
