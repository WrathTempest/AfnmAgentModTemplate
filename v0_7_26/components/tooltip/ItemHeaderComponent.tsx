import { ManualArtwork } from '../game/ManualArtwork';
import { Avatar, Box, Typography } from '@mui/material';
import React, { useMemo } from 'react';
import { craftingTechniqueMap } from '../../data/crafting/allActions';
import { techniqueMap } from '../../data/techniques/techniques';
import { EnchantmentItem, Item } from '../../types/item';
import { Rarity, rarityToColour, rarityToNameOnly } from '../../types/rarity';
import { getEnchantmentDisplayName } from '../../util/getEnchantmentDisplayName';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { getTechniqueBackgroundGradient } from '../../util/getTechniqueBackgroundGradient';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { craftingTechniqueTypeToBg } from '../../types/crafting';
import { AnimatedStars } from './AnimatedStars';
import { harmonyConfigs } from '../../harmony';
import { t } from '../../util/translation';
import { enchantmentMap } from '../../data/enchantment/enchantments';
import { getFullItem } from '../../util/getFullItem';
import type { ItemHeaderComponentProps } from '../../types/components';
import { GlitchText } from '../GlitchText';

interface InventoryHeaderSummary {
  heldCounts: Map<string, number>;
  enchantmentVariants: Map<string, Partial<Record<Rarity, number>>>;
}

const inventoryHeaderSummaries = new WeakMap<
  RootState['inventory']['items'],
  InventoryHeaderSummary
>();

const getInventoryHeaderSummary = (
  items: RootState['inventory']['items'],
): InventoryHeaderSummary => {
  const cached = inventoryHeaderSummaries.get(items);
  if (cached) {
    return cached;
  }

  const summary: InventoryHeaderSummary = {
    heldCounts: new Map(),
    enchantmentVariants: new Map(),
  };

  for (const inventoryItem of items) {
    const stacks = inventoryItem.stacks ?? 1;
    summary.heldCounts.set(
      inventoryItem.name,
      (summary.heldCounts.get(inventoryItem.name) ?? 0) + stacks,
    );

    const fullItem = getFullItem(inventoryItem);
    if (fullItem.kind !== 'enchantment') {
      continue;
    }

    const enchantment = fullItem;
    const suffix = `_${enchantment.rarity}`;
    if (!enchantment.enchantmentKind.endsWith(suffix)) {
      continue;
    }

    const prefix = enchantment.enchantmentKind.slice(0, -suffix.length);
    const variants = summary.enchantmentVariants.get(prefix) ?? {};
    variants[enchantment.rarity] = (variants[enchantment.rarity] ?? 0) + stacks;
    summary.enchantmentVariants.set(prefix, variants);
  }

  inventoryHeaderSummaries.set(items, summary);
  return summary;
};

const getTranslatedItemName = (item: Item): string => {
  if (item.kind === 'enchantment') {
    const enchItem = item;
    const enchantment =
      enchantmentMap[`${enchItem.targetKind}_${enchItem.enchantmentKind}_${enchItem.rarity}`];
    if (enchantment) {
      return t(getEnchantmentDisplayName(enchantment));
    }
  }
  return t(item.displayName ?? item.name);
};

