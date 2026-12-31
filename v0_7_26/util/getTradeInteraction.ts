import {
  CompanionCharacterDefinition,
  NeutralCharacterDefinition,
  TradeCharacterInteraction,
} from '../types';
import { evalExp } from './evalExpNoFloor';

export const getTradeInteraction = (
  def: NeutralCharacterDefinition | CompanionCharacterDefinition,
  location: string,
  flags: Record<string, number>,
): TradeCharacterInteraction | undefined => {
  if (!def.tradeInteraction) {
    return undefined;
  }

  let tradeInteraction: TradeCharacterInteraction | undefined = undefined;

  for (const interaction of def.tradeInteraction) {
    if (
      evalExp(interaction.condition, flags) &&
      (!interaction.locations || interaction.locations.includes(location))
    ) {
      tradeInteraction = interaction;
      break;
    }
  }

  return tradeInteraction;
};
