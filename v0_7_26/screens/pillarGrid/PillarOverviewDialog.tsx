import React from 'react';
import { applyBreakthroughDynamicStats } from '../../util/applyBreakthroughDynamicStats';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { BreakthroughPreviewDialog } from '../../components/dialog/BreakthroughPreviewDialog';
import { breakthroughMap } from '../../data/breakthroughs/breakthroughs';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';



interface PillarOverviewDialogProps {
  onClose: () => void;
}

export const PillarOverviewDialog: React.FC<PillarOverviewDialogProps> = ({ onClose }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const pillarBreakthroughs = breakthroughMap['pillarCreation'];
  const selectedBreakthrough = pillarBreakthroughs[0]; // Get the pillar creation breakthrough

  // Combine base + dynamic stats the same way CultivationChamberScreen does.
  const actualBreakthrough = applyBreakthroughDynamicStats(selectedBreakthrough, {
    player,
    combatEntity: getPlayerCombatEntity(),
    craftingEntity: getPlayerCraftingEntity(),
    breakthrough,
  });

  return (
    <BreakthroughPreviewDialog
      onClose={onClose}
      breakthrough={selectedBreakthrough}
      actualBreakthrough={actualBreakthrough}
    >
      {/* No button for pillar overview */}
      <></>
    </BreakthroughPreviewDialog>
  );
};
