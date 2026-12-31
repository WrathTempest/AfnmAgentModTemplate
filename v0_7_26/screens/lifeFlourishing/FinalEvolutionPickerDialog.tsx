import React, { useCallback, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { lifeforms, lifeformMap } from '../../data/life/forms/forms';
import { LifeForm } from '../../types/life';
import { t } from '../../util/translation';
import { EvolutionTreeView, EvolutionTreePickerMode } from './EvolutionTreeView';
import { SpeciesDetailsDialog } from './SpeciesDetailsDialog';

interface FinalEvolutionPickerDialogProps {
  role: 'primary' | 'secondary';
  unlockedSpecies: string[];
  currentSelection?: string;
  /** The opposite slot's selection - can't pick the same species in both slots. */
  oppositeSelection?: string;
  onClose: () => void;
  onSelect: (speciesName: string) => void;
}

/**
 * Build a parent -> children map for evolution chains.
 */
function buildChildrenMap(): Map<string, string[]> {
  const map = new Map<string, string[]>();
  lifeforms.forEach((form) => {
    if (!form.parentSpecies) return;
    if (!map.has(form.parentSpecies)) map.set(form.parentSpecies, []);
    map.get(form.parentSpecies)!.push(form.species);
  });
  return map;
}

export const FinalEvolutionPickerDialog: React.FC<FinalEvolutionPickerDialogProps> = ({
  role,
  unlockedSpecies,
  currentSelection,
  oppositeSelection,
  onClose,
  onSelect,
}) => {
  const playSfx = usePlaySfx();
  const [detailsSpecies, setDetailsSpecies] = useState<LifeForm | null>(null);

  const childrenMap = useMemo(() => buildChildrenMap(), []);
  const unlockedSet = useMemo(() => new Set(unlockedSpecies), [unlockedSpecies]);

  // Terminals = unlocked species with no unlocked children. Anything
  // further down their chain is what the player has actually pushed to
  // and can therefore pick. Ancestors stay visible-but-disabled for
  // context. The opposite slot's selection is also blocked.
  const isTerminal = useCallback(
    (species: string): boolean => {
      if (!unlockedSet.has(species)) return false;
      const children = childrenMap.get(species) ?? [];
      return children.every((child) => !unlockedSet.has(child));
    },
    [childrenMap, unlockedSet],
  );

  const pickerMode = useMemo<EvolutionTreePickerMode>(
    () => ({
      isSelectable: (species) => isTerminal(species) && species !== oppositeSelection,
    }),
    [isTerminal, oppositeSelection],
  );

  const handleTreeClick = useCallback(
    (speciesName: string) => {
      const species = lifeformMap[speciesName];
      if (!species) return;
      playSfx('Select');
      setDetailsSpecies(species);
    },
    [playSfx],
  );

  const handleConfirm = useCallback(() => {
    if (!detailsSpecies) return;
    onSelect(detailsSpecies.species);
    setDetailsSpecies(null);
    onClose();
  }, [detailsSpecies, onSelect, onClose]);

  return (
    <>
      <GameDialog
        id={`final-evolution-picker-${role}`}
        onClose={onClose}
        width="lg"
        height="85vh"
        showBackdrop
        title={
          role === 'primary' ? t('Choose Primary Evolution') : t('Choose Secondary Evolution')
        }
      >
        <Box sx={{ position: 'relative', flex: 1, minHeight: 0, width: '100%' }}>
          <EvolutionTreeView
            unlockedSpecies={unlockedSpecies}
            onSelectSpecies={handleTreeClick}
            currentPrimarySpecies={role === 'primary' ? currentSelection : undefined}
            currentSecondarySpecies={role === 'secondary' ? currentSelection : undefined}
            selectionMode={role}
            pickerMode={pickerMode}
          />
        </Box>
      </GameDialog>

      <SpeciesDetailsDialog
        species={detailsSpecies}
        companionSpecies={oppositeSelection}
        isUnlocked
        open={!!detailsSpecies}
        onClose={() => setDetailsSpecies(null)}
        onSetPrimary={role === 'primary' ? handleConfirm : undefined}
        onSetSecondary={role === 'secondary' ? handleConfirm : undefined}
        isPrimary={role === 'primary' && detailsSpecies?.species === currentSelection}
        isSecondary={role === 'secondary' && detailsSpecies?.species === currentSelection}
      />
    </>
  );
};
