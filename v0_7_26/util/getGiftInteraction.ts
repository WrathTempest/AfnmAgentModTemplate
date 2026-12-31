import {
  CharacterState,
  CompanionCharacterDefinition,
  GiftCharacterInteraction,
} from '../types/character';
import { evalExp } from './evalExpNoFloor';

export const getGiftInteraction = (
  def: CompanionCharacterDefinition,
  data: CharacterState,
  location: string,
  flags: Record<string, number>,
): GiftCharacterInteraction | undefined => {
  if (!def.giftInteraction) {
    return undefined;
  }

  let giftInteraction: GiftCharacterInteraction | undefined = undefined;

  const gifted = data.giftedKeys ?? [];
  for (const interaction of def.giftInteraction) {
    if (
      evalExp(interaction.condition, flags) &&
      (!interaction.locations || interaction.locations.includes(location)) &&
      !gifted.includes(interaction.key)
    ) {
      giftInteraction = interaction;
      break;
    }
  }

  return giftInteraction;
};
