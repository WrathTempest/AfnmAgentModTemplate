import { AttunementSection } from './AttunementSection';
﻿import { Box, Divider, Typography } from '@mui/material';
import React, { ReactNode } from 'react';
import { CraftingEquipmentEnchantment, itemKindToName } from '../../types/item';
import type { Buff } from '../../types/buff';
import type { RootState } from '../../store';
import { useSelector } from 'react-redux';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { BuffTooltip } from './BuffTooltip';
import { CraftingEquipmentEnchantmentTooltip } from './CraftingEquipmentEnchantmentTooltip';
import { calculateActualNumber } from './tooltipUtils';
import { renderCraftingStats, renderUncommonCraftingStatTooltips } from './renderCraftingStats';
import { renderEquipmentDropletStats, renderItemBuffDiff } from './renderCombatStats';
import { renderCorruption } from './renderCorruption';
import { CraftingBuff } from '../../types/craftingBuff';
import { CraftingBuffTooltip } from './CraftingBuffTooltip';
import { getCraftingVariables } from '../../util/craftingUtils';
import { Lock } from '@mui/icons-material';
import { corruptionCounterFlag } from '../../util/applyEquipmentCorruption';
import type { CraftingEquipmentTooltipProps } from '../../types/components';

export const CraftingEquipmentTooltip: React.FC<CraftingEquipmentTooltipProps> = ({
  crafting,
  player,
  combatEntity,
  otherItem,
  isAux,
  entity,
  recipe,
  progressState,
  inLoadout,
  alreadyCreated = new Set(),
}) => {
  // Only diff against a genuinely different item.
  const other = otherItem && otherItem !== crafting ? otherItem : undefined;

  const buffs: ReactNode[] = [];
  const corruptionBuffs: ReactNode[] = [];

  const addBuff = (buff: CraftingBuff) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      // When diffing against another item, pair each buff with its counterpart on
      // that item so the aux tooltip can show inline stat deltas (e.g. a harmony
      // that upgrades the buff shows "+40% (+20%)").
      const otherBuff = other?.buffs?.find((b) => b.buff.name === buff.name)?.buff;
      buffs.push(
        <CraftingBuffTooltip
          key={'buff' + buff.name}
          buff={buff}
          entity={entity}
          recipe={recipe}
          progressState={progressState}
          alreadyCreated={alreadyCreated}
          isAux
          otherBuff={otherBuff}
        />,
      );
    }
  };

  const statLines: ReactNode[] = [];
  renderEquipmentDropletStats(crafting, statLines, other);
  renderCraftingStats(crafting.stats, statLines, other?.stats);
  renderUncommonCraftingStatTooltips(crafting.stats, buffs, alreadyCreated);
  if (other) renderUncommonCraftingStatTooltips(other.stats, buffs, alreadyCreated);

  const variables = getCraftingVariables(entity, recipe, progressState);
  renderItemBuffDiff(
    crafting.buffs ?? [],
    other ? (other.buffs ?? []) : undefined,
    statLines,
    t('On crafting start:'),
    (buffStacks) => calculateActualNumber(buffStacks, variables),
    addBuff,
  );

  const corruptionCounter = useSelector((state: RootState) =>
    crafting.corruption
      ? (state.gameData.flags?.[corruptionCounterFlag(crafting.corruption)] ?? 0)
      : 0,
  );
  const addCorruptionBuff = (buff: Buff) => {
    if (combatEntity && !alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      corruptionBuffs.push(
        <BuffTooltip
          key={'buff' + buff.name}
          buff={buff}
          entity={combatEntity}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };
  renderCorruption(crafting.corruption, corruptionCounter, statLines, addCorruptionBuff, 'craft');

  if (crafting.enchantment) {
    const ench = crafting.enchantment as CraftingEquipmentEnchantment;
    renderUncommonCraftingStatTooltips(ench.stats, buffs, alreadyCreated);

    statLines.push(<Divider sx={{ my: 1 }} />);
    statLines.push(<CraftingEquipmentEnchantmentTooltip enchantment={ench} />);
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
              {t(`${realmToName[crafting.realm]} (${realmToTier[crafting.realm]})`)}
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
          <ItemHeaderComponent item={crafting} />
          {statLines}
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Typography>{t(rarityToName[crafting.rarity], {}, 'rarity')}</Typography>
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
              {t(itemKindToName[crafting.kind], {}, 'itemKind')}
            </Typography>
          </Box>
          <AttunementSection attunements={crafting.attunements} item={crafting} player={player} />
        </Box>
      </GameTooltipBox>
      {buffs}
      {corruptionBuffs}
    </>
  );
};
