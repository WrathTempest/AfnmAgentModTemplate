import { AttunementSection } from './AttunementSection';
import { EquipmentSetSection } from './EquipmentSetSection';
import { Box, Divider, Typography } from '@mui/material';
import React, { ReactNode } from 'react';
import { Buff } from '../../types/buff';
import { TalismanEnchantment } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { t } from '../../util/translation';
import { BuffTooltip } from './BuffTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TalismanEnchantmentTooltip } from './TalismanEnchantmentTooltip';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine, calculateActualNumber, findMatchingBuff } from './tooltipUtils';
import { Lock } from '@mui/icons-material';
import {
  renderCombatStats,
  renderItemBuffDiff,
  renderEquipmentDropletStats,
  statRowDiff,
  type BuffDiffState,
} from './renderCombatStats';
import { formatNumber } from '../../util/formatNumber';
import { renderCorruption } from './renderCorruption';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { corruptionCounterFlag } from '../../util/applyEquipmentCorruption';
import type { TalismanTooltipProps } from '../../types/components';

export const TalismanTooltip: React.FC<TalismanTooltipProps> = ({
  talisman,
  player,
  otherItem,
  entity,
  isAux,
  alreadyCreated = new Set<string>(),
  inLoadout,
}) => {
  const variables = getVariablesFromEntity(entity).asRecord();

  // Only diff against a genuinely different item.
  const other = otherItem && otherItem !== talisman ? otherItem : undefined;

  const buffs: ReactNode[] = [];

  const addBuff = (buff: Buff, diffState?: BuffDiffState) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      // A wholly added / removed buff colours its whole tooltip; only a buff
      // shared by both talismans looks up its counterpart for inline stat /
      // stack deltas.
      const otherBuff = diffState ? undefined : findMatchingBuff(buff, other?.buffs);
      buffs.push(
        <BuffTooltip
          key={'buff' + buff.name}
          buff={buff}
          entity={entity}
          alreadyCreated={alreadyCreated}
          isAux
          otherBuff={otherBuff}
          diffState={diffState}
        />,
      );
    }
  };

  const effects: ReactNode[] = [];
  const charismaVal = talisman.charisma ?? 0;
  const charismaDiff = statRowDiff(charismaVal, other ? (other.charisma ?? 0) : undefined);
  if (charismaDiff.show) {
    effects.push(
      <TooltipLine sx={charismaDiff.rowSx}>
        {parseTooltipLine(
          t('Charisma: <num>+{value}</num>', {
            value: formatNumber(charismaVal),
          }) + charismaDiff.diff,
        )}
      </TooltipLine>,
    );
  }

  renderEquipmentDropletStats(talisman, effects, other);
  renderCombatStats(
    talisman.combatStats ?? {},
    effects,
    buffs,
    alreadyCreated,
    other ? (other.combatStats ?? {}) : undefined,
  );
  renderItemBuffDiff(
    talisman.buffs,
    other ? other.buffs : undefined,
    effects,
    'On combat start:',
    (buffStacks) => calculateActualNumber(buffStacks, variables, entity),
    addBuff,
  );

  const corruptionCounter = useSelector((state: RootState) =>
    talisman.corruption
      ? (state.gameData.flags?.[corruptionCounterFlag(talisman.corruption)] ?? 0)
      : 0,
  );
  renderCorruption(talisman.corruption, corruptionCounter, effects, addBuff);

  if (talisman.enchantment) {
    const ench = talisman.enchantment as TalismanEnchantment;

    effects.push(<Divider sx={{ my: 1 }} />);
    effects.push(
      <TalismanEnchantmentTooltip enchantment={ench} entity={entity} addBuff={addBuff} />,
    );
  }

  return (
    <>
      <GameTooltipBox isAux={isAux}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>
              {t(`${realmToName[talisman.realm]} (${realmToTier[talisman.realm]})`)}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            {inLoadout && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  mr: 1,
                }}
              >
                <Lock
                  sx={{
                    color: 'gold',
                    width: '14px',
                    height: '14px',
                    filter: 'drop-shadow(0 0 2px rgba(0, 0, 0, 0.8))',
                  }}
                />
                <Typography sx={{ color: 'gold', fontSize: '90%', fontStyle: 'italic' }}>
                  {t('Used in loadout')}
                </Typography>
              </Box>
            )}
          </Box>
          <ItemHeaderComponent item={talisman} />
          {effects}
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Typography>{t(rarityToName[talisman.rarity], {}, 'rarity')}</Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {t('Talisman', undefined, 'itemKind')}
            </Typography>
          </Box>
          <EquipmentSetSection set={talisman.setBonus} entity={entity} />
          <AttunementSection attunements={talisman.attunements} item={talisman} player={player} />
        </Box>
      </GameTooltipBox>
      {buffs}
    </>
  );
};
