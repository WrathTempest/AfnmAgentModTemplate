import { AuctionCharacterProfile } from '../../../types/auction';
import { auctionInnerDiscipleProfile } from './innerDisciple';

/** Auction behaviour and budget for an actual core disciple selected from SectState. */
export const auctionCoreDiscipleProfile: AuctionCharacterProfile = {
  ...auctionInnerDiscipleProfile,
  rank: 'coreDisciple',
};
