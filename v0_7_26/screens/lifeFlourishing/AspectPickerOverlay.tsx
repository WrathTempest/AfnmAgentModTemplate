import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useRef, useState } from 'react';
import { useControllerActions } from '../../components/controller/useControllerActions';
import { Avatar, Box, Divider, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { setWorldAspect, changeWorldAspect } from '../../store/slices/breakthroughSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import { worldAspects } from '../../data/life/worldAspects';
import { WorldAspect } from '../../types/worldAspect';
import { locationMap } from '../../data/locations/locations';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { getRealmQi } from '../../util/getMaxQi';
import { getFullItem } from '../../util/getFullItem';
import { formatNumber } from '../../util/formatNumber';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';

type Mode = 'initial' | 'change';

interface AspectPickerOverlayProps {
  mode: Mode;
  onClose?: () => void;
}

/**
 * Splits N items into rows of approximately equal size. The smaller row goes
 * on top so the cluster reads as a pyramid:
 *   3 -> [1, 2]   5 -> [2, 3]   6 -> [3, 3]   7 -> [1, 3, 3]   9 -> [3, 3, 3]
 */
const splitIntoRows = <T,>(items: T[]): T[][] => {
  const n = items.length;
  if (n === 0) return [];
  const cols = Math.ceil(Math.sqrt(n));
  const remainder = n % cols;
  const rows: T[][] = [];
  let i = 0;
  if (remainder > 0) {
    rows.push(items.slice(i, i + remainder));
    i += remainder;
  }
  while (i < n) {
    rows.push(items.slice(i, i + cols));
    i += cols;
  }
  return rows;
};

export const AspectPickerOverlay: React.FC<AspectPickerOverlayProps> = ({ mode, onClose }) => {
  const controllerRef = useRef<HTMLDivElement>(null);
  useControllerActions(controllerRef, {
    back: mode === 'change' && onClose ? { label: t('Back'), run: onClose } : undefined,
  });
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const currentAspectId = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.worldAspectId,
  );

  const [hovered, setHovered] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState<WorldAspect | null>(null);
  const rows = splitIntoRows(worldAspects);

  const qiCost = mode === 'change' ? getRealmQi(player.realm, player.realmProgress) : 0;
  const canAfford = player.qi >= qiCost;

  const confirm = (aspect: WorldAspect) => {
    if (mode === 'change') {
      if (aspect.id === currentAspectId) {
        playSfx('Cancel');
        return;
      }
      if (!canAfford) {
        playSfx('Cancel');
        return;
      }
      dispatch(updatePlayer({ ...player, qi: player.qi - qiCost }));
      dispatch(changeWorldAspect({ aspectId: aspect.id }));
      playSfx('Confirm');
      onClose?.();
    } else {
      dispatch(setWorldAspect(aspect.id));
      playSfx('Confirm');
    }
  };

  return (
    <Box
      ref={controllerRef}
      data-controller-modal
      data-controller-back-blocked={mode === 'initial' ? 'true' : undefined}
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        background: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(3px)',
        animation: 'apoFade 0.4s ease-out',
        '@keyframes apoFade': {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        '& > *': { pointerEvents: 'auto' },
      }}
    >
      <GameFlowBinding flow={() => defineGameFlow(z.object({ aspect: z.string(), maxQi: z.number().finite().nonnegative() }).strict(), {
        name: 'choose_world_aspect', description: 'Choose the initial world aspect or change it with an explicit qi limit. Lists essence generation for comparison.', priority: 0,
        state: { mode, current: currentAspectId, qi: player.qi, qiCost },
        options: worldAspects.map((aspect) => ({ id: aspect.id, name: t(aspect.displayName), essenceGeneration: aspect.essenceGeneration })),
        optionDetails: (option) => ({ description: worldAspects.find((aspect) => aspect.id === option.id)?.description }),
        plan: ({ aspect, maxQi }) => {
          const selected = worldAspects.find((entry) => entry.id === aspect);
          if (!selected || !canAfford || qiCost > maxQi || (mode === 'change' && selected.id === currentAspectId)) throw new Error('Aspect unavailable or qi cost exceeds the limit.');
          return { summary: { aspect, qiCost }, commit: () => confirm(selected) };
        },
      })} />
      {previewing && (
        <AspectDetail
          aspect={previewing}
          mode={mode}
          qiCost={qiCost}
          canAfford={canAfford}
          isCurrent={previewing.id === currentAspectId}
          onConfirm={() => confirm(previewing)}
          onBack={() => {
            playSfx('Cancel');
            setPreviewing(null);
          }}
        />
      )}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          maxWidth: 'min(820px, 80vw)',
        }}
      >
        <Typography
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '260%',
            color: '#ffe7a3',
            textShadow:
              '0 0 20px rgba(255, 215, 110, 0.55), 0 0 40px rgba(255, 215, 110, 0.25), -1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            letterSpacing: '4px',
          }}
        >
          {mode === 'initial' ? t('Choose a Reality') : t('Reshape your Reality')}
        </Typography>

        {/* Pyramid grid: rows split with the smaller row on top so N=3 is a
              triangle (1 over 2), N=5 is 2 over 3, etc. Each row is centered. */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {rows.map((row, ri) => (
            <Box key={ri} sx={{ display: 'flex', justifyContent: 'center', gap: 5 }}>
              {row.map((aspect) => {
                const location = locationMap[aspect.location];
                const isCurrent = aspect.id === currentAspectId;
                const isHovered = hovered === aspect.id;

                return (
                  <Box
                    role="button"
                    tabIndex={0}
                    key={aspect.id}
                    onClick={() => {
                      playSfx('Select');
                      setPreviewing(aspect);
                    }}
                    onMouseEnter={() => {
                      setHovered(aspect.id);
                      playSfx('Hover');
                    }}
                    onMouseLeave={() => setHovered(null)}
                    sx={{
                      position: 'relative',
                      width: 180,
                      height: 180,
                      borderRadius: '50%',
                      cursor: 'pointer',
                      transition: 'transform 0.3s ease',
                    }}
                    style={{
                      transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: '-20%',
                        pointerEvents: 'none',
                        transition: 'background 0.3s ease',
                      }}
                      style={{
                        background: isHovered
                          ? 'radial-gradient(circle at center, rgba(255, 215, 110, 0.45) 0%, rgba(255, 215, 110, 0.15) 35%, transparent 70%)'
                          : 'radial-gradient(circle at center, rgba(255, 215, 110, 0.18) 0%, rgba(255, 215, 110, 0.05) 40%, transparent 70%)',
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '50%',
                        overflow: 'hidden',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        transition: 'filter 0.3s ease, transform 0.3s ease',
                        boxShadow: 'inset 0 0 24px rgba(0, 0, 0, 0.6)',
                      }}
                      style={{
                        backgroundImage: location?.icon ? `url(${location.icon})` : undefined,
                        filter: isHovered ? 'brightness(1.2) saturate(1.2)' : 'brightness(1)',
                        transform: isHovered ? 'scale(1.06)' : 'scale(1)',
                      }}
                    />
                    {/* Title overlayed on the icon */}
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none',
                        textAlign: 'center',
                        px: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: 'fancyFont',
                          fontSize: '180%',
                          color: '#ffe7a3',
                          letterSpacing: '3px',
                          textShadow:
                            '0 0 12px rgba(0,0,0,0.95), 0 0 20px rgba(0,0,0,0.85), 0 0 14px rgba(255, 215, 110, 0.5), -1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                        }}
                      >
                        {t(aspect.displayName)}
                      </Typography>
                      {isCurrent && (
                        <Typography
                          sx={{
                            mt: 0.25,
                            fontFamily: 'fancyFont',
                            fontSize: '80%',
                            color: '#dcdcdc',
                            textShadow: '0 0 8px rgba(0,0,0,0.95), -1px 1px 0 #000, 1px 1px 0 #000',
                          }}
                        >
                          {t('Current')}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          ))}
        </Box>

        {mode === 'change' && (
          <GameButton
            onClick={() => {
              playSfx('Cancel');
              onClose?.();
            }}
            onMouseEnter={() => playSfx('Hover')}
            sx={{ px: 4 }}
          >
            <Typography>{t('Cancel')}</Typography>
          </GameButton>
        )}
      </Box>
    </Box>
  );
};

interface AspectDetailProps {
  aspect: WorldAspect;
  mode: Mode;
  qiCost: number;
  canAfford: boolean;
  isCurrent: boolean;
  onConfirm: () => void;
  onBack: () => void;
}

function AspectDetail({
  aspect,
  mode,
  qiCost,
  canAfford,
  isCurrent,
  onConfirm,
  onBack,
}: AspectDetailProps) {
  const playSfx = usePlaySfx();
  const location = locationMap[aspect.location];

  const confirmDisabled = mode === 'change' && (isCurrent || !canAfford);
  const confirmLabel =
    mode === 'change' ? t('Reshape ({cost} qi)', { cost: formatNumber(qiCost) }) : t('Confirm');
  const confirmDisabledReason = isCurrent
    ? t('Already this reality')
    : !canAfford
      ? t('Not enough qi')
      : undefined;

  return (
    <GameDialog
      id={`aspect-detail-${aspect.id}`}
      onClose={onBack}
      width="md"
      height="70vh"
      showBackdrop
      removePad
      title={t(aspect.displayName)}
      borderType="mystic"
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.3,
          filter: 'brightness(0.5) contrast(1.2) blur(4px)',
        }}
        style={{
          backgroundImage: `url(${location.image})`,
        }}
      />

      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pt: 4,
          pb: 1,
        }}
      >
        <Avatar src={location.icon} sx={{ width: '256px', height: '256px' }} />

        <Typography
          sx={{
            fontFamily: 'normalFont',
            fontSize: '110%',
            textAlign: 'center',
            px: 10,
          }}
        >
          {t(aspect.description)}
        </Typography>

        <Box sx={{ flexGrow: 1 }}></Box>
        <Divider sx={{ width: '100%', height: '3px' }} />
        <Box sx={{ flexGrow: 1 }}></Box>

        <Typography sx={{ fontFamily: 'fancyFont', fontSize: '150%', lineHeight: 0.5 }}>
          {t('Native Essence')}
        </Typography>

        {/* Essence gain row */}
        <Box
          sx={{
            mt: 1,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          {aspect.essenceGeneration.map((gen) => {
            const essence = getFullItem({ name: gen.essence });
            if (essence.kind !== 'life_essence') {
              return null;
            }

            const icon = essence.icon;
            const amountStr =
              gen.perMonth >= 1
                ? t('{n} every month', { n: gen.perMonth })
                : t('1 every {m} months', { m: Math.round(1 / gen.perMonth) });
            return (
              <Box
                key={gen.essence}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  px: 1.5,
                }}
              >
                {icon && (
                  <Box
                    component="img"
                    src={icon}
                    alt={gen.essence}
                    sx={{
                      width: 64,
                      height: 64,
                      filter: 'drop-shadow(0 0 6px rgba(255, 215, 110, 0.6))',
                      mr: 1,
                    }}
                  />
                )}
                <Box>
                  <Typography
                    sx={{
                      fontSize: '110%',
                      lineHeight: 1.1,
                    }}
                  >
                    {t(essence.description)}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: 'normalFont',
                      fontSize: '85%',
                      opacity: 0.75,
                    }}
                  >
                    {amountStr}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>

        <Box sx={{ flexGrow: 1 }}></Box>

        <GameButton
          fancyBorder
          disabled={confirmDisabled}
          onClick={() => {
            if (confirmDisabled) return;
            onConfirm();
          }}
          onMouseEnter={() => playSfx('Hover')}
          sx={{ my: 2, px: 5, opacity: 'var(--afnm-aspectpickeroverlay-30-0)' }}
          style={cssVariableStyle({
            '--afnm-aspectpickeroverlay-30-0': confirmDisabled ? 0.5 : 1,
          })}
        >
          {confirmLabel}
        </GameButton>
        {confirmDisabled && confirmDisabledReason && (
          <Typography
            sx={{
              fontFamily: 'normalFont',
              fontSize: '85%',
              opacity: 0.7,
            }}
          >
            {confirmDisabledReason}
          </Typography>
        )}
      </Box>
    </GameDialog>
  );
}
