import { ChangeCircleOutlined } from '@mui/icons-material';
import { Box, Divider, Typography } from '@mui/material';
import React, { ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { condensedQiElixirMap } from '../../../data/items/elixir/condensedQiElixir';
import type { AppDispatch, RootState } from '../../../store';
import { removeItem } from '../../../store/slices/inventorySlice';
import { updatePlayer, updateCraftingTechnique } from '../../../store/slices/playerSlice';
import { Item } from '../../../types';
import {
  CraftingTechniqueMastery,
  KnownCraftingTechnique,
  KnownCraftingTechniqueMastery,
} from '../../../types';
import { Realm, realms } from '../../../types/realm';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { t } from '../../../util/translation';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameIconButton } from '../../mui/GameIconButton';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { TooltipLine } from '../../tooltip/TooltipLine';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { GameDialog } from '../GameDialog';
import { DrinkElixirRow } from '../DrinkElixirRow';

export interface MasteryPreview<T> {
  realm: Realm;
  masteries: {
    mastery: T;
    known: KnownCraftingTechniqueMastery;
    canSelect: boolean;
  }[];
}

export type CraftingMasteryPreview = MasteryPreview<CraftingTechniqueMastery>;

interface CraftingMasteryPreviewDialogProps {
  preview: CraftingMasteryPreview;
  technique: KnownCraftingTechnique;
  currentMastery?: CraftingTechniqueMastery;
  actualRealm: Realm;
  renderMastery: (m: CraftingTechniqueMastery) => ReactNode;
  onClose: () => void;
}

/**
 * Dialog shown when the player clicks the overwrite icon on a crafting
 * technique mastery slot. The displayed upgrade item is the mastery slot's
 * *own* realm elixir (matching the technique `MasteryPreviewDialog`
 * behaviour), and higher-realm versions of the same elixir are accepted as
 * substitutes so the player can pay with their realm elixir when overwriting
 * a lower-realm slot.
 */
export const CraftingMasteryPreviewDialog: React.FC<CraftingMasteryPreviewDialogProps> = ({
  technique,
  ...props
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const index = realms.indexOf(props.preview.realm) - 1;
  return (
    <MasteryOverwriteDialog
      {...props}
      currentMasteryName={technique.mastery?.[index]?.name}
      onSelect={(known) => {
        const mastery = [...(technique.mastery ?? [])];
        mastery[index] = known;
        dispatch(updateCraftingTechnique({ ...technique, mastery }));
      }}
    />
  );
};

export function MasteryOverwriteDialog<T>({
  preview,
  currentMastery,
  currentMasteryName,
  actualRealm,
  renderMastery,
  onClose,
  onSelect,
}: {
  preview: MasteryPreview<T>;
  currentMastery?: T;
  currentMasteryName?: string;
  actualRealm: Realm;
  renderMastery: (mastery: T) => ReactNode;
  onClose: () => void;
  onSelect: (known: KnownCraftingTechniqueMastery) => void;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);

  const qiCost =
    preview.realm === actualRealm
      ? getBreakthroughQi(player.realm, 'Late')
      : Math.floor(getBreakthroughQi(player.realm, 'Late') * 0.6);

  // The upgrade item displayed in the tooltip is the matching-realm elixir
  // for the mastery slot (NOT the player's current realm). The technique
  // version follows the same pattern via `condensedQiElixirMap[preview.realm]`.
  const upgradeItem: Item | undefined = condensedQiElixirMap[preview.realm];

  // Walk realms ascending from the slot realm and sum held versions of the
  // same elixir template. Higher-realm versions are accepted as substitutes,
  // mirroring the technique `MasteryPreviewDialog` behaviour.
  const previewRealmIndex = realms.indexOf(preview.realm);
  const heldItem = (() => {
    let total = 0;
    for (let i = previewRealmIndex; i < realms.length; i++) {
      const realmElixir = condensedQiElixirMap[realms[i]];
      if (!realmElixir) continue;
      total += inventory.items.find((e) => e.name === realmElixir.name)?.stacks ?? 0;
    }
    return total;
  })();

  const itemCost = preview.realm === actualRealm ? 3 : 1;
  const selectableMasteries = preview.masteries.filter(
    (mastery) => mastery.known.name !== currentMasteryName,
  );

  return (
    <GameDialog
      id="edit-crafting-technique-overwrite-mastery"
      showBackdrop
      onClose={onClose}
      width="md"
      height="70vh"
      removePad
      title={t('Overwrite Mastery')}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          p: 2,
          flexGrow: 1,
          mt: 5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            overflowY: 'auto',
            flexBasis: 0,
            overflowX: 'hidden',
            px: 2,
          }}
        >
          {currentMastery && (
            <>
              <Typography sx={{ textAlign: 'center', fontWeight: 600 }}>{t('Current')}</Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  p: 1,
                  pr: 2,
                  mx: '20px',
                }}
              >
                {renderMastery(currentMastery)}
              </Box>
            </>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', mx: '20px', my: 1 }}>
            <Divider sx={{ flexGrow: 1 }} />
            <Typography sx={{ mx: 2, fontWeight: 600 }}>{t('Options')}</Typography>
            <Divider sx={{ flexGrow: 1 }} />
          </Box>
          {selectableMasteries.map((m, i) => (
            <Box
              key={i}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                p: 1,
                pr: 2,
                position: 'relative',
                mx: '20px',
              }}
            >
              {renderMastery(m.mastery)}
              {upgradeItem && (
                <Box
                  sx={{
                    position: 'absolute',
                    right: 0,
                    top: 0,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    transform: 'translateX(75%)',
                  }}
                >
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <TooltipLine>
                          {parseTooltipLine(
                            m.canSelect
                              ? t(
                                  'Spend <num>{qiCost}</num> <name>Qi</name> and <num>{itemCost}</num> <name>{item}</name> (<num>{heldItem}</num> held) to select this mastery.',
                                  { qiCost, itemCost, item: upgradeItem.name, heldItem },
                                )
                              : t('Requires mastery tier of <name>{tier}</name> to select.', {
                                  tier: m.known.tier,
                                }),
                          )}
                        </TooltipLine>
                      </GameTooltipBox>
                    )}
                  >
                    <Box>
                      <GameIconButton
                        disabled={player.qi < qiCost || heldItem < itemCost || !m.canSelect}
                        onClick={() => {
                          playSfx('Confirm');

                          const newPlayer = { ...player };
                          newPlayer.qi -= qiCost;

                          dispatch(updatePlayer(newPlayer));
                          dispatch(removeItem({ name: upgradeItem.name, stacks: itemCost }));

                          onSelect(m.known);

                          onClose();
                        }}
                      >
                        <ChangeCircleOutlined />
                      </GameIconButton>
                    </Box>
                  </GameTooltip>
                </Box>
              )}
            </Box>
          ))}
        </Box>

        {player.qi < qiCost && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mt: 2,
            }}
          >
            <DrinkElixirRow />
          </Box>
        )}
      </Box>
    </GameDialog>
  );
}
