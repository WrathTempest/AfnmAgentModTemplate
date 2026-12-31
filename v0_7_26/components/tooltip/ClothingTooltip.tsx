import { AttunementSection } from './AttunementSection';
import { EquipmentSetSection } from './EquipmentSetSection';
import { Box, Divider, Typography } from '@mui/material';
import React, { ReactNode } from 'react';
import { ClothingEnchantment } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { TooltipLine } from './TooltipLine';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { ClothingEnchantmentTooltip } from './ClothingEnchantmentTooltip';
import {
  renderCombatStats,
  statRowDiff,
  renderItemBuffDiff,
  renderEquipmentDropletStats,
  type BuffDiffState,
} from './renderCombatStats';
import { Buff } from '../../types/buff';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { BuffTooltip } from './BuffTooltip';
import { parseTooltipLine, calculateActualNumber, findMatchingBuff } from './tooltipUtils';
import { renderCorruption } from './renderCorruption';
import { formatNumber } from '../../util/formatNumber';
import { Lock } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { corruptionCounterFlag } from '../../util/applyEquipmentCorruption';
import type { ClothingTooltipProps } from '../../types/components';

export const ClothingTooltip: React.FC<ClothingTooltipProps> = ({
  clothing,
  player,
  otherItem,
  entity,
  isAux,
  alreadyCreated = new Set<string>(),
  inLoadout,
}) => {
  // Only diff against a genuinely different item.
  const other = otherItem && otherItem !== clothing ? otherItem : undefined;

  const statLines: ReactNode[] = [];

  const charismaDiff = statRowDiff(clothing.charisma, other?.charisma);
  statLines.push(
    <TooltipLine sx={charismaDiff.rowSx}>
      {parseTooltipLine(
        (clothing.charisma < 0
          ? t('Charisma: <num>{value}</num>', {
              value: formatNumber(clothing.charisma),
            })
          : t('Charisma: <num>+{value}</num>', {
              value: formatNumber(clothing.charisma),
            })) + charismaDiff.diff,
      )}
    </TooltipLine>,
  );

  const companionScaling = clothing.companionCharismaScaling ?? 0;
  const companionScalingDiff = statRowDiff(
    companionScaling,
    other ? (other.companionCharismaScaling ?? 0) : undefined,
    true,
  );
  if (companionScalingDiff.show) {
    statLines.push(
      <TooltipLine sx={companionScalingDiff.rowSx}>
        {parseTooltipLine(
          t('Charisma scaling of companion effects: <num>+{value}%</num>', {
            value: formatNumber(companionScaling),
          }) + companionScalingDiff.diff,
        )}
      </TooltipLine>,
    );
  }

  const masteryVal = clothing.masteryPoints ?? 0;
  const masteryDiff = statRowDiff(masteryVal, other ? (other.masteryPoints ?? 0) : undefined);
  if (masteryDiff.show) {
    statLines.push(
      <TooltipLine sx={masteryDiff.rowSx}>
        {parseTooltipLine(
          t('Mastery Points: <num>+{value}</num>', {
            value: formatNumber(masteryVal),
          }) + masteryDiff.diff,
        )}
      </TooltipLine>,
    );
  }

  const qiVal = clothing.qiAbsorption ?? 0;
  const qiDiff = statRowDiff(qiVal, other ? (other.qiAbsorption ?? 0) : undefined);
  if (qiDiff.show) {
    statLines.push(
      <TooltipLine sx={qiDiff.rowSx}>
        {parseTooltipLine(
          t('Qi Absorption: <num>+{value}</num>', {
            value: formatNumber(qiVal),
          }) + qiDiff.diff,
        )}
      </TooltipLine>,
    );
  }

  const buffs: ReactNode[] = [];

  renderEquipmentDropletStats(clothing, statLines, other);
  renderCombatStats(clothing.stats, statLines, buffs, alreadyCreated, other?.stats);

  const addBuff = (buff: Buff, diffState?: BuffDiffState) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      // A wholly added / removed buff colours its whole tooltip; only a buff
      // shared by both items looks up its counterpart for inline stat / stack
      // deltas.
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

  const variables = getVariablesFromEntity(entity).asRecord();
  renderItemBuffDiff(
    clothing.buffs ?? [],
    other ? (other.buffs ?? []) : undefined,
    statLines,
    'On combat start:',
    (buffStacks) => calculateActualNumber(buffStacks, variables, entity),
    addBuff,
  );

  const corruptionCounter = useSelector((state: RootState) =>
    clothing.corruption
      ? (state.gameData.flags?.[corruptionCounterFlag(clothing.corruption)] ?? 0)
      : 0,
  );
  renderCorruption(clothing.corruption, corruptionCounter, statLines, addBuff);

  if (clothing.enchantment) {
    const ench = clothing.enchantment as ClothingEnchantment;

    statLines.push(<Divider sx={{ my: 1 }} />);
    statLines.push(
      <ClothingEnchantmentTooltip
        enchantment={ench}
        entity={entity}
        addBuff={addBuff}
        alreadyCreated={alreadyCreated}
      />,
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
              {t(`${realmToName[clothing.realm]} (${realmToTier[clothing.realm]})`)}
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
          <ItemHeaderComponent item={clothing} />
          {statLines}
          <Box
            sx={{
              display: 'flex',
              mt: 2,
            }}
          >
            <Typography>{t(rarityToName[clothing.rarity], {}, 'rarity')}</Typography>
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
              {t('Clothing', {}, 'itemKind')}
            </Typography>
          </Box>
          <EquipmentSetSection set={clothing.setBonus} entity={entity} />
          <AttunementSection attunements={clothing.attunements} item={clothing} player={player} />
        </Box>
      </GameTooltipBox>
      {buffs}
    </>
  );
};
