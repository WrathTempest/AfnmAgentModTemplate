import { inlineCssLength } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { getFullItem } from '../../util/getFullItem';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import ItemComponent from '../../components/game/ItemComponent';
import { itemMap } from '../../data/items/items';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import type { ItemDesc, PlayerEntity } from '../../types';
import type { InventoryItemState } from '../../types/reduxState';
import type { BreakthroughState } from '../../types/breakthrough';
import { toRgba } from './reforgeAccent';

const nodePositions: { top: number; left: number }[] = [
  { top: -90, left: -240 },
  { top: -90, left: 170 },
  { top: 180, left: -240 },
  { top: 180, left: 170 },
  { top: -160, left: -36 },
];

interface CostNodeProps {
  cost: ItemDesc;
  count: number;
  index: number;
  inventory: { items: InventoryItemState[]; storage: InventoryItemState[] };
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  accentRgb: [number, number, number];
}

export const CostNode: React.FC<CostNodeProps> = ({ cost, count, index, inventory, player, accentRgb }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const { top, left } = nodePositions[index];
  const invHeld = inventory.items.find((e) => e.name === cost.name)?.stacks ?? 0;
  const storageHeld = inventory.storage.find((e) => e.name === cost.name)?.stacks ?? 0;
  const held = invHeld + storageHeld;

  return (
    <GameTooltip
      provider={() => (
        <ItemTooltip
          item={getFullItem(cost)}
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
          top: inlineCssLength(top),
          left: inlineCssLength(left),
        }}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '75px',
          height: '75px',
          alignSelf: 'center',
          pointerEvents: 'all',
          justifyContent: 'center',
          position: 'absolute',
        }}
      >
        <Box
          style={{
            boxShadow: `0 0 1px 2px ${toRgba(accentRgb, 1)}`,
          }}
          sx={{
            position: 'relative',
          }}
        >
          <ItemComponent item={itemMap[cost.name]} equipped={false} disabled={held < count} />
          <Box
            style={{
              color: held < count ? 'red' : 'lime',
            }}
            sx={{
              position: 'absolute',
              bottom: 0,
              right: 10,
              fontSize: 20,
              fontWeight: 'bold',
            }}
          >
            {parseTooltipLine(
              `<span style ="textShadow: -1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;">${held ? held : 0}/${count}</span>`,
            )}
          </Box>
        </Box>
      </Box>
    </GameTooltip>
  );
};
