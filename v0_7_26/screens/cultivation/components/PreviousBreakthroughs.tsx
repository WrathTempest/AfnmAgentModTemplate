import { Box, Typography } from '@mui/material';
import React, { useState } from 'react';
import { applyBreakthroughDynamicStats } from '../../../util/applyBreakthroughDynamicStats';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { Realm, realms, realmToName, realmToTier } from '../../../types/realm';
import { createGoldenCrosshatchPreset } from '../../../util/crosshatchPatterns';
import { t } from '../../../util/translation';
import { BreakthroughPreviewDialog } from '../../../components/dialog/BreakthroughPreviewDialog';
import { BreakthroughBase, Breakthrough } from '../../../types/breakthrough';
import { breakthroughMap } from '../../../data/breakthroughs/breakthroughs';
import { usePlayerCombatEntities } from '../../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../../components/hooks/usePlayerCraftingEntities';



interface PreviousBreakthroughsProps {
  currentRealm: Realm;
}

export const PreviousBreakthroughs: React.FC<PreviousBreakthroughsProps> = ({ currentRealm }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player.player);
  const [viewingRealm, setViewingRealm] = useState<Realm | undefined>(undefined);

  const realmIndex = realms.indexOf(currentRealm);

  const combatEntity = getPlayerCombatEntity();
  const craftingEntity = getPlayerCraftingEntity();

  // Resolve the breakthrough to display when viewing a previous realm.
  // Looks up the live definition from breakthroughMap by name, applies dynamicStats if present,
  // and falls back to the stored data (name/description/physicalStats/socialStats) if not found.
  const resolveBreakthroughForDialog = (
    realm: Realm,
    stored: BreakthroughBase,
  ): { base: Breakthrough; actual: Breakthrough } | undefined => {
    const liveBreakthrough: Breakthrough | undefined = breakthroughMap[realm]?.find(
      (b) => b.name === stored.name,
    );

    if (!liveBreakthrough) {
      // Fall back: wrap the stored data as a minimal Breakthrough so BreakthroughPreviewDialog
      // can render the effects it has (physicalStats/socialStats).
      const fallback: Breakthrough = {
        ...stored,
        requirements: [],
        totalRequirements: 0,
        getNumDone: () => 0,
      };
      return { base: fallback, actual: fallback };
    }

    const actual = applyBreakthroughDynamicStats(liveBreakthrough, {
      player,
      combatEntity,
      craftingEntity,
      breakthrough,
    });
    return { base: liveBreakthrough, actual };
  };

  const viewingData = viewingRealm !== undefined ? breakthrough.previous[viewingRealm] : undefined;
  const resolvedDialog =
    viewingRealm !== undefined && viewingData !== undefined
      ? resolveBreakthroughForDialog(viewingRealm, viewingData)
      : undefined;

  return (
    <>
      {resolvedDialog && viewingRealm !== undefined && (
        <BreakthroughPreviewDialog
          onClose={() => setViewingRealm(undefined)}
          breakthrough={resolvedDialog.base}
          actualBreakthrough={resolvedDialog.actual}
          realmOverride={viewingRealm}
          viewOnly
        >
          {/* No action button (view only) */}
          <></>
        </BreakthroughPreviewDialog>
      )}
      <Box
        data-controller-region="previous-breakthroughs"
        data-controller-axis="vertical"
        sx={{
          display: 'flex',
          flexDirection: 'column-reverse',
          zIndex: 3,
          pointerEvents: 'none',
        }}
      >
        {realms.slice(0, realmIndex + 2).map((e, i) => {
          let textCol = 'white';
          let borderCol = 'rgba(40, 40, 40, 0.8)';
          let showCrosshatching = false;
          let showCurrentGlow = false;
          const previousBreakthroughData = i < realmIndex ? breakthrough.previous[e] : undefined;
          const isClickable = !!previousBreakthroughData;

          if (i < realmIndex) {
            textCol = 'goldenrod';
            borderCol = 'gold';
            showCrosshatching = true;
          } else if (i === realmIndex) {
            textCol = 'white';
            borderCol = 'gold';
            showCurrentGlow = true;
          } else if (i === realmIndex + 1) {
            textCol = 'rgba(200, 200, 200, 0.9)';
            borderCol = 'rgba(100, 100, 100, 0.7)';
          } else {
            textCol = 'darkgrey';
            borderCol = 'rgba(20, 20, 20, 0.6)';
          }

          return (
            <Box
              role={isClickable ? 'button' : undefined}
              tabIndex={isClickable ? 0 : undefined}
              key={i}
              onClick={isClickable ? () => setViewingRealm(e) : undefined}
              data-hover-enabled={isClickable ? 'true' : 'false'}
              style={{
                border: `2px solid ${borderCol}`,
                cursor: isClickable ? 'pointer' : undefined,
                transition: isClickable ? 'filter 0.15s ease' : undefined,
                boxShadow: showCurrentGlow
                  ? '0 0 15px rgba(255, 215, 0, 0.5), inset 0 0 15px rgba(255, 215, 0, 0.1)'
                  : undefined,
                animation: showCurrentGlow ? 'currentRealmGlow 3s ease-in-out infinite' : undefined,
              }}
              sx={{
                px: 2,
                pointerEvents: isClickable ? 'auto' : 'none',
                py: 1,
                mt: 0.5,
                display: 'flex',
                flexDirection: 'column',
                background: 'rgb(10,10,10)',
                borderRadius: '5px',
                position: 'relative',
                overflow: 'hidden',

                '&:where([data-hover-enabled="true"]):hover': {
                  filter: 'brightness(1.3)',
                },

                '@keyframes currentRealmGlow': {
                  '0%': {
                    boxShadow:
                      '0 0 15px rgba(255, 215, 0, 0.5), inset 0 0 15px rgba(255, 215, 0, 0.1)',
                    borderColor: 'gold',
                  },
                  '50%': {
                    boxShadow:
                      '0 0 25px rgba(255, 215, 0, 0.8), inset 0 0 25px rgba(255, 215, 0, 0.2)',
                    borderColor: '#ffef94',
                  },
                  '100%': {
                    boxShadow:
                      '0 0 15px rgba(255, 215, 0, 0.5), inset 0 0 15px rgba(255, 215, 0, 0.1)',
                    borderColor: 'gold',
                  },
                },

                ...(showCrosshatching && {
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: '0',
                    right: '0',
                    bottom: '0',
                    width: '40%',
                    background: createGoldenCrosshatchPreset('cultivationIcon'),
                    mask: `
                      linear-gradient(90deg,
                        transparent 0%,
                        transparent 50%,
                        black 100%
                      )
                    `,
                    WebkitMask: `
                      linear-gradient(90deg,
                        transparent 0%,
                        transparent 50%,
                        black 100%
                      )
                    `,
                    pointerEvents: 'none',
                  },
                }),

                '& > *': {
                  position: 'relative',
                  zIndex: 1,
                },
              }}
            >
              <Box
                style={{
                  color: textCol,
                }}
                sx={{
                  display: 'flex',
                }}
              >
                <Typography
                  style={{
                    fontWeight: showCurrentGlow ? 600 : undefined,
                  }}
                  sx={{
                    fontSize: '120%',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t(realmToName[e], {}, 'realm')}
                </Typography>
                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                />
                <Typography
                  style={{
                    fontWeight: showCurrentGlow ? 600 : undefined,
                  }}
                  sx={{
                    fontSize: '120%',
                    ml: 1,

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t(`(${realmToTier[e]})`)}
                </Typography>
              </Box>
              {i < realmIndex && (
                <Typography
                  sx={{
                    color: 'gold',
                    lineHeight: 0,
                    textAlign: 'end',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {breakthrough.previous[e]?.name ? t(breakthrough.previous[e].name) : ''}
                </Typography>
              )}
            </Box>
          );
        })}
      </Box>
    </>
  );
};
