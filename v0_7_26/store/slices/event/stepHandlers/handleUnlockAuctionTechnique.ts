import { RootState } from '../../..';
import { UnlockAuctionTechniqueStep } from '../../../../types/event';
import { t } from '../../../../util/translation';
import { auctionAbilityMap } from '../../../../data/auction/abilities/auctionAbilities';

export const handleUnlockAuctionTechnique = (
  state: RootState,
  nextEvent: UnlockAuctionTechniqueStep,
): boolean => {
  // Check if the ability is already unlocked via its flag
  const flagName = nextEvent.ability;
  if (state.gameData.flags && state.gameData.flags[flagName]) {
    console.log(`Auction technique ${flagName} already unlocked.`);
    return true;
  }

  state.gameData.flags = { ...state.gameData.flags };
  state.gameData.flags[flagName] = 1;

  // Get the ability to display its name
  const ability = auctionAbilityMap[flagName];
  const displayName = ability?.name || nextEvent.ability;

  // Add to text history with tooltip support
  state.gameEvent.textHistory.push({
    text: t('You learn <gold>{displayName}</gold>.', { displayName }),
    auctionAbility: ability.name,
    sfx: 'Destiny',
  });

  return false;
};
