import { Box } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import ItemComponent from '../../components/game/ItemComponent';
import type { Item, PlayerEntity } from '../../types';
import type { BreakthroughState } from '../../types/breakthrough';
import { PinButton } from '../../components/mui/PinButton';
import { PremiumItemWrapper } from './PremiumItemWrapper';

export interface SelectedItemSlotProps {
  item: Item;
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  onChangeItem: () => void;
  /** When omitted, the pin button is hidden (e.g. retarget, which is not pinnable). */
  isPinned?: boolean;
  onTogglePin?: () => void;
  tooltipPin?: string;
  tooltipUnpin?: string;
  shadowColor: string;
}

export const SelectedItemSlot: React.FC<SelectedItemSlotProps> = ({ item, player, onChangeItem, isPinned, onTogglePin, tooltipPin, tooltipUnpin, shadowColor }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  return ((
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}
  >
    <GameTooltip
      key={
        item.name +
        item.enchantment?.kind +
        (item.harmonyAugment?.type ?? '') +
        (item.harmonyAugment?.quality ?? 0) +
        (item.hiddenPotential ?? 0)
      }
      provider={() => (
        <ItemTooltip
          item={item}
          equipped={undefined}
          entity={getPlayerCombatEntity()}
          craftingEntity={getPlayerCraftingEntity()}
          player={player}
        />
      )}
    >
      <Box
        role="button"
        tabIndex={0}
        style={{
          boxShadow: `0 0 1px 2px ${shadowColor}`,
        }}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignSelf: 'center',
          pointerEvents: 'all',
          cursor: 'pointer',
        }}
      >
        <PremiumItemWrapper>
          <ItemComponent item={{ ...item, stacks: 0 }} equipped={false} onClick={onChangeItem} />
        </PremiumItemWrapper>
      </Box>
    </GameTooltip>
    {onTogglePin && (
      <PinButton
        isPinned={isPinned ?? false}
        onToggle={onTogglePin}
        tooltipPin={tooltipPin ?? ''}
        tooltipUnpin={tooltipUnpin ?? ''}
      />
    )}
  </Box>
));
};
