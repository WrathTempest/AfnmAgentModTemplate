import { cssVariableStyle } from '../../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { CondensationComponent } from '../../../components/game/CondensationComponent';
import { GameButton } from '../../../components/mui/GameButton';
import { ItemTooltip } from '../../../components/tooltip/ItemTooltip';
import type { RootState } from '../../../store';
import { usePlayerCombatEntities } from '../../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../../components/hooks/usePlayerCraftingEntities';
import { getAllowedSlotItems } from '../../../util/getAllowedSlotItems';
import { getFullItem } from '../../../util/getFullItem';
import { getMaxQiDroplets } from '../../../util/getMaxQiDroplets';
import { BreakthroughSlot } from '../BreakthroughSlot';
import { t } from '../../../util/translation';

export const QiCondensationBodySlots: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const inventory = useSelector((state: RootState) => state.inventory);
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  // Get allowed items aggregated from all qi condensation breakthroughs (including mod-added ones)
  const allowedItems = useMemo(() => getAllowedSlotItems('qiCondensation'), []);

  // Create set for O(1) lookup
  const allowedVesselItems = useMemo(
    () => new Set(allowedItems.vessel ?? []),
    [allowedItems.vessel],
  );

  const canCondense = getMaxQiDroplets(player, breakthrough) > 0;

  const [showCondense, setShowCondense] = useState<boolean>(false);

  const dropletCount = Math.max(
    0,
    Math.min(player.qiDroplets ?? 0, getMaxQiDroplets(player, breakthrough)),
  );

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mt: 20,
        }}
      >
        <Box
          sx={{
            position: 'relative',
            borderRadius: '50%',
            border: '1px solid rgba(0,0,0,0.025)',
            width: '150px',
            height: '150px',
          }}
        >
          {[...Array(dropletCount).keys()].map((e) => (
            <Box
              key={`${dropletCount}${e}`}
              style={{
                animationDelay: `-${(20 / dropletCount) * e}s`,
              }}
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                animation: `rotateDroplet 20s linear infinite`,

                [`@keyframes rotateDroplet`]: {
                  '0%': {
                    transform: `rotate3d(0,0,1,0turn) translate3d(75px,0,0)`,
                  },
                  '100%': {
                    transform: `rotate3d(0,0,1,1turn) translate3d(75px,0,0)`,
                  },
                },
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    background: 'gold',
                    borderRadius: '50%',
                    width: '15px',
                    height: '15px',
                    filter: 'blur(10px)',
                    transform: 'translate3d(-50%, -50%, 0)',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    background: 'white',
                    borderRadius: '50%',
                    width: '15px',
                    height: '15px',
                    transform: 'translate3d(-50%, -50%, 0)',
                  }}
                />
              </Box>
            </Box>
          ))}
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <BreakthroughSlot
              title={t('Vessel')}
              valid={inventory.items.map(getFullItem).filter((e) => allowedVesselItems.has(e.name))}
              currentSelector={(breakthrough) =>
                breakthrough.qiCondensation?.vessel
                  ? { name: breakthrough.qiCondensation.vessel }
                  : undefined
              }
              disabled={breakthrough.qiCondensation?.vessel !== undefined}
              equipTransform={(breakthrough, item) => {
                if (!breakthrough.qiCondensation) {
                  breakthrough.qiCondensation = {};
                } else {
                  breakthrough.qiCondensation = {
                    ...breakthrough.qiCondensation,
                  };
                }

                if (item) {
                  breakthrough.qiCondensation.vessel = item.name;
                } else {
                  breakthrough.qiCondensation.vessel = undefined;
                }
              }}
              size={75}
            />
          </Box>
        </Box>
      </Box>
      <GameButton
        sx={{
          alignSelf: 'center',
          mt: 3,
          opacity: 'var(--afnm-qicondensationbodyslots-9-0)',
        }}
        onClick={() => {
          setShowCondense(true);
        }}
        style={cssVariableStyle({
          '--afnm-qicondensationbodyslots-9-0': canCondense ? undefined : 0,
          pointerEvents: canCondense ? undefined : 'none',
        })}
      >
        <Typography
          sx={{
            fontSize: '150%',
          }}
        >
          {t('Condense')}
        </Typography>
      </GameButton>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          mt: 5,
        }}
      >
        <BreakthroughSlot
          title={t('Condensation Art', undefined, 'itemKind')}
          valid={inventory.items.map(getFullItem).filter((e) => e.kind === 'condensation_art')}
          currentSelector={(breakthrough) => breakthrough.qiCondensation?.art}
          equipTransform={(breakthrough, item) => {
            if (!breakthrough.qiCondensation) {
              breakthrough.qiCondensation = {};
            } else {
              breakthrough.qiCondensation = { ...breakthrough.qiCondensation };
            }

            if (item) {
              breakthrough.qiCondensation.art = {
                name: item.name,
                stacks: 1,
                enchantment: item.enchantment
                  ? {
                      kind: item.enchantment.kind,
                      rarity: item.enchantment.rarity,
                    }
                  : undefined,
              };
            } else {
              breakthrough.qiCondensation.art = undefined;
            }
          }}
          size={75}
          tooltipProvider={
            breakthrough.qiCondensation?.art
              ? () => (
                  <ItemTooltip
                    item={getFullItem(breakthrough.qiCondensation!.art!)}
                    equipped={undefined}
                    entity={getPlayerCombatEntity()}
                    craftingEntity={getPlayerCraftingEntity()}
                    player={player}
                  />
                )
              : undefined
          }
        />
      </Box>
      {showCondense && <CondensationComponent onClose={() => setShowCondense(false)} />}
    </Box>
  );
};
