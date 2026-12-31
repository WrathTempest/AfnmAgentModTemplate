import { Box, Typography } from '@mui/material';
import React, { useContext } from 'react';
import { CombatEntity } from '../../types/entity';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { formatNumber } from '../../util/formatNumber';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { t } from '../../util/translation';
import frameImg from '../../assets/ui/hpBarrierBuffBar.png';
import { MemoCombatBuffBar } from './CombatBuffBar';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { hpBar } from '../../data/tutorial/tutorialIds';
import { PhaseBarFill, ShatterBurst } from './phaseBar';
import { barrierShadeGradient, phaseHue } from './phaseBarStyle';
import { BarrierBar } from './BarrierBar';
import { TempHealthOverlay } from './TempHealthOverlay';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { computeHealthBarPercent } from '../../components/game/healthBarPercent';
import { BARRIER_SLOT, BUFF_SLOT, frameSlotPosition, HP_SLOT } from './statusFrameLayout';

const FRAME_W = 1650;
const FRAME_H = 318;

interface CombatStatusFrameProps {
  entity: CombatEntity;
  /** Left-aligned (player) or mirrored (enemy): the whole frame flips for the enemy. */
  left: boolean;
  round: number;
  buffSize: number;
  /** Stable identifier for this entity, forwarded to the buff bar so its expand
   *  button knows which entity's panel to pin/replace. */
  entityKey: string;
  /** Plain resolved name (no tier/realm), forwarded to the buff bar for its
   *  expanded panel's title. */
  entityName: string;
  /** Name + realm caption shown in the frame's top band, just above the HP bar. */
  caption?: string;
  /** Drives the bar's per-phase hue for a multi-phase enemy. */
  currentPhase?: number;
  /** True for the root player's frame, so the combat tutorial can anchor the HP bar step here. */
  tutorialAnchor?: boolean;
  /** When true the entity has died: the frame fades and its HP bar shatters. */
  dying?: boolean;
}

/**
 * Renders the ornate HP/barrier/buff frame asset and drops the HP bar, barrier
 * bar and buff row into its dedicated slots. The slots are transparent in the
 * art, so the bars fill them and the gold frame borders them. The asset is
 * asymmetric, so for the enemy the frame art, slot positions and bar fill
 * direction are all mirrored.
 */
