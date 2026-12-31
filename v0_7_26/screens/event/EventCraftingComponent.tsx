import React from 'react';
import useEventData from './useEventData';
import { characterMap } from '../../data/characters/characters';
import { CharacterRecipesComponent } from '../../components/game/CharacterRecipesComponent';
import { GameDialog } from '../../components/game/GameDialog';
import { advanceEvent } from '../../store/slices/event/eventSlice';
import { RecipeItem } from '../../types';
import { evalExp } from '../../util/evalExpNoFloor';
import { getFullItem } from '../../util/getFullItem';

const EventCraftingComponent: React.FC = () => {
  const { eventData, characters, inventory, flags, dispatch, currentStep } = useEventData();

  if (currentStep?.kind !== 'craftWithCharacter') {
    return null;
  }

  const character = characterMap[currentStep.character];
  const data = characters.characterData[currentStep.character];
  const def = data && character.definitions ? character.definitions[data.defIndex] : undefined;

  const craft =
    def && def.kind !== 'enemy'
      ? def.craftingInteraction?.findLast(
          (e) =>
            evalExp(e.condition, flags) &&
            (!e.locations || e.locations.includes(eventData.gameEvent?.location!)),
        )
      : undefined;

  if (!craft) {
    return null;
  }

  return (
    <GameDialog
      id="event-crafting"
      width="lg"
      onClose={() => {
        dispatch(advanceEvent());
      }}
      removePad
    >
      <CharacterRecipesComponent
        characterName={currentStep.character}
        recipes={inventory.recipes
          .map((e) => getFullItem({ name: e.name }) as RecipeItem)
          .filter((e) => e.kind === 'recipe' && craft.itemKinds.includes(e.baseItem.kind))}
        craftingPower={evalExp(craft.craftingPower, flags)}
        realm={def?.realm ?? 'mundane'}
        realmProgress={def?.realmProgress ?? 'Early'}
      />
    </GameDialog>
  );
};

export default EventCraftingComponent;
