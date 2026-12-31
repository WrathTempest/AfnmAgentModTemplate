import { AuctionCharacterData, AuctionItem } from '../types/auction';

export const getItemDesire = (character: AuctionCharacterData, item: AuctionItem): number => {
  if (!item) {
    return 0;
  }

  const fundsMaxPrice = character.character.maxSpend * character.remainingFunds;
  const desireMaxPrice = item.fullPrice * 4;

  const _minPrice = character.character.minSpend * character.remainingFunds;

  const willPay = Math.max(1, Math.min(fundsMaxPrice, desireMaxPrice));
  const costFactor = 1 - item.currentPrice / willPay;

  let rawDesire = costFactor * 175;

  let finalDesire = Math.max(0, rawDesire - character.bidDesirePenalty);
  finalDesire -= character.abilityDesirePenalty;

  return finalDesire;
};
