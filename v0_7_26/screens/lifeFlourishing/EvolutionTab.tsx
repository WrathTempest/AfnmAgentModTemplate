import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { useTutorialSurface } from '../../components/tutorial/tutorialContext';
import React, { useCallback, useState } from 'react';
import { Box } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { unlockSpecies } from '../../store/slices/breakthroughSlice';
import { addItem } from '../../store/slices/inventorySlice';
import { tier3 } from '../../data/life/forms/tier3/tier3';
import { apexMenagerie } from '../../data/items/trophies/apexMenagerie';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { EvolutionTreeView } from './EvolutionTreeView';
import { SpeciesDetailsDialog } from './SpeciesDetailsDialog';
import { lifeformMap, lifeforms } from '../../data/life/forms/forms';
import { LifeForm } from '../../types/life';
import { StoredFigment } from '../../types/breakthrough';
import MemoBackgroundImage from '../../components/mui/BackgroundImage';
import { locationMap } from '../../data/locations/locations';
import { worldAspectMap } from '../../data/life/worldAspects';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import ItemComponent from '../../components/game/ItemComponent';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { getFullItem } from '../../util/getFullItem';
import { t } from '../../util/translation';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { mechanics } from '../../mcp/gameMechanics';

const EMPTY_SPECIES: string[] = [];
const EMPTY_FIGMENTS: StoredFigment[] = [];

const ApexMenagerieEarnedDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);
  const trophyItem = { ...getFullItem({ name: apexMenagerie.name }), stacks: 1 };

  return (
    <GameDialog
      id="apex-menagerie-trophy"
      showBackdrop
      width="sm"
      height="50vh"
      title={t('Trophy Earned')}
      closeSfx="BuildingLeave"
      onClose={onClose}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
        <GameTooltip
          provider={() => (
            <ItemTooltip
              item={trophyItem}
              equipped={undefined}
              entity={getPlayerCombatEntity()}
              craftingEntity={getPlayerCraftingEntity()}
              player={player}
            />
          )}
        >
          <Box>
            <ItemComponent item={trophyItem} equipped={false} />
          </Box>
        </GameTooltip>
      </Box>
    </GameDialog>
  );
};

export const EvolutionTab: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const lifeFlourishing = useSelector((state: RootState) => state.breakthrough.lifeFlourishing);
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);
  const inventoryStorage = useSelector((state: RootState) => state.inventory.storage);
  useTutorialSurface(tutorialContexts.lifeEvolution, 0);

  const worldAspectId = lifeFlourishing?.worldAspectId;
  const aspect = worldAspectId ? worldAspectMap[worldAspectId] : undefined;
  const location = aspect ? locationMap[aspect.location] : undefined;

  const unlockedSpecies = lifeFlourishing?.unlockedSpecies ?? EMPTY_SPECIES;
  const storedFigments = lifeFlourishing?.storedFigments ?? EMPTY_FIGMENTS;
  const evokedFigmentId = lifeFlourishing?.evokedFigmentId;
  const currentFigment = evokedFigmentId
    ? (storedFigments.find((f) => f.id === evokedFigmentId) ?? storedFigments[0] ?? null)
    : (storedFigments[0] ?? null);

  const [selectedSpecies, setSelectedSpecies] = useState<LifeForm | null>(null);
  const [speciesIsUnlocked, setSpeciesIsUnlocked] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [showTrophyDialog, setShowTrophyDialog] = useState(false);

  const handleSpeciesClick = useCallback(
    (speciesName: string, isUnlocked: boolean) => {
      const species = lifeformMap[speciesName];
      if (!species) return;
      setSelectedSpecies(species);
      setSpeciesIsUnlocked(isUnlocked);
      setDialogOpen(true);
      playSfx(isUnlocked ? 'Select' : 'Cancel');
    },
    [playSfx],
  );

  const handleUnlock = useCallback(() => {
    if (!selectedSpecies) return;
    dispatch(unlockSpecies(selectedSpecies.species));

    // Trophy: every tier 3 lifeform unlocked.
    const newlyUnlocked = unlockedSpecies.includes(selectedSpecies.species)
      ? unlockedSpecies
      : [...unlockedSpecies, selectedSpecies.species];
    const allTier3Unlocked = tier3.every((form) => newlyUnlocked.includes(form.species));
    const alreadyOwned =
      inventoryItems.some((i) => i.name === apexMenagerie.name) ||
      (inventoryStorage ?? []).some((i) => i.name === apexMenagerie.name);
    if (allTier3Unlocked && !alreadyOwned) {
      dispatch(addItem({ name: apexMenagerie.name, stacks: 1 }));
      playSfx('TakeItem');
      setShowTrophyDialog(true);
    }

    setDialogOpen(false);
  }, [selectedSpecies, dispatch, unlockedSpecies, inventoryItems, inventoryStorage, playSfx]);

  if (!location) {
    return null;
  }

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
      <GameFlowBinding flow={() => {
        const visible = lifeforms.filter((form) => !form.parentSpecies || unlockedSpecies.includes(form.species) || unlockedSpecies.includes(form.parentSpecies));
        return defineGameFlow(z.object({ species: z.string() }).strict(), {
          name: 'inspect_species', description: 'Search revealed species, compare unlock costs and effects, and open the normal species dialog. Unlocking remains subject to its normal cost checks.', priority: 0,
          state: {}, options: visible.map((form) => ({ id: form.species, role: form.role, realm: form.realm, unlocked: unlockedSpecies.includes(form.species), cost: form.unlockCost })),
          optionDetails: (option) => { const form = visible.find((entry) => entry.species === option.id); return form ? { mechanics: mechanics(form) } : {}; },
          plan: ({ species }) => {
            if (!visible.some((form) => form.species === species)) throw new Error('Species not revealed.');
            return { summary: { species }, commit: () => handleSpeciesClick(species, unlockedSpecies.includes(species)) };
          },
        });
      }} />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: 0.1,
          maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 20%, rgba(0,0,0,0.2) 70%)',
        }}
      >
        {/* Aspect background */}
        <MemoBackgroundImage image={location.image} screenEffect={location.screenEffect} />
      </Box>
      <Box sx={{ position: 'absolute', inset: 0 }}>
        <EvolutionTreeView
          unlockedSpecies={unlockedSpecies}
          onSelectSpecies={handleSpeciesClick}
          currentPrimarySpecies={currentFigment?.primarySpecies}
          currentSecondarySpecies={currentFigment?.secondarySpecies}
          selectionMode="view"
        />
      </Box>
      <SpeciesDetailsDialog
        species={selectedSpecies}
        isUnlocked={speciesIsUnlocked}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSetPrimary={undefined}
        onSetSecondary={undefined}
        onUnlock={!speciesIsUnlocked ? handleUnlock : undefined}
        isPrimary={undefined}
        isSecondary={undefined}
      />
      {showTrophyDialog && <ApexMenagerieEarnedDialog onClose={() => setShowTrophyDialog(false)} />}
    </Box>
  );
};
