import { ChangeCircleOutlined } from '@mui/icons-material';
import { Box, Divider, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { condensedQiElixirMap } from '../../../data/items/elixir/condensedQiElixir';
import { chromaticCrystalsMap, crystalsMap } from '../../../data/items/technique/crystal';
import type { AppDispatch, RootState } from '../../../store';
import { removeItem, removeItemBatch } from '../../../store/slices/inventorySlice';
import { updatePlayer, updateTechnique } from '../../../store/slices/playerSlice';
import { Item } from '../../../types';
import { Realm, realms } from '../../../types/realm';
import { InventoryItemState } from '../../../types/reduxState';
import {
  KnownTechnique,
  KnownTechniqueMastery,
  Technique,
  TechniqueMastery,
} from '../../../types/technique';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getTechniqueTypes, isOriginTechnique } from '../../../util/techniqueTypes';
import { t } from '../../../util/translation';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameIconButton } from '../../mui/GameIconButton';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { TooltipLine } from '../../tooltip/TooltipLine';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { GameDialog } from '../GameDialog';
import { DrinkElixirRow } from '../DrinkElixirRow';

export interface MasteryPreview {
  realm: Realm;
  masteries: {
    mastery: TechniqueMastery;
    known: KnownTechniqueMastery;
    canSelect: boolean;
  }[];
}

interface MasteryPreviewDialogProps {
  preview: MasteryPreview;
  technique: KnownTechnique;
  actual: Technique;
  actualRealm: Realm;
  renderMastery: (m: TechniqueMastery) => ReactNode;
  onClose: () => void;
}

const masteryRowSx = {
  display: 'flex',
  flexDirection: 'column',
  p: 1,
  pr: 2,
  mx: '20px',
};

