import { AttunementSection } from './AttunementSection';
import { Box, Divider, Typography } from '@mui/material';
import React, { ReactNode } from 'react';
import { MountEnchantment } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { MountEnchantmentTooltip } from './MountEnchantmentTooltip';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine, calculateActualNumber, findMatchingBuff } from './tooltipUtils';
import {
  renderCombatStats,
  renderItemBuffDiff,
  renderEquipmentDropletStats,
  statRowDiff,
  type BuffDiffState,
} from './renderCombatStats';
import { formatNumber } from '../../util/formatNumber';
import { Lock } from '@mui/icons-material';
import { Buff } from '../../types/buff';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { BuffTooltip } from './BuffTooltip';
import { renderCorruption } from './renderCorruption';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { corruptionCounterFlag } from '../../util/applyEquipmentCorruption';
import type { MountTooltipProps } from '../../types/components';

export const MountTooltip: React.FC<MountTooltipProps> = ({
  item,
  player,
  otherItem,
  isAux,
  inLoadout,
  entity,
  alreadyCreated = new Set<string>(),
}) => {
  const buffs: ReactNode[] = [];

  // Only diff against a genuinely different item.
  const other = otherItem && otherItem !== item ? otherItem : undefined;

  const statLines: ReactNode[] = [];

  const speedDiff = statRowDiff(item.speed, other?.speed);
  statLines.push(
    <TooltipLine sx={speedDiff.rowSx}>
      {parseTooltipLine(
        t('Travel Speed: <num>+{value}</num>', {
          value: formatNumber(item.speed),
        }) + speedDiff.diff,
      )}
    </TooltipLine>,
  );

  const charismaVal = item.charisma ?? 0;
  const charismaDiff = statRowDiff(charismaVal, other ? (other.charisma ?? 0) : undefined);
  if (charismaDiff.show) {
    statLines.push(
      <TooltipLine sx={charismaDiff.rowSx}>
        {parseTooltipLine(
          t('Charisma: <num>+{value}</num>', {
            value: formatNumber(charismaVal),
          }) + charismaDiff.diff,
        )}
      </TooltipLine>,
    );
  }

  const masteryVal = item.masteryPoints ?? 0;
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

  const qiVal = item.qiAbsorption ?? 0;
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

  // explorationBonus is stored as a fraction (0.25 = 25%); diff in displayed percentage units.
  const explVal = item.explorationBonus ? Math.floor(item.explorationBonus * 100) : 0;
  const explOther = other
    ? other.explorationBonus
      ? Math.floor(other.explorationBonus * 100)
      : 0
    : undefined;
  const explDiff = statRowDiff(explVal, explOther, true);
  const explorationSpeedLabel = t('Exploration Speed: <num>+{value}%</num>', {
    value: explVal,
  });
  if (explDiff.show) {
    statLines.push(
      <TooltipLine sx={explDiff.rowSx}>
        {parseTooltipLine(explorationSpeedLabel + explDiff.diff)}
      </TooltipLine>,
    );
    buffs.push(
      <GameTooltipBox isAux key="uncommon-exploration-speed">
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography sx={{ fontSize: '200%', fontWeight: 600 }}>
            {t('Exploration Speed')}
          </Typography>
          <TooltipLine>
            {parseTooltipLine(
              t(
                'The speed at which you explore new areas within a location. Higher exploration speed also increases the rate at which rare events are encountered.',
              ),
            )}
          </TooltipLine>
        </Box>
      </GameTooltipBox>,
    );
  }

  renderEquipmentDropletStats(item, statLines, other);
  renderCombatStats(
    item.combatStats ?? {},
    statLines,
    buffs,
    alreadyCreated,
    other ? (other.combatStats ?? {}) : undefined,
  );

  if (entity && (item.buffs?.length || (other && other.buffs?.length))) {
    const ent = entity;
    const variables = getVariablesFromEntity(ent).asRecord();

    const addBuff = (buff: Buff, diffState?: BuffDiffState) => {
      if (!alreadyCreated.has(buff.name)) {
        alreadyCreated.add(buff.name);
        // A wholly added / removed buff colours its whole tooltip; only a buff
        // shared by both mounts looks up its counterpart for inline stat /
        // stack deltas.
        const otherBuff = diffState ? undefined : findMatchingBuff(buff, other?.buffs);
        buffs.push(
          <BuffTooltip
            key={'buff' + buff.name}
            buff={buff}
            entity={ent}
            alreadyCreated={alreadyCreated}
            isAux
            otherBuff={otherBuff}
            diffState={diffState}
          />,
        );
      }
    };

    renderItemBuffDiff(
      item.buffs ?? [],
      other ? (other.buffs ?? []) : undefined,
      statLines,
      'On combat start:',
      (buffStacks) => calculateActualNumber(buffStacks, variables, ent),
      addBuff,
    );
  }

  const corruptionCounter = useSelector((state: RootState) =>
    item.corruption ? (state.gameData.flags?.[corruptionCounterFlag(item.corruption)] ?? 0) : 0,
  );

  if (item.corruption && entity) {
    const addBuff = (buff: Buff) => {
      if (!alreadyCreated.has(buff.name)) {
        alreadyCreated.add(buff.name);
        const otherBuff = findMatchingBuff(buff, other?.buffs);
        buffs.push(
          <BuffTooltip
            key={'buff' + buff.name}
            buff={buff}
            entity={entity}
            alreadyCreated={alreadyCreated}
            isAux
            otherBuff={otherBuff}
          />,
        );
      }
    };
    renderCorruption(item.corruption, corruptionCounter, statLines, addBuff);
  }

  if (item.enchantment) {
    const ench = item.enchantment as MountEnchantment;

    statLines.push(<Divider sx={{ my: 1 }} />);
    statLines.push(<MountEnchantmentTooltip enchantment={ench} />);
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
            <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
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
          <ItemHeaderComponent item={item} />
          {statLines}
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Typography>{t(rarityToName[item.rarity], {}, 'rarity')}</Typography>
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
              {t('Mount', undefined, 'itemKind')}
            </Typography>
          </Box>
          <AttunementSection attunements={item.attunements} item={item} player={player} />
        </Box>
      </GameTooltipBox>
      {buffs}
    </>
  );
};
