import { GameLocation } from '../../../types/location';

import bg from '../../../assets/screens/auction/background.png';
import { chenmaiAuctionName } from '../locationNames';

export const chenmaiAuction: GameLocation = {
  name: chenmaiAuctionName,
  battleArena: 'receptionHall',
  description:
    'The most prestigious auction house in Shen Henda City. With a reputation for only selling the rarest and most valuable of items, and with a carefully trained retinue of enforcers and attendants that ensure order is maintained throughout each auction, it is THE place attend whenever their annual action opens. Every noble house has tried to form a tie to the Chenmai Auction, but all have failed as the Chenmai skilfully manoeuvre through the unstable political landscape always managing to stay independent.',
  image: bg,
  icon: 'none',
  screenEffect: 'dust',
  music: 'Shenhenda',
  ambience: 'AuctionHall',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};
