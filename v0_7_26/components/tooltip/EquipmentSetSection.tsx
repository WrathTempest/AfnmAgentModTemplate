import { Box, Divider, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import type { EquipmentSetBonus } from '../../types/item';
import type { CombatEntity } from '../../types/entity';
import { insertNumericPlaceholders, t } from '../../util/translation';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { getFullItem } from '../../util/getFullItem';
import { getEquipmentSetPieceCount } from '../../util/getEquipmentSetPieceCount';
import { getBuffStatsTooltipString } from '../../util/getBuffStatsTooltipString';
import { getBuffTooltipString } from '../../util/getBuffTooltipString';
import { TooltipLine } from './TooltipLine';
import { extractNumericPlaceholders, parseTooltipLine } from './tooltipUtils';

export const EquipmentSetSection = ({
  set,
  entity,
}: {
  set: EquipmentSetBonus | undefined;
  entity: CombatEntity;
}) => {
  const player = useSelector((state: RootState) => state.player.player);
  if (!set) return null;
  const equippedItems = [
    ...(player.clothing ? [getFullItem(player.clothing)] : []),
    ...player.talismans.flatMap((item) => (item ? [getFullItem(item)] : [])),
    ...player.artefacts.flatMap((item) => (item ? [getFullItem(item)] : [])),
  ];
  const pieces = [...new Set(set.requiredItems)];
  const count = getEquipmentSetPieceCount(set, equippedItems);
  const variables = getVariablesFromEntity(entity).asRecord();
  return (
    <Box sx={{ mt: 1 }}>
      <Divider sx={{ mb: 1 }} />
      <Typography>
        {t('{name} {count} / {total}:', { name: t(set.name), count, total: pieces.length })}
      </Typography>
      {[...set.bonuses]
        .sort((a, b) => a.pieces - b.pieces)
        .map((bonus) => {
          const stats = getBuffStatsTooltipString(bonus.buff, { variables, realm: entity.realm });
          const effects = getBuffTooltipString(bonus.buff, { entity }).tooltip;
          const statDescription =
            stats?.tooltip ||
            stats?.statLines
              .map((line) => {
                const { template, values } = extractNumericPlaceholders(line);
                return insertNumericPlaceholders(t(template), values);
              })
              .join(', ');
          const description = [statDescription, effects].filter(Boolean).join(' ');
          return (
            <TooltipLine key={bonus.pieces} sx={{ opacity: count >= bonus.pieces ? 1 : 0.55 }}>
              {parseTooltipLine(
                t('({pieces}) {effects}', { pieces: bonus.pieces, effects: description }),
              )}
            </TooltipLine>
          );
        })}
    </Box>
  );
};
