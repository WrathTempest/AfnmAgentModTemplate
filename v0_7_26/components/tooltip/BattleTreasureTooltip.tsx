import { Box, Typography } from '@mui/material';
import type { BattleTreasureItem } from '../../types/item';
import { itemKindToName } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TooltipLine } from './TooltipLine';
import { applyMainTooltipDiff, parseTooltipLine } from './tooltipUtils';
import { getBattleTreasureTooltipString } from '../../battle/tooltipTemplates';
import { t } from '../../util/translation';

export function BattleTreasureTooltip({
  item,
  compareItem,
  isAux,
}: {
  item: BattleTreasureItem;
  compareItem?: BattleTreasureItem;
  isAux?: boolean;
}) {
  const tooltip = getBattleTreasureTooltipString(item);
  const otherTooltip =
    compareItem?.name === item.name ? getBattleTreasureTooltipString(compareItem) : undefined;
  const tooltipWithDiff = otherTooltip ? applyMainTooltipDiff(tooltip, otherTooltip) : tooltip;
  return (
    <GameTooltipBox isAux={isAux}>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        {item.realm !== 'any' && (
          <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
        )}
        <ItemHeaderComponent item={item} />
        {tooltipWithDiff && (
          <TooltipLine sx={{ mt: 1 }}>{parseTooltipLine(tooltipWithDiff)}</TooltipLine>
        )}
        <Box sx={{ display: 'flex', mt: 1 }}>
          <Typography>{t(rarityToName[item.rarity], {}, 'rarity')}</Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Typography sx={{ ml: 1 }}>{t(itemKindToName[item.kind], {}, 'itemKind')}</Typography>
        </Box>
      </Box>
    </GameTooltipBox>
  );
}
