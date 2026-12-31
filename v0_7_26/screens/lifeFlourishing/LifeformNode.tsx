import { inlineDimension, cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import { NodeProps, Handle, Position } from 'reactflow';
import { LifeForm } from '../../types/life';
import { SoundEffectName } from '../../types';
import { ButtonShineGlow } from '../../components/mui/ButtonShineGlow';
import { t } from '../../util/translation';

/** Selection mode for species picking in the evolution tree */
type SelectionMode = 'primary' | 'secondary' | 'view';

export interface LifeformNodeProps {
  lifeform: LifeForm;
  tier: number;
  isUnlocked: boolean;
  isOwned: boolean;
  isCurrentForm: boolean; // Gold highlight for primary species
  controllerDefault?: boolean;
  isSecondaryForm?: boolean; // Silver highlight for secondary species
  isInPrimaryPath?: boolean; // Part of primary species evolution path
  isInSecondaryPath?: boolean; // Part of secondary species evolution path
  /** Essence cost of the evolution edge that unlocks this node; drives ring colours. */
  essenceCost?: { essence: string; amount: number }[];
  selectionMode: SelectionMode;
  /** True when the player can unlock this node right now (locked, eligible, and holds the required essences). */
  isUnlockable?: boolean;
  /** When true the node renders dimmed and ignores clicks (no pointer cursor,
   *  no hover scale). Used in picker mode for non-terminal ancestors that
   *  are visible for context but cannot be picked. */
  isDisabled?: boolean;
  onClick: () => void;
  playSfx: (effect: SoundEffectName) => void;
}

// Ornate frame SVG component. Outer ring, notches and corner flourishes
// use the gold frame colour; the inner ring and gem/diamond decorations
// use the essence-blended colour. isUnlocked dims the outer-ring shine
// stack so locked nodes still glow faintly but unlocked ones really pop.
function OrnateFrame({
  size,
  outerColor,
  gemColor,
  glowColor,
  isUnlocked,
}: {
  size: number;
  outerColor: string;
  gemColor: string;
  glowColor: string;
  isUnlocked: boolean;
}) {
  // Padding around the actual ring so the blurred bloom + drop-shadow
  // never hit the SVG element bounds (which would clip into hard square
  // edges). 50px each side is enough for stdDeviation 3.5 + 14px shadow.
  const pad = 50;
  const frameSize = size + pad * 2;
  const center = frameSize / 2;
  const innerRadius = size / 2 + 2;
  const outerRadius = size / 2 + 12;
  const decorRadius = size / 2 + 7;

  // Number of decorative elements based on size
  const notchCount = size >= 100 ? 24 : size >= 85 ? 20 : 16;
  const gemCount = 8;

  return (
    <svg
      width={frameSize}
      height={frameSize}
      viewBox={`0 0 ${frameSize} ${frameSize}`}
      style={{
        position: 'absolute',
        top: -pad,
        left: -pad,
        pointerEvents: 'none',
        overflow: 'visible',
        // Stacked drop-shadows so the whole frame bleeds light outward,
        // not just a single soft halo.
        filter: `drop-shadow(0 0 6px ${glowColor}) drop-shadow(0 0 14px ${glowColor})`,
      }}
    >
      <defs>
        <filter id={`frame-glow-${size}`} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
      </defs>

      {/* Outer ring shine stack (gold base + bright mid + white-hot core +
          blurred bloom halo). Locked nodes dim the bright layers so the
          gold base remains but the shine drops out. */}
      {/* 1. Wide blurred bloom halo */}
      <circle
        cx={center}
        cy={center}
        r={outerRadius}
        fill="none"
        stroke="rgba(255, 205, 115, 1)"
        strokeWidth="5"
        opacity={isUnlocked ? 0.55 : 0.18}
        filter={`url(#frame-glow-${size})`}
      />
      {/* 2. Gold base ring */}
      <circle
        cx={center}
        cy={center}
        r={outerRadius}
        fill="none"
        stroke={outerColor}
        strokeWidth="2.6"
      />
      {/* 3. Bright pale-gold mid layer */}
      <circle
        cx={center}
        cy={center}
        r={outerRadius}
        fill="none"
        stroke="rgba(255, 225, 145, 1)"
        strokeWidth="1.5"
        opacity={isUnlocked ? 0.95 : 0.3}
      />
      {/* 4. White-hot inner core line */}
      <circle
        cx={center}
        cy={center}
        r={outerRadius}
        fill="none"
        stroke="rgba(255, 252, 230, 1)"
        strokeWidth="0.7"
        opacity={isUnlocked ? 1 : 0.4}
      />

      {/* Inner ring: gold */}
      <circle
        cx={center}
        cy={center}
        r={innerRadius}
        fill="none"
        stroke={outerColor}
        strokeWidth="1.5"
        opacity="0.85"
      />

      {/* Decorative notches around the frame */}
      {Array.from({ length: notchCount }).map((_, i) => {
        const angle = (i / notchCount) * 360;
        const rad = ((angle - 90) * Math.PI) / 180;
        const x1 = center + (innerRadius + 1) * Math.cos(rad);
        const y1 = center + (innerRadius + 1) * Math.sin(rad);
        const x2 = center + (outerRadius - 1) * Math.cos(rad);
        const y2 = center + (outerRadius - 1) * Math.sin(rad);
        return (
          <line
            key={`notch-${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={outerColor}
            strokeWidth="0.8"
            opacity="0.5"
          />
        );
      })}

      {/* Gem pips: uniform gold circles with a small white highlight
          dot in the upper-left so each one reads as a polished bead. */}
      {Array.from({ length: gemCount }).map((_, i) => {
        const angle = (i / gemCount) * 360;
        const rad = ((angle - 90) * Math.PI) / 180;
        const x = center + decorRadius * Math.cos(rad);
        const y = center + decorRadius * Math.sin(rad);
        const gemR = 4.2;
        const hlR = gemR * 0.28;
        const hlOffset = gemR * 0.4;
        return (
          <g key={`gem-${i}`}>
            <circle cx={x} cy={y} r={gemR} fill={gemColor} />
            <circle cx={x - hlOffset} cy={y - hlOffset} r={hlR} fill="rgba(255, 255, 255, 0.9)" />
          </g>
        );
      })}

      {/* Corner flourishes */}
      {[0, 90, 180, 270].map((angle) => {
        const rad = ((angle - 90) * Math.PI) / 180;
        const x = center + (outerRadius + 3) * Math.cos(rad);
        const y = center + (outerRadius + 3) * Math.sin(rad);
        const perpRad = rad + Math.PI / 2;
        return (
          <g key={`flourish-${angle}`}>
            <line
              x1={x - 4 * Math.cos(perpRad)}
              y1={y - 4 * Math.sin(perpRad)}
              x2={x + 4 * Math.cos(perpRad)}
              y2={y + 4 * Math.sin(perpRad)}
              stroke={outerColor}
              strokeWidth="1"
              opacity="0.6"
            />
          </g>
        );
      })}
    </svg>
  );
}

/** Diagonal sheen swept across the node every few seconds (unlocked nodes only). */
function ShimmerSweep({ size }: { size: number }) {
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        borderRadius: '50%',
        overflow: 'hidden',
        pointerEvents: 'none',
        '@keyframes nodeShimmer': {
          '0%': { transform: 'translateX(-150%) rotate(20deg)', opacity: 0 },
          '40%': { opacity: 0.85 },
          '100%': { transform: 'translateX(150%) rotate(20deg)', opacity: 0 },
        },
      }}
      style={{
        width: inlineDimension(size),
        height: inlineDimension(size),
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '60%',
          height: '200%',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.35) 50%, transparent 100%)',
          mixBlendMode: 'screen',
          animation: 'nodeShimmer 5.5s ease-in-out infinite',
        }}
      />
    </Box>
  );
}

export function LifeformNode({ data }: NodeProps<LifeformNodeProps>) {
  const size = data.tier === 1 ? 100 : data.tier === 2 ? 85 : 70;

  // Everything is gold now: ring, inner ring, notches, flourishes,
  // node border, glow, and pips. Pips use a slightly brighter gold so
  // they pop off the ring, plus a white highlight dot in OrnateFrame
  // gives them a polished-bead read.
  const outerColor = data.isUnlocked ? 'rgba(180, 150, 80, 0.85)' : 'rgba(140, 115, 60, 0.55)';
  const gemColor = data.isUnlocked ? 'rgba(225, 190, 110, 1)' : 'rgba(150, 125, 70, 0.65)';
  const glowColor = data.isUnlocked ? 'rgba(255, 205, 115, 0.55)' : 'rgba(140, 115, 60, 0.22)';

  const backgroundColor = data.isUnlocked
    ? 'linear-gradient(135deg, rgba(40, 30, 25, 0.95) 0%, rgba(25, 20, 15, 0.98) 100%)'
    : 'linear-gradient(135deg, rgba(0, 0, 0, 0.95) 0%, rgba(15, 11, 6, 0.98) 100%)';

  const disabled = !!data.isDisabled;

  return (
    <Box
      role="button"
      aria-disabled={disabled || undefined}
      aria-label={data.isUnlocked ? t(data.lifeform.species) : t('Unknown species')}
      data-controller-key={`species-${data.lifeform.species}`}
      data-controller-default={data.controllerDefault ? 'true' : undefined}
      tabIndex={disabled ? -1 : 0}
      onClick={disabled ? undefined : data.onClick}
      onMouseEnter={() => !disabled && data.playSfx('Hover')}
      className="nodrag"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transition: 'all 0.3s ease',
        '&:where([data-afnm-lifeformnode-style-18-0="false"]):hover': {
          transform: 'scale(1.1)',
          filter: 'brightness(1.2)',
        },
        filter: 'var(--afnm-cascade-lifeformnode-17-0)',
      }}
      style={cssVariableStyle({
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        '--afnm-cascade-lifeformnode-17-0': disabled ? 'grayscale(0.55)' : undefined,
      })}
      data-afnm-lifeformnode-style-18-0={disabled ? 'true' : 'false'}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: 'transparent',
          border: 'none',
          width: 1,
          height: 1,
        }}
      />

      {/* Ornate frame wrapper */}
      <Box
        sx={{
          position: 'relative',
          // Include the ornate ring, flourishes and nearby glow in the hit area.
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: -20,
            borderRadius: '50%',
          },
        }}
        style={{
          width: inlineDimension(size),
          height: inlineDimension(size),
        }}
      >
        {/* SVG ornate frame */}
        <OrnateFrame
          size={size}
          outerColor={outerColor}
          gemColor={gemColor}
          glowColor={glowColor}
          isUnlocked={data.isUnlocked}
        />

        {/* Fancy shine ring for nodes the player can unlock right now. Sized
            to wrap the ornate gold frame, not the inner image circle. */}
        {data.isUnlockable && !disabled && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
            }}
            style={{
              width: inlineDimension(size + 30),
              height: inlineDimension(size + 30),
            }}
          >
            <ButtonShineGlow shape="circle" />
          </Box>
        )}

        {/* Animated shimmer pass (unlocked only) */}
        {data.isUnlocked && <ShimmerSweep size={size} />}

        {/* Node circle with image */}
        <Box
          sx={{
            borderRadius: '50%',
            overflow: 'hidden',
            position: 'relative',
          }}
          style={{
            width: inlineDimension(size),
            height: inlineDimension(size),
            border: `2px solid ${outerColor}`,
            background: backgroundColor,
            boxShadow: `0 0 15px ${glowColor}, inset 0 0 20px rgba(0,0,0,0.3)`,
            opacity: data.isUnlocked ? 1 : 0.8,
          }}
        >
          {data.isUnlocked ? (
            <Box
              component="img"
              src={data.lifeform.image}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <Box
              sx={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'rgba(200, 170, 100, 0.85)',
                fontFamily: 'fancyFont',
                textShadow: '0 0 10px rgba(180, 150, 80, 0.4)',
              }}
              style={{
                fontSize: size * 0.5,
              }}
            >
              ?
            </Box>
          )}
        </Box>
      </Box>

      {/* Name label */}
      <Typography
        sx={{
          fontFamily: 'fancyFont',
          fontSize: '150%',
          textAlign: 'center',
          mt: '-20px',
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          zIndex: 1,
        }}
        style={{
          color: data.isUnlocked ? 'rgba(220, 190, 120, 0.95)' : 'rgba(180, 150, 90, 0.85)',
          maxWidth: inlineDimension(size + 30),
        }}
      >
        {data.isUnlocked ? t(data.lifeform.species) : '???'}
      </Typography>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: 'transparent',
          border: 'none',
          width: 1,
          height: 1,
        }}
      />
    </Box>
  );
}
