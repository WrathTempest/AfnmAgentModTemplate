import { useContext } from 'react';
import { PlayerEntitiesContext } from '../contexts/playerEntities/createPlayerEntitiesContext';

export const usePlayerCraftingEntities = () => {
  const context = useContext(PlayerEntitiesContext);
  if (!context) throw new Error('PlayerEntitiesProvider is missing');
  return context;
};
