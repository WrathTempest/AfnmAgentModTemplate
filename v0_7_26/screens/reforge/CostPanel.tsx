import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import { SouthRounded } from '@mui/icons-material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import ItemComponent from '../../components/game/ItemComponent';
import { GameButton } from '../../components/mui/GameButton';
import { CostNode } from './CostNode';
import type { Item } from '../../types/item';
import type { PlayerEntity } from '../../types';
import type { BreakthroughState } from '../../types/breakthrough';
import type { InventoryItemState } from '../../types/reduxState';
import { toRgba } from './reforgeAccent';
import { ReactNode } from 'react';

interface CostPanelProps {
  costItems: Item[];
  resultItem: Item;
  /** The base item being upgraded/reforged; the result preview always diffs against it. */
  baseItem: Item;
  inventory: { items: InventoryItemState[]; storage: InventoryItemState[] };
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  onConfirm: () => void;
  confirmLabel: string;
  /** RGB components used to derive the box-shadow accent on the result preview and button. */
  accentRgb: [number, number, number];
  actionPreviewComponent?: ReactNode;
}

export const CostPanel: React.FC<CostPanelProps> = ({
  costItems,
  resultItem,
  baseItem,
  inventory,
  player,
  breakthrough,
  onConfirm,
  confirmLabel,
  accentRgb,
  actionPreviewComponent,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const canAfford = costItems.every((cost) => {
    const invHeld = inventory.items.find((e) => e.name === cost.name)?.stacks ?? 0;
    const storageHeld = inventory.storage.find((e) => e.name === cost.name)?.stacks ?? 0;
    return invHeld + storageHeld >= (cost.stacks ?? 0);
  });

  return (
    <Box>
      {costItems.map((cost, index) => (
        <CostNode
          key={index}
          cost={cost}
          count={cost.stacks ?? 0}
          index={index}
          inventory={inventory}
          player={player}
          breakthrough={breakthrough}
          accentRgb={accentRgb}
        />
      ))}
      <Box
        sx={{
          top: 160,
          left: -23,
          alignSelf: 'center',
          display: 'flex',
          pointerEvents: 'none',
          flexDirection: 'column',
          justifyContent: 'center',
          position: 'absolute',
        }}
      >
        <Box
          sx={{
            position: 'relative',
          }}
        >
          <SouthRounded
            sx={{
              fontSize: '45px',
              color: '#e8d4a0',
              transform: 'translateY(10%)',
            }}
          />
          {actionPreviewComponent}
        </Box>
      </Box>
      <Box
        style={{
          boxShadow: `0 0 1px 2px ${toRgba(accentRgb, 1)}`,
        }}
        sx={{
          position: 'absolute',
          top: 220,
          left: -37,
          alignSelf: 'center',
          pointerEvents: 'all',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <GameTooltip
          key={
            resultItem.name +
            resultItem.enchantment?.kind +
            (resultItem.harmonyAugment?.type ?? '') +
            (resultItem.harmonyAugment?.quality ?? 0) +
            (resultItem.hiddenPotential ?? 0)
          }
          provider={() => (
            <ItemTooltip
              item={resultItem}
              equipped={undefined}
              compareItem={baseItem}
              entity={getPlayerCombatEntity()}
              craftingEntity={getPlayerCraftingEntity()}
              player={player}
            />
          )}
        >
          <Box>
            <ItemComponent item={{ ...resultItem, stacks: 0 }} equipped={false} />
          </Box>
        </GameTooltip>
      </Box>
      <GameButton
        onClick={onConfirm}
        disabled={!canAfford}
        fancyBorder
        sx={{
          width: '100px',
          height: '75px',
          alignSelf: 'center',
          pointerEvents: 'all',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          position: 'absolute',
          top: 310,
          left: -50,
          boxShadow: 'var(--afnm-costpanel-10-0)',
        }}
        style={cssVariableStyle({
          '--afnm-costpanel-10-0': `0 0 1px 2px ${toRgba(accentRgb, 0.5)}`,
        })}
      >
        <Typography
          style={{
            opacity: canAfford ? 1 : 0.5,
          }}
          sx={{ color: 'white', textAlign: 'center', lineHeight: '20px' }}
        >
          {confirmLabel}
        </Typography>
      </GameButton>
    </Box>
  );
};
