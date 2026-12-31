import { useState, type ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { ItemPicker } from '../../components/game/ItemPicker';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { applyBloomAltar } from '../../store/bloomAltarAction';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import {
  bloomAltarNextUse,
  buildBloomImbuedItem,
  canBloomImbue,
  bloomCleansingAltarNextUse,
  buildBloomCleansedItem,
  canBloomCleanse,
} from '../../util/bloomAltar';
import { getFullItem } from '../../util/getFullItem';
import { t } from '../../util/translation';
import type { Item, ItemDesc } from '../../types/item';
import { collectEquippedItems } from '../../screens/reforge/equippedItemUtils';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { BuffTooltip } from '../tooltip/BuffTooltip';
import { renderCorruption } from '../tooltip/renderCorruption';
import { bloomCorruption } from '../../data/mine/yuMai/bloomCorruption';
import { corruptionCounterFlag } from '../../util/applyEquipmentCorruption';
import ItemComponent from './ItemComponent';
import { ArrowForward } from '@mui/icons-material';
import { BloomAltarCorruption } from './BloomAltarCorruption';

const isEligibleAltarItem = (item: Item) =>
  canBloomImbue(item) &&
  ((item.hiddenPotential ?? 0) >= 1 || (item.harmonyAugment?.quality ?? 0) >= 1);

export function BloomAltarDialog({
  onClose,
  cleansing = false,
}: {
  onClose: () => void;
  cleansing?: boolean;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const calendar = useSelector((state: RootState) => state.calendar);
  const flags = useSelector((state: RootState) => state.gameData.flags);
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const [selected, setSelected] = useState<Item>();
  const [isEquipped, setIsEquipped] = useState(false);
  const [completed, setCompleted] = useState<ItemDesc>();
  const [animating, setAnimating] = useState(false);
  const isEligible = cleansing ? canBloomCleanse : isEligibleAltarItem;
  const dialogId = cleansing ? 'bloom-cleansing-altar' : 'bloom-altar';
  const remaining = Math.max(
    0,
    (flags[cleansing ? bloomCleansingAltarNextUse : bloomAltarNextUse] ?? 0) -
      (calendar.year * 12 + calendar.month),
  );
  const strength = Math.round(Math.max(0, Math.min(1, 1 - remaining / 12)) * 100);
  const result =
    selected && (cleansing ? buildBloomCleansedItem(selected) : buildBloomImbuedItem(selected));
  const equipped = collectEquippedItems(player, isEligible, (item) => {
    setSelected(item);
    setIsEquipped(true);
  });
  return (
    <GameDialog
      id={dialogId}
      width="lg"
      onClose={onClose}
      title={
        cleansing
          ? t('Bloom Cleansing Altar', undefined, 'buildingType')
          : t('Bloom Altar', undefined, 'buildingType')
      }
    >
      <GameTooltip
        provider={() => {
          const lines: ReactNode[] = [];
          const buffs: ReactNode[] = [];
          renderCorruption(
            bloomCorruption,
            flags[corruptionCounterFlag(bloomCorruption)] ?? 0,
            lines,
            (buff) =>
              buffs.push(
                <BuffTooltip key={buff.name} buff={buff} entity={getPlayerCombatEntity()} isAux />,
              ),
          );
          return (
            <>
              <GameTooltipBox>{lines}</GameTooltipBox>
              {buffs}
            </>
          );
        }}
      >
        <Typography tabIndex={0} sx={{ mt: 2, textAlign: 'center', fontSize: '130%' }}>
          {parseTooltipLine(
            cleansing
              ? t(
                  'Remove <name>Bloom Corruption</name> from an item at a cost of <num>5</num> quality. Requires at least <num>5</num> quality.',
                )
              : t(
                  'Select an uncorrupted item to increase its quality by <num>5</num> and give it <name>Bloom Corruption</name>.',
                ),
          )}
        </Typography>
      </GameTooltip>
      <Typography sx={{ textAlign: 'center', fontSize: '120%', mb: 2, opacity: 0.8 }}>
        {parseTooltipLine(
          remaining > 0
            ? t(
                'Altar strength: <num>{strength}%</num> ({months} [[{months} | 1 : month | months]] remaining)',
                {
                  strength,
                  months: remaining,
                },
              )
            : t('Altar strength: <num>{strength}%</num>', { strength }),
        )}
      </Typography>
      <ItemPicker
        isValid={isEligible}
        isDisabled={() => remaining > 0}
        disabledTooltip={t('The altar is recovering.')}
        onClick={(item) => {
          setSelected(item);
          setIsEquipped(false);
        }}
        noValidMessage={
          cleansing
            ? t('No Bloom-corrupted items with at least 5 quality available.')
            : t('No uncorrupted equipment available.')
        }
        additionalItems={
          equipped.length ? [{ categoryName: t('Equipped'), items: equipped }] : undefined
        }
      />
      {animating && selected && completed && (
        <BloomAltarCorruption
          cleansing={cleansing}
          before={selected}
          after={getFullItem(completed)}
          onComplete={() => {
            setAnimating(false);
            setSelected(undefined);
            setCompleted(undefined);
          }}
        />
      )}
      {selected && result && !animating && (
        <GameDialog
          id={`${dialogId}-confirm`}
          title={t('Confirm treatment')}
          width="sm"
          height="300px"
          onClose={() => {
            setSelected(undefined);
            setAnimating(false);
          }}
        >
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
            }}
          >
            <GameTooltip
              provider={() => (
                <ItemTooltip
                  item={selected}
                  equipped={undefined}
                  entity={getPlayerCombatEntity()}
                  craftingEntity={getPlayerCraftingEntity()}
                  player={player}
                />
              )}
            >
              <Box>
                <ItemComponent item={{ ...selected, stacks: 0 }} equipped={false} />
              </Box>
            </GameTooltip>
            <ArrowForward sx={{ fontSize: 36, color: '#e8d4a0' }} />
            <GameTooltip
              provider={() => (
                <ItemTooltip
                  item={getFullItem(result)}
                  equipped={undefined}
                  compareItem={selected}
                  entity={getPlayerCombatEntity()}
                  craftingEntity={getPlayerCraftingEntity()}
                  player={player}
                />
              )}
            >
              <Box>
                <ItemComponent item={{ ...getFullItem(result), stacks: 0 }} equipped={false} />
              </Box>
            </GameTooltip>
          </Box>
          <Box sx={{ flexShrink: 0, display: 'flex', justifyContent: 'center', py: 2 }}>
            <GameButton
              disabled={remaining > 0}
              fancyBorder
              onClick={() => {
                const treated = dispatch(
                  applyBloomAltar(selected, isEquipped, cleansing ? 'cleanse' : 'imbue'),
                );
                if (treated) {
                  setCompleted(treated);
                  setAnimating(true);
                }
              }}
            >
              {t('Confirm')}
            </GameButton>
          </Box>
        </GameDialog>
      )}
    </GameDialog>
  );
}
