import { Box, Divider, Typography } from '@mui/material';
import React, { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { rarityToName } from '../../types/rarity';

import { realms, realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { Translatable } from '../../types/translatable';
import { PillarShardComponent } from '../game/PillarShardComponent';
import { DelveVestigeInlineRows, DelveVestigeAuxBox } from './DelveVestigeTooltipSection';

import type { RootState } from '../../store';
import type { PillarShardTooltipProps } from '../../types/components';

export const PillarShardTooltip: React.FC<PillarShardTooltipProps> = ({
  item,
  isAux,
  variantIndex,
  hideDescription,
}) => {
  const playerRealm = useSelector((state: RootState) => state.player.player.realm);

  const buffs: ReactNode[] = [];
  const hasMultipleVariants = item.variants && item.variants.length > 1;

  // Determine if this shard should display in soul shard mode:
  // - Always for soul shards (shardSubtype === 'soul')
  // - In LF realm, pillar shards render as soul shards EXCEPT sources
  const isSource = !item.inputs && !item.portal;
  const playerIsLowRealm = realms.indexOf(playerRealm) < realms.indexOf('lifeFlourishing');
  const isSoulMode = !playerIsLowRealm || item.realm === 'lifeFlourishing';

  let variantTitle: Translatable | undefined = undefined;
  let icon = item.icon;
  if (
    hasMultipleVariants &&
    variantIndex !== undefined &&
    item.variants &&
    item.variants[variantIndex]?.icon
  ) {
    const variant = item.variants[variantIndex];
    icon = variant.icon;
    variantTitle = variant.displayName ?? variant.title;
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
          </Box>
          <ItemHeaderComponent item={{ ...item, icon }} hideDescription={hideDescription} />
          {/* Pillar-only effects are hidden in soul shard mode. Stability remains
              relevant when the shard is used in a pillar, so keep that penalty visible. */}
          {(!isSoulMode && item.tooltip) || (item.stability !== undefined && item.stability < 0) ? (
            <>
              <Divider sx={{ my: 1 }} />
              {!isSoulMode && item.tooltip && (
                <>
                  <Typography>{t('Effect')}</Typography>
                  <TooltipLine
                    sx={{
                      ml: 1,
                    }}
                  >
                    {parseTooltipLine(t(item.tooltip))}
                  </TooltipLine>
                </>
              )}
              {item.stability !== undefined && item.stability < 0 && (
                <>
                  {(isSoulMode || !item.tooltip) && <Typography>{t('Effect')}</Typography>}
                  <TooltipLine sx={{ ml: 1 }}>
                    {parseTooltipLine(
                      t('Reduces pillar stability by <num>{value}</num>.', {
                        value: Math.abs(item.stability),
                      }),
                    )}
                  </TooltipLine>
                </>
              )}
            </>
          ) : null}
          {isSoulMode &&
            !!item.inputs &&
            !item.output &&
            !item.portal &&
            (playerIsLowRealm ? (
              <>
                <Divider sx={{ my: 2 }} />
                <TooltipLine
                  sx={{
                    my: 2,
                  }}
                >
                  {t('???', {}, 'unknown')}
                </TooltipLine>
              </>
            ) : (
              <DelveVestigeInlineRows item={item} />
            ))}
          {isSoulMode && playerIsLowRealm && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography
                sx={{
                  my: 2,
                }}
              >
                {t('May only be placed in a broken soul pillar')}
              </Typography>
            </>
          )}
          {/* Variant — hidden in soul mode (only portals keep variants in soul mode) */}
          {variantTitle && (!isSoulMode || !!item.portal) && (
            <>
              <Divider sx={{ my: 1 }} />
              <Typography>{t('Selected Variant')}</Typography>
              <TooltipLine
                sx={{
                  ml: 1,
                }}
              >
                {parseTooltipLine(t('<name>{name}</name>', { name: variantTitle }))}
              </TooltipLine>
            </>
          )}
          {item.maxInstances && !isSoulMode && (
            <>
              <Divider sx={{ my: 1 }} />
              <Typography>{t('Placement Limit')}</Typography>
              <TooltipLine
                sx={{
                  ml: 1,
                }}
              >
                {parseTooltipLine(
                  t(
                    'Can place up to <num>{max}</num> [[{max} | 1 : instance | instances]] on the pillar',
                    {
                      max: item.maxInstances,
                    },
                  ),
                )}
              </TooltipLine>
            </>
          )}
          <Divider sx={{ my: 1 }} />
          <Box
            sx={{
              height: '150px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'radial-gradient(rgba(0,0,0,0.8), transparent 75%)',
            }}
          >
            <Box
              sx={{
                position: 'relative',
              }}
            >
              <PillarShardComponent
                shard={item}
                size={50}
                rotation={0}
                renderArrows={true}
                activated={true}
                lifted={false}
                variant={variantIndex}
              />
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              mt: 2,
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
              {isSource
                ? t('Source Pillar Shard')
                : isSoulMode
                  ? t('Soul Shard', undefined, 'itemKind')
                  : t('Pillar Shard', {}, 'itemKind')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>

      {isSoulMode && !!item.inputs && !item.output && !item.portal && (
        <DelveVestigeAuxBox item={item} />
      )}

      <GameTooltipBox isAux>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Typography
            sx={{
              fontSize: '200%',
              fontWeight: 600,
            }}
          >
            {t('Qither')}
          </Typography>
          <TooltipLine>
            {parseTooltipLine(
              t(
                '<n>Qither</n> is an esoteric energy emitted by rare <name>qitheric sources</name> and used to activate certain <name>Pillar Shards</name>. The <name>Qither Beam</name> can never exceed a power of <num>9</num>.',
              ),
            )}
          </TooltipLine>
        </Box>
      </GameTooltipBox>
      {buffs}
    </>
  );
};