const CombatStatusFrame: React.FC<CombatStatusFrameProps> = ({
  entity,
  left,
  round,
  buffSize,
  entityKey,
  entityName,
  caption,
  currentPhase = 0,
  tutorialAnchor = false,
  dying = false,
}) => {
  const speedMult = useContext(CombatContext).speedMult;
  const vfxOff = useContext(VfxContext).quality === 'off';
  const variables = getVariablesFromEntity(entity);
  const maxhp = variables.get('maxhp') ?? 0;
  const maxbarrier = variables.get('maxbarrier') ?? 0;
  const hp = entity.stats.hp;
  const barrier = entity.stats.barrier;
  const temphp = entity.stats.temphp ?? 0;

  const hpPct = computeHealthBarPercent(hp, maxhp);
  const barrierRatio =
    Number.isFinite(barrier) && Number.isFinite(maxbarrier) && maxbarrier > 0
      ? Math.max(0, barrier / maxbarrier)
      : 0;

  // Hue shifts per phase so a multi-phase enemy's bar reads differently each
  // phase; the surrounding staircase of preview/broken bars shares the scheme.
  const hue = phaseHue(currentPhase);

  // The fill grows from the outer (screen-edge) side: left for the player, right
  // for the mirrored enemy.
  const startAnchor = left ? { left: 0 } : { right: 0 };
  // Span the caption over the HP bar slot (mirrored for the enemy) so the text
  // centres on the bar, not on the asymmetric frame.
  const captionLeftPct = left ? HP_SLOT.left : 100 - HP_SLOT.left - HP_SLOT.width;
  const captionRightPct = 100 - captionLeftPct - HP_SLOT.width;
  const hpText = `${t('{hp} / {maxhp}', {
    hp: formatNumber(hp),
    maxhp: formatNumber(maxhp),
  })}${temphp > 0 ? ` [<gold>+${formatNumber(temphp)}</gold>]` : ''}${barrier > 0 ? ` (<cyan>+${formatNumber(barrier)}</cyan>)` : ''}`;

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        pointerEvents: 'none',
      }}
      style={{
        aspectRatio: `${FRAME_W} / ${FRAME_H}`,
      }}
    >
      {/* Frame, bars and buffs. On death the whole group fades out while the HP
          bar shatters over it, so the frame dissolves as its pieces fly apart. */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
        }}
        style={{
          opacity: dying ? 0 : 1,
          transition: dying ? `opacity ${240 * speedMult}ms ease-out` : undefined,
        }}
      >
        {/* Frame art (mirrored for the enemy). */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
            zIndex: 1,
          }}
          style={{
            backgroundImage: `url(${safeUrlEncode(frameImg)})`,
            transform: left ? undefined : 'scaleX(-1)',
          }}
        />

        {/* Name + realm caption, in the top band just above the HP bar. */}
        {caption && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              zIndex: 2,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              pb: '2px',
            }}
            style={{
              left: `${captionLeftPct}%`,
              right: `${captionRightPct}%`,
              height: `${HP_SLOT.top}%`,
            }}
          >
            <Box
              sx={{
                px: 3,
                borderTopRightRadius: '10px',
                borderTopLeftRadius: '10px',
                background: 'rgba(36, 36, 36, 1)',
                border: '3px solid rgb(165, 118, 30)',
                borderBottom: 'none',
              }}
            >
              <Typography
                sx={{
                  color: '#f4e4bc',
                  fontSize: '120%',
                  fontWeight: 0,
                  lineHeight: 1,
                  fontFamily: 'fancyFont',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',

                  textShadow:
                    '-1px -1px 2px rgba(0,0,0,0.8), 1px -1px 2px rgba(0,0,0,0.8), -1px 1px 2px rgba(0,0,0,0.8), 1px 1px 2px rgba(0,0,0,0.8)',
                }}
              >
                {caption}
              </Typography>
            </Box>
          </Box>
        )}

        {/* HP slot (also the combat tutorial's HP bar anchor on the player frame). */}
        <TutorialWrapper elementId={hpBar} enabled={tutorialAnchor}>
          <Box
            sx={{ overflow: 'hidden' }}
            style={{
              ...frameSlotPosition(left, HP_SLOT),
            }}
          >
            <PhaseBarFill fillPct={hpPct} hue={hue} left={left} showAfterimage>
              {barrier > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    width: '20%',
                    height: '100%',
                  }}
                  style={{
                    ...startAnchor,
                    background: barrierShadeGradient(left),
                  }}
                />
              )}
            </PhaseBarFill>
            {/* Temp HP overlay sits outside the HP fill bar so its width can
                extend past the maxhp line when temphp > maxhp; see issue #8717. */}
            <TempHealthOverlay hp={hp} temphp={temphp} maxhp={maxhp} left={left} />
            {/* Text */}
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  fontWeight: 600,
                  fontSize: 'min(1.8vh, 0.9vw)',
                  lineHeight: 1,
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {parseTooltipLine(hpText)}
              </Typography>
            </Box>
          </Box>
        </TutorialWrapper>

        {/* Barrier slot */}
        <Box
          sx={{ overflow: 'hidden', isolation: 'isolate' }}
          style={{
            ...frameSlotPosition(left, BARRIER_SLOT),
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: '#1a1a1a',
            }}
          />
          <BarrierBar ratio={barrierRatio} left={left} />
          <Typography
            sx={{
              position: 'absolute',
              top: '50%',
              left: 0,
              right: 0,
              transform: 'translateY(-50%)',
              textAlign: 'center',
              textBoxTrim: 'trim-both',
              textBoxEdge: 'cap alphabetic',
              zIndex: 1,
              color: 'white',
              fontWeight: 600,
              fontSize: 'min(1vh, 0.5vw)',
              lineHeight: 1,
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              pointerEvents: 'none',
            }}
          >
            {t('{percent}%', { percent: formatNumber(Math.round(barrierRatio * 100)) })}
          </Typography>
        </Box>

        {/* Buff slot (the buff row handles its own left/right hug). */}
        <Box
          sx={{ display: 'flex', alignItems: 'center', zIndex: 2 }}
          style={{
            ...frameSlotPosition(left, BUFF_SLOT),
          }}
        >
          <MemoCombatBuffBar
            entity={entity}
            left={left}
            round={round}
            size={buffSize}
            entityKey={entityKey}
            entityName={entityName}
          />
        </Box>
      </Box>

      {/* Death: the HP bar breaks apart in place, aligned to its slot in the frame. */}
      {dying && !vfxOff && (
        <Box
          sx={{ overflow: 'visible', zIndex: 4 }}
          style={{
            ...frameSlotPosition(left, HP_SLOT),
          }}
        >
          <ShatterBurst hue={hue} speedMult={speedMult}>
            <PhaseBarFill fillPct={100} hue={hue} left={left} />
          </ShatterBurst>
        </Box>
      )}
    </Box>
  );
};

export const MemoCombatStatusFrame = React.memo(CombatStatusFrame);