export const MasteryPreviewDialog: React.FC<MasteryPreviewDialogProps> = ({
  preview,
  technique,
  actual,
  actualRealm,
  renderMastery,
  onClose,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);

  const qiCost =
    preview.realm === actualRealm
      ? getBreakthroughQi(player.realm, 'Late')
      : Math.floor(getBreakthroughQi(player.realm, 'Late') * 0.6);

  const actualPrimaryType = Array.isArray(actual.type) ? actual.type[0] : actual.type;
  const actualTypes = getTechniqueTypes(actual);
  const actualIsOrigin = isOriginTechnique(actual);
  const actualIsNeutral = actualTypes.includes('none');

  // Determine which kind of upgrade item the technique uses (chromatic crystal,
  // condensed qi elixir, or a normal element crystal). Higher-realm versions
  // of the same item are accepted as substitutes so the player can spend V
  // crystals while still in CF, etc. Chromatic techniques additionally accept
  // element crystals matching their primary or secondary element. Chromatic
  // crystals only exist for tiers IV through VI, so without this fallback the
  // tier I to III mastery overwrites would be unreachable for any chromatic
  // technique.
  type UpgradeCategory = 'chromatic' | 'condensedQi' | 'normal';
  const upgradeCategory: UpgradeCategory =
    !actualIsOrigin && !actualIsNeutral && actualTypes.length >= 2
      ? 'chromatic'
      : actualIsOrigin || actualIsNeutral || actualPrimaryType === 'none'
        ? 'condensedQi'
        : 'normal';

  const previewRealmIndex = realms.indexOf(preview.realm);
  const masteryIndex = previewRealmIndex - 1;
  const currentMastery = actual.mastery?.[masteryIndex];
  const currentMasteryName = technique.mastery?.[masteryIndex]?.name;
  const selectableMasteries = preview.masteries.filter(
    (mastery) => mastery.known.name !== currentMasteryName,
  );

  // The matching-realm templates for each accepted upgrade material, used
  // for the displayed item name in the tooltip. For chromatic techniques
  // the chromatic crystal is listed first so it is preferred for display.
  const previewTemplates = ((): Item[] => {
    if (upgradeCategory === 'chromatic') {
      const items: Item[] = [];
      const chromatic = chromaticCrystalsMap[preview.realm];
      if (chromatic) items.push(chromatic);
      const primary = crystalsMap[preview.realm]?.[actualPrimaryType];
      if (primary) items.push(primary);
      for (let i = 1; i < actualTypes.length; i++) {
        const secondary = crystalsMap[preview.realm]?.[actualTypes[i]];
        if (secondary) items.push(secondary);
      }
      return items;
    }
    if (upgradeCategory === 'condensedQi') {
      const elixir = condensedQiElixirMap[preview.realm];
      return elixir ? [elixir] : [];
    }
    const crystal = crystalsMap[preview.realm]?.[actualPrimaryType];
    return crystal ? [crystal] : [];
  })();

  // Walk realms ascending from the slot realm and record the highest-realm
  // version of each accepted template the player holds. Higher-realm versions
  // of the same item type are accepted as substitutes so the player can spend
  // V crystals while still in CF, etc. Chromatic techniques additionally
  // accept the element crystal for each of their types as a fallback: tier
  // I-III overwrites are otherwise unreachable because chromatic crystals
  // only exist for tiers IV through VI, and the fallback requires the player
  // to spend BOTH element crystals (one of each type) per overwrite.
  type HeldKind = 'chromatic' | 'primaryElement' | 'secondaryElement' | 'other';
  type HeldEntry = { item: Item; stacks: number; kind: HeldKind };
  const heldEntries: HeldEntry[] = [];
  const seen = new Set<string>();
  for (let i = previewRealmIndex; i < realms.length; i++) {
    const realm = realms[i];
    const candidates: { item: Item; kind: HeldKind }[] = [];
    if (upgradeCategory === 'chromatic') {
      const chromatic = chromaticCrystalsMap[realm];
      if (chromatic) candidates.push({ item: chromatic, kind: 'chromatic' });
      const primary = crystalsMap[realm]?.[actualPrimaryType];
      if (primary) candidates.push({ item: primary, kind: 'primaryElement' });
      for (let i = 1; i < actualTypes.length; i++) {
        const secondary = crystalsMap[realm]?.[actualTypes[i]];
        if (secondary) candidates.push({ item: secondary, kind: 'secondaryElement' });
      }
    } else if (upgradeCategory === 'condensedQi') {
      const elixir = condensedQiElixirMap[realm];
      if (elixir) candidates.push({ item: elixir, kind: 'other' });
    } else {
      const crystal = crystalsMap[realm]?.[actualPrimaryType];
      if (crystal) candidates.push({ item: crystal, kind: 'other' });
    }

    for (const c of candidates) {
      if (seen.has(c.item.name)) continue;
      seen.add(c.item.name);
      const invItem = inventory.items.find((e) => e.name === c.item.name);
      if (invItem && invItem.stacks > 0) {
        heldEntries.push({ item: c.item, stacks: invItem.stacks, kind: c.kind });
      }
    }
  }

  // Sum each category of held upgrade item so the chromatic path and the
  // element-fallback path can be evaluated independently.
  const chromaticHeld = heldEntries
    .filter((e) => e.kind === 'chromatic')
    .reduce((sum, e) => sum + e.stacks, 0);
  const primaryElementHeld = heldEntries
    .filter((e) => e.kind === 'primaryElement')
    .reduce((sum, e) => sum + e.stacks, 0);
  const secondaryElementHeld = heldEntries
    .filter((e) => e.kind === 'secondaryElement')
    .reduce((sum, e) => sum + e.stacks, 0);
  const otherHeld = heldEntries
    .filter((e) => e.kind === 'other')
    .reduce((sum, e) => sum + e.stacks, 0);

  // Prefer the matching-realm chromatic crystal for the displayed item name
  // so the tooltip still reads "Technique Crystal IV (Chromatic)" even when
  // the player holds no IV crystals. Fall back to the lowest-realm held item
  // if there is no matching-realm template for the slot.
  const upgradeItem: Item | undefined = previewTemplates[0] ?? heldEntries[0]?.item;
  const primaryElementItem = heldEntries.find((e) => e.kind === 'primaryElement')?.item;
  const secondaryElementItem = heldEntries.find((e) => e.kind === 'secondaryElement')?.item;

  // Cost model. The chromatic path costs `chromaticCost` chromatic crystals
  // (3 at the actual realm slot, 1 at higher-realm slots). The element
  // fallback costs `elementCost` element crystals (1 primary + 1 secondary)
  // and is only available when both element types are held. Tier I-III
  // chromatic mastery overwrites can therefore be performed using the
  // element-crystal fallback alone.
  const chromaticCost = preview.realm === actualRealm ? 3 : 1;
  const elementCost = 2;
  const chromaticPayable = chromaticHeld >= chromaticCost;
  const elementPayable =
    upgradeCategory === 'chromatic' && primaryElementHeld >= 1 && secondaryElementHeld >= 1;
  const usingElements = upgradeCategory === 'chromatic' && !chromaticPayable;
  const itemCost = usingElements ? elementCost : chromaticCost;
  // The "held" total displayed in the tooltip must reflect the upgrade path
  // that will actually be charged. For chromatic upgrades without a held
  // chromatic crystal we fall back to the two element crystals; for the
  // single-element path (normal element crystal or condensed qi elixir) the
  // held total lives in `otherHeld`, not `chromaticHeld`. Without this branch
  // non-chromatic upgrades would always display "0 held".
  const heldItem = usingElements
    ? primaryElementHeld + secondaryElementHeld
    : upgradeCategory === 'chromatic'
      ? chromaticHeld
      : otherHeld;

  // Items to actually consume on click. For the chromatic path, take the
  // lowest-realm chromatic crystals up to chromaticCost. For the element
  // fallback, take one primary and one secondary element crystal.
  const itemsToRemove: InventoryItemState[] = (() => {
    if (usingElements) {
      const primaryEntry = heldEntries.find((e) => e.kind === 'primaryElement');
      const secondaryEntry = heldEntries.find((e) => e.kind === 'secondaryElement');
      const out: InventoryItemState[] = [];
      if (primaryEntry) out.push({ name: primaryEntry.item.name, stacks: 1 });
      if (secondaryEntry) out.push({ name: secondaryEntry.item.name, stacks: 1 });
      return out;
    }
    let remaining = itemCost;
    const out: InventoryItemState[] = [];
    for (const entry of heldEntries) {
      if (remaining <= 0) break;
      if (entry.kind === 'primaryElement' || entry.kind === 'secondaryElement') continue;
      const take = Math.min(remaining, entry.stacks);
      out.push({ name: entry.item.name, stacks: take });
      remaining -= take;
    }
    return out;
  })();

  const canOverwrite =
    upgradeCategory === 'chromatic'
      ? chromaticPayable || elementPayable
      : otherHeld >= chromaticCost;

  return (
    <GameDialog
      id="edit-technique-overwrite-mastery"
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
              <Box sx={masteryRowSx}>{renderMastery(currentMastery)}</Box>
            </>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', mx: '20px', my: 1 }}>
            <Divider sx={{ flexGrow: 1 }} />
            <Typography sx={{ mx: 2, fontWeight: 600 }}>{t('Options')}</Typography>
            <Divider sx={{ flexGrow: 1 }} />
          </Box>
          {selectableMasteries.map((m, i) => (
            <Box key={i} sx={{ ...masteryRowSx, position: 'relative' }}>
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
                    provider={() => {
                      if (!m.canSelect) {
                        return (
                          <GameTooltipBox>
                            <TooltipLine>
                              {parseTooltipLine(
                                t('Requires mastery tier of <name>{tier}</name> to select.', {
                                  tier: m.known.tier,
                                }),
                              )}
                            </TooltipLine>
                          </GameTooltipBox>
                        );
                      }
                      const tooltipText =
                        usingElements && primaryElementItem && secondaryElementItem
                          ? t(
                              'Spend <num>{qiCost}</num> <name>Qi</name> and <num>1</num> <name>{item1}</name> + <num>1</num> <name>{item2}</name> (<num>{heldItem}</num> held) to select this mastery.',
                              {
                                qiCost,
                                item1: primaryElementItem.displayName ?? primaryElementItem.name,
                                item2:
                                  secondaryElementItem.displayName ?? secondaryElementItem.name,
                                heldItem,
                              },
                            )
                          : t(
                              'Spend <num>{qiCost}</num> <name>Qi</name> and <num>{itemCost}</num> <name>{item}</name> (<num>{heldItem}</num> held) to select this mastery.',
                              {
                                qiCost,
                                itemCost,
                                item: upgradeItem?.displayName ?? upgradeItem?.name ?? '',
                                heldItem,
                              },
                            );
                      return (
                        <GameTooltipBox>
                          <TooltipLine>{parseTooltipLine(tooltipText)}</TooltipLine>
                          {upgradeCategory === 'chromatic' && (
                            <TooltipLine>
                              {t(
                                'Without a chromatic crystal, both element crystals (one of each type) are required.',
                              )}
                            </TooltipLine>
                          )}
                          {upgradeCategory !== 'chromatic' && heldEntries.length > 1 && (
                            <TooltipLine>{t('Higher-realm versions are accepted.')}</TooltipLine>
                          )}
                        </GameTooltipBox>
                      );
                    }}
                  >
                    <Box>
                      <GameIconButton
                        disabled={!canOverwrite || player.qi < qiCost || !m.canSelect}
                        onClick={() => {
                          playSfx('Confirm');

                          const newPlayer = { ...player };
                          newPlayer.qi -= qiCost;

                          dispatch(updatePlayer(newPlayer));

                          if (itemsToRemove.length > 1) {
                            dispatch(removeItemBatch(itemsToRemove));
                          } else if (itemsToRemove.length === 1) {
                            dispatch(removeItem(itemsToRemove[0]));
                          }

                          const updatedMastery = [...technique.mastery!];
                          updatedMastery[realms.indexOf(preview.realm) - 1] = m.known;

                          dispatch(updateTechnique({ ...technique, mastery: updatedMastery }));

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
};
