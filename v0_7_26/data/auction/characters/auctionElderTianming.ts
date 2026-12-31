import image from '../../../assets/npc/JadeSerpentInnerDisciple.png';
import { AuctionCharacter } from '../../../types/auction';

/** Elder Tianming, mysterious elder of the Jade Serpent Sect. Life Flourishing tier. */
export const auctionElderTianming: AuctionCharacter = {
  name: 'elderTianming',
  displayName: 'Elder Tianming',
  allegiance: 'Jade Serpent Sect',
  image: image,
  funds: {
    min: 25,
    max: 40,
  },
  maxSpend: 0.7,
  minSpend: 0.3,
  opener: {
    none: ['No.', 'Irrelevant.', 'Not what I seek.'],
    low: ['Perhaps.', 'There is something there. Faint, but present.', 'I will observe.'],
    medium: [
      'This has value that most here will not recognize.',
      'Interesting. I will bid.',
      'The Jade Serpent has use for this.',
    ],
    high: [
      'I came here for this. The rest was waiting.',
      'Yes. This is the one.',
      'I suggest you let me have it.',
      'The Jade Serpent Sect does not make requests lightly.',
    ],
  },
  bowOut: [
    'So be it.',
    'The item will find its way to me eventually.',
    'Withdrawn.',
    'Another path, then.',
  ],
  bid: [
    'I have been patient for a very long time. I can be patient a little longer. But I will not stop.',
    'You do not know what I am, or what stands behind me. Bid carefully.',
    'Persistence is not a virtue I lack.',
    'I have attended auctions older than your sect. I do not lose the ones that matter.',
    'Continue.',
  ],
};
