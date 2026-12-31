import image from '../../../assets/npc/eccentricLong.png';
import { AuctionCharacter } from '../../../types/auction';
import { longTrialTwo } from '../../encounters/encounterFlags';

/** Eccentric Long, independent powerhouse cultivator. Life Flourishing tier.
 *  Only attends after the player has encountered him. */
export const auctionEccentricLong: AuctionCharacter = {
  name: 'Eccentric Long',
  allegiance: '',
  image: image,
  condition: `${longTrialTwo} == 1`,
  funds: {
    min: 15,
    max: 35,
  },
  maxSpend: 0.95,
  minSpend: 0.1,
  opener: {
    none: [
      'Boring. I had one of those and threw it off a cliff.',
      'No, no. Wrong shape. Wrong colour. Wrong everything.',
      'I already own three and I do not like any of them.',
      'Absolutely not.',
    ],
    low: [
      'Hmm. It reminds me of something I lost in a bet.',
      'Curious. Not good, exactly, but curious.',
      'I suppose I could find a use for it. Or not.',
    ],
    medium: [
      'Oh, now that is interesting! I want to take it apart and see how it works.',
      'I dreamed about something like this last week. Coincidence? Probably not.',
      'I need that. Do not ask me why. I will not tell you.',
    ],
    high: [
      'Ha! There it is! I knew today was a good day to leave the cave!',
      'I would pay double. Triple. I have been looking for this for years.',
      'Everyone else should stop bidding now. You will not win. I promise you that.',
      'This is mine. I decided that before the auctioneer opened their mouth.',
    ],
  },
  bowOut: [
    'Lost interest. It happens. Moving on.',
    'Actually, I just remembered I have one buried somewhere. Probably.',
    'Too expensive and the mood has passed.',
    'You can have it. I will find something stranger.',
  ],
  bid: [
    'I once traded a peak-grade artefact for a rock I liked the shape of. Do you think price concerns me?',
    'I do what I want, when I want. Right now I want this.',
    'You are all so serious about money. I am serious about things that interest me. This interests me.',
    'Keep going. This is the most fun I have had all season.',
    'I will bid until I win or until something shinier appears. Your odds are not good.',
  ],
};