export const ItemHeaderComponent: React.FC<ItemHeaderComponentProps> = ({
  item,
  hideDescription,
}) => {
  // Get the inventory state to check item count
  const inventory = useSelector((state: RootState) => state.inventory);
  const inventorySummary = getInventoryHeaderSummary(inventory.items);
  const glitchPrefix =
    item.kind === 'mystical_key' &&
    (item.contentType === 'glitch' || item.contentType === 'linGlitch')
      ? item.name.match(/^(\S+)\s/)?.[1]
      : undefined;

  const heldCount = inventorySummary.heldCounts.get(item.name) ?? 0;

  // For enchantment items, count all variants of the same enchantment group
  // within the same realm (different rarities) so the player knows how many
  // copies can be combined/upgraded via a spirit core.
  const enchantmentVariantBreakdown = useMemo(() => {
    if (item.kind !== 'enchantment') {
      return null;
    }

    const enchItem = item as EnchantmentItem;
    const suffix = '_' + enchItem.rarity;
    if (!enchItem.enchantmentKind.endsWith(suffix)) {
      return null;
    }

    // Strip the rarity suffix to get the enchantment group prefix
    // (kind is formatted as `<group>_<realm>_<rarity>`)
    const prefix = enchItem.enchantmentKind.slice(0, -suffix.length);

    const counts = inventorySummary.enchantmentVariants.get(prefix) ?? {};

    const entries = Object.entries(counts) as [Rarity, number][];
    if (entries.length === 0) {
      return null;
    }

    const total = entries.reduce((sum, [, count]) => sum + count, 0);
    const breakdown = entries
      .map(([rarity, count]) => `${count} ${t(rarityToNameOnly[rarity], {}, 'rarity')}`)
      .join(', ');

    return { total, breakdown };
  }, [inventorySummary, item]);

  const createItemImage = () => {
    if (item.kind === 'manual') return <ManualArtwork manual={item} />;
    if (item.kind === 'technique') {
      if (item.subKind === 'technique') {
        const technique = techniqueMap[item.technique];
        return (
          <>
            <Box
              style={{
                background: getTechniqueBackgroundGradient(technique),
              }}
              sx={{
                position: "absolute",
                width: "100%",
                height: "100%",
                top: 0,
                left: 0,
                pointerEvents: 'none'
              }} />
            <Box
              style={{
                backgroundImage: `url(${safeUrlEncode(technique.icon)})`,
              }}
              sx={{
                position: "absolute",
                width: "100%",
                height: "100%",
                top: 0,
                left: 0,
                backgroundSize: 'contain',
                pointerEvents: 'none'
              }} />
          </>
        );
      }
    } else if (item.kind === 'action') {
      const technique = craftingTechniqueMap[item.technique];
      return (
        <>
          <Box
            style={{
              background: craftingTechniqueTypeToBg[technique.type],
            }}
            sx={{
              position: "absolute",
              width: "100%",
              height: "100%",
              top: 0,
              left: 0,
              pointerEvents: 'none'
            }} />
          <Box
            style={{
              backgroundImage: `url(${safeUrlEncode(technique.icon)})`,
            }}
            sx={{
              position: "absolute",
              width: "100%",
              height: "100%",
              top: 0,
              left: 0,
              backgroundSize: 'contain',
              pointerEvents: 'none'
            }} />
        </>
      );
    }

    return (
      <Box
        style={{
          backgroundImage: `url(${safeUrlEncode(item.icon)})`,
        }}
        sx={{
          position: "absolute",
          width: "100%",
          height: "100%",
          top: 0,
          left: 0,
          backgroundSize: 'contain',
          pointerEvents: 'none'
        }} />
    );
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column"
      }}>
      <Box sx={{
        display: "flex"
      }}>
        <Avatar
          variant={item.kind === 'manual' ? 'rounded' : 'circular'}
          sx={{
            width: '48px',
            height: '48px',
            mr: 1,
            alignSelf: 'center',
            border: '1px outset gold',
          }}
          style={{
            background: `radial-gradient(circle, ${rarityToColour[item.rarity]} 0%, ${rarityToColour[item.rarity]} 30%,  ${rarityToColour[item.rarity]}22 60%)`,
          }}
        >
          {createItemImage()}
        </Avatar>
        <Typography
          sx={{
            fontSize: "200%",
            fontWeight: 600
          }}>
          {glitchPrefix ? (
            <>
              <GlitchText text={glitchPrefix} /> {getTranslatedItemName(item)}
            </>
          ) : (
            getTranslatedItemName(item)
          )}
        </Typography>
        <Box sx={{
          flexGrow: 1
        }} />
        <AnimatedStars
          starCount={item.harmonyAugment?.quality ?? 0}
          potentialCount={item.hiddenPotential ?? 0}
        />
      </Box>
      {!hideDescription && <TooltipLine>{parseTooltipLine(t(item.description))}</TooltipLine>}
      <Box sx={{
        display: "flex"
      }}>
        <Typography
          sx={{
            my: 1,
            fontSize: "90%"
          }}>
          {t('Held {count}', { count: heldCount })}
        </Typography>
        <Box sx={{
          flexGrow: 1
        }} />
        {item.harmonyAugment &&
          (() => {
            const harmonyConfig = harmonyConfigs[item.harmonyAugment.type];
            const HarmonyIcon = harmonyConfig.icon;
            return (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                  my: 0.5
                }}>
                <HarmonyIcon
                  sx={{
                    fontSize: 18,
                    filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
                  }}
                  style={{
                    color: harmonyConfig.iconColour,
                    stroke: harmonyConfig.iconBorderColour,
                  }}
                />
                <Typography sx={{
                  fontSize: "90%"
                }}>
                  {t('{harmony} Harmony. Quality Tier +{quality}', {
                    harmony: t(harmonyConfigs[item.harmonyAugment.type].name),
                    quality: item.harmonyAugment.quality,
                  })}
                </Typography>
                {item.hiddenPotential !== undefined && item.hiddenPotential !== 0 && (
                  <Typography sx={{
                    fontSize: "90%"
                  }}>
                    {t('/ Potential Tier +{potential}', {
                      potential: item.hiddenPotential,
                    })}
                  </Typography>
                )}
              </Box>
            );
          })()}
      </Box>
      {enchantmentVariantBreakdown && (
        <Typography
          sx={{
            my: 1,
            fontSize: "90%"
          }}>
          {t('Enchantment variants: {total} ({breakdown})', {
            total: enchantmentVariantBreakdown.total,
            breakdown: enchantmentVariantBreakdown.breakdown,
          })}
        </Typography>
      )}
    </Box>
  );
};
