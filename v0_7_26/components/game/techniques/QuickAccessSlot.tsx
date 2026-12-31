import { Typography, Box, Divider, Popover } from '@mui/material';
import { useState, useRef, ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { healingPillMap } from '../../../data/items/pills/combatPills/healingPill';
import type { RootState } from '../../../store';
import { Item, realms, realmToName, realmToTier } from '../../../types';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import { getFullItem } from '../../../util/getFullItem';
import { getItemBorderCol } from '../../../util/getItemBorderCol';
import { getAvailableQuickAccessItems } from '../../../util/quickAccessPicker';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import ItemComponent from '../ItemComponent';
import { t } from '../../../util/translation';

interface QuickAccessSlotProps {
  item: string | undefined;
  equipped: (string | undefined)[];
  onChange?: (newItem: string | undefined) => void;
  isCrafting?: boolean;
  slotType?: 'quick-access' | 'auto-use';
}

export const QuickAccessSlot: React.FC<QuickAccessSlotProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();

  const inventory = useSelector((state: RootState) => state.inventory);
  const player = useSelector((state: RootState) => state.player.player);
  const playerState = getPlayerCombatEntity();

  const [showPicker, setShowPicker] = useState<boolean>(false);
  const ref = useRef(null);

  const slotType = props.slotType || 'quick-access';
  const slotLabel = slotType === 'auto-use' ? t('auto-use') : t('quick access');

  const createEmptySlot = (onClick: () => void) => {
    return (
      <GameTooltip
        key="empty"
        provider={() => (
          <GameTooltipBox>
            <Typography sx={{
              fontSize: "120%"
            }}>
              {t('Empty {slotLabel} slot', { slotLabel: slotLabel })}
            </Typography>
          </GameTooltipBox>
        )}
      >
        <Box
          role="button"
          onClick={onClick}
          onMouseEnter={() => {
            playSfx('Hover');
          }}
          style={{
            border: '5px outset ' + getItemBorderCol('pill'),
          }}
          sx={{
            width: "50px",
            height: "50px",
            position: "relative",
            mt: 1,
            ml: 1,
            cursor: 'pointer',
            background: 'rgb(50,50,50)',

            '&:hover': {
              background: 'rgb(70,70,70)',
            }
          }}>
          <Box
            component="img"
            src={healingPillMap.bodyForging.icon}
            sx={{
              position: "absolute",
              width: "100%",
              height: "100%",
              top: 0,
              left: 0,
              opacity: 0.3,
              pointerEvents: 'none',
              filter: 'grayscale(100%)'
            }} />
        </Box>
      </GameTooltip>
    );
  };

  const item = props.item ? getFullItem({ name: props.item }) : undefined;
  const createSlot = () => {
    if (!item) {
      return createEmptySlot(() => {
        setShowPicker(true);
        playSfx('OpenEquip');
      });
    } else {
      const existing = inventory.items.find((e) => e.name === item.name);
      item.stacks = existing?.stacks ?? 0;

      return (
        <GameTooltip
          key={item.name}
          provider={() => (
            <ItemTooltip
              item={item}
              equipped={undefined}
              entity={playerState}
              craftingEntity={getPlayerCraftingEntity()}
              player={player}
            />
          )}
        >
          <Box
            sx={{
              ml: 1,
              mt: 1
            }}>
            <ItemComponent
              item={item}
              equipped={false}
              onClick={
                props.onChange
                  ? () => {
                      setShowPicker(true);
                      playSfx('OpenEquip');
                    }
                  : undefined
              }
              size="50px"
              showIfZero
            />
          </Box>
        </GameTooltip>
      );
    }
  };

  const isValidItemType = (e: Item) => {
    if (props.isCrafting) {
      return (e.kind === 'pill' && e.pillKind === 'crafting') || e.kind === 'reagent';
    } else {
      return (
        e.kind === 'concoction' ||
        (e.kind === 'pill' && e.pillKind === 'combat') ||
        e.kind === 'consumable'
      );
    }
  };

  const getEquipPicker = () => {
    if (!showPicker) {
      return null;
    }

    const items = getAvailableQuickAccessItems(inventory.items, props.equipped, isValidItemType);

    const output: ReactNode[] = [];

    for (let i = realms.length - 1; i >= 0; i--) {
      const realm = realms[i];

      const realmItems = items
        .filter((e) => e.realm === realm)
        .sort((a, b) => a.name.localeCompare(b.name));

      if (realmItems.length === 0) {
        continue;
      }

      output.push(
        <Box
          key={realm}
          sx={{
            display: "flex",
            mt: 1
          }}>
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
          <Typography sx={{
            fontSize: "120%"
          }}>
            {t(`${realmToName[realm]} (${realmToTier[realm]})`)}
          </Typography>
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
        </Box>,
      );

      output.push(
        <Box
          key={realm + 'items'}
          sx={{
            display: "flex",
            flexWrap: "wrap",
            mr: 1,
            mb: 1
          }}>
          {realmItems.map((e) => (
            <GameTooltip
              key={
                e.name +
                e.enchantment?.kind +
                (e.harmonyAugment?.type ?? '') +
                (e.harmonyAugment?.quality ?? 0)
              }
              provider={() => (
                <ItemTooltip
                  item={e}
                  equipped={item}
                  entity={playerState}
                  craftingEntity={getPlayerCraftingEntity()}
                  player={player}
                />
              )}
            >
              <Box
                sx={{
                  mt: 1,
                  ml: 1
                }}>
                <ItemComponent
                  item={e}
                  equipped={false}
                  onClick={() => {
                    setShowPicker(false);
                    props.onChange?.(e.name);
                  }}
                  size="50px"
                />
              </Box>
            </GameTooltip>
          ))}
        </Box>,
      );
    }

    if (item) {
      output.push(
        <Box
          key="unequip"
          sx={{
            display: "flex",
            mt: 1
          }}>
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
          <Typography sx={{
            fontSize: "120%"
          }}>{t('Remove')}</Typography>
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
        </Box>,
      );

      output.push(
        <Box
          sx={{
            mr: 1,
            mb: 1
          }}>
          {createEmptySlot(() => {
            setShowPicker(false);
            props.onChange?.(undefined);
          })}
        </Box>,
      );
    }

    if (output.length === 0) {
      output.push(
        <Typography
          sx={{
            fontSize: "120%",
            m: 2
          }}>
          <i>{t('Nothing to slot')}</i>
        </Typography>,
      );
    }

    return (
      <Popover
        anchorEl={ref.current}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        open={true}
        onClose={() => setShowPicker(false)}
        sx={{ userSelect: 'none' }}
      >
        {output}
      </Popover>
    );
  };

  return (
    <>
      <Box ref={ref}>{createSlot()}</Box>
      {getEquipPicker()}
    </>
  );
};
