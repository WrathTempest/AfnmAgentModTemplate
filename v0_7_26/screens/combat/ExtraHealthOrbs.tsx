import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import React from 'react';
import { formatNumber } from '../../util/formatNumber';
import energyOverlayImg from '../../assets/ui/energyOverlay.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { t } from '../../util/translation';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';

export interface ExtraHealthOrbSegment {
  value: number;
  colour: string;
  label?: string;
  /** Optional suffix appended to the legend value (e.g. '%'). Empty by default. */
  valueSuffix?: string;
}

export interface ExtraHealthOrb {
  key: string;
  max: number;
  segments: ExtraHealthOrbSegment[];
  colour: string;
  tooltip?: string;
  /** Author-defined named values, exposed as {name} placeholders in the tooltip. */
  vars?: Record<string, number>;
}

interface ExtraHealthOrbsProps {
  orbs: ExtraHealthOrb[];
  left: boolean;
}

const ORB_SIZE = 120;
const ORB_GAP = 12;
// Caustic drift: pin the tile HEIGHT and let the width scale proportionally
// (so the texture is never stretched), then scroll by exactly one tile height
// so the loop is seamless. Large tile + long duration = a slow, premium shimmer.
const CAUSTIC_TILE = Math.round(ORB_SIZE * 1.5);
const CAUSTIC_DURATION = '30s';
const FILL_TRANSITION =
  'height 0.45s cubic-bezier(0.4, 0, 0.2, 1), bottom 0.45s cubic-bezier(0.4, 0, 0.2, 1)';

const clampChannel = (n: number): number => Math.max(0, Math.min(255, Math.round(n)));

const rgba = (r: number, g: number, b: number, a = 1): string =>
  `rgba(${clampChannel(r)}, ${clampChannel(g)}, ${clampChannel(b)}, ${a})`;

/** Extract r/g/b from an rgb(a) or hex colour string, falling back to dark red. */
const parseRgb = (colour: string): { r: number; g: number; b: number } => {
  const fallback = { r: 200, g: 0, b: 0 };
  if (!colour) return fallback;

  const fn = colour.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (fn) {
    return { r: Number(fn[1]), g: Number(fn[2]), b: Number(fn[3]) };
  }

  const hex = colour.trim().replace('#', '');
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    return {
      r: parseInt(hex[0] + hex[0], 16),
      g: parseInt(hex[1] + hex[1], 16),
      b: parseInt(hex[2] + hex[2], 16),
    };
  }
  if (/^[0-9a-f]{6}$/i.test(hex)) {
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    };
  }
  return fallback;
};

/** Vertical gradient ramp for a liquid segment of the given colour. */
const fillGradient = (colour: string): string => {
  const k = parseRgb(colour);
  return `linear-gradient(to top, ${rgba(k.r * 0.4, k.g * 0.4, k.b * 0.4)} 0%, ${rgba(k.r, k.g, k.b)} 62%, ${rgba(k.r + 70, k.g + 70, k.b + 70)} 100%)`;
};

/** Bright surface highlight sitting at the top of a liquid segment. */
const surfaceColour = (colour: string): string => {
  const k = parseRgb(colour);
  return rgba(k.r + 130, k.g + 130, k.b + 130, 0.95);
};

const ExtraHealthOrbs: React.FC<ExtraHealthOrbsProps> = ({ orbs, left }) => {
  if (orbs.length === 0) return null;

  return (
    <>
      {orbs.map((orb, index) => {
        const offset = index * (ORB_SIZE + ORB_GAP);
        const side = left ? { left: `${offset}px` } : { right: `${offset}px` };

        const c = parseRgb(orb.colour);

        // Empty-glass ramp derived from the threat colour, rendered dark so the
        // unfilled portion reads as an ominous void rather than a fill.
        const emptyLit = rgba(c.r * 0.5 + 16, c.g * 0.5 + 10, c.b * 0.5 + 10);
        const emptyMid = rgba(c.r * 0.2, c.g * 0.2, c.b * 0.2);
        const emptyDeep = rgba(c.r * 0.07, c.g * 0.07, c.b * 0.07);
        const rim = rgba(c.r + 60, c.g + 30, c.b + 30, 0.55);
        const glow = rgba(c.r, c.g, c.b, 0.55);
        const glowSoft = rgba(c.r, c.g, c.b, 0.28);

        // Stack the segments from the bottom up, clamping the cumulative fill so
        // it never overflows the orb's capacity.
        let remaining = orb.max;
        let cumulative = 0;
        const drawn = orb.segments.map((seg) => {
          const shown = Math.max(0, Math.min(seg.value, remaining));
          remaining -= shown;
          const pct = orb.max > 0 ? (shown / orb.max) * 100 : 0;
          const below = cumulative;
          cumulative += pct;
          return { ...seg, pct, below };
        });
        const totalFillPct = Math.min(100, cumulative);
        const covered = drawn.reduce(
          (acc, seg) => acc + Math.max(0, Math.min(seg.value, orb.max)),
          0,
        );
        const lastFilled = drawn.reduce((acc, seg, i) => (seg.pct > 0 ? i : acc), -1);

        const tooltipValues: Record<string, string> = {};
        if (orb.vars) {
          for (const name in orb.vars) {
            tooltipValues[name] = formatNumber(orb.vars[name]);
          }
        }
        // Built-ins win over any same-named custom variable.
        tooltipValues.current = formatNumber(covered);
        tooltipValues.max = formatNumber(orb.max);

        const tooltipLine = orb.tooltip
          ? parseTooltipLine(t(orb.tooltip, tooltipValues))
          : undefined;
        const breakdown = orb.segments.filter((seg) => seg.label !== undefined);
        const hasTooltip = tooltipLine !== undefined || breakdown.length > 0;

        const orbEl = (
          <Box
            id="healthOrb"
            key={`orb-${orb.key}`}
            style={cssVariableStyle({
              width: `${ORB_SIZE}px`,
              height: `${ORB_SIZE}px`,
              ...side,
              '--afnm-extrahealthorbs-0-2': `0 6px 14px rgba(0,0,0,0.7), 0 0 12px ${glowSoft}`,
              '--afnm-extrahealthorbs-0-3': `0 6px 14px rgba(0,0,0,0.7), 0 0 26px ${glow}`,
              pointerEvents: hasTooltip ? 'all' : 'none',
            })}
            sx={{
              position: 'absolute',
              top: '50%',
              transform: 'translateY(-100%)',
              borderRadius: '50%',
              animation: 'orbPulse 3.6s ease-in-out infinite',

              '@keyframes orbPulse': {
                '0%, 100%': { boxShadow: 'var(--afnm-extrahealthorbs-0-2)' },
                '50%': { boxShadow: 'var(--afnm-extrahealthorbs-0-3)' },
              },
            }}
          >
            {/* Glass shell: clips the liquid and carries the bevelled rim */}
            <Box
              style={{
                background: `radial-gradient(circle at 36% 30%, ${emptyLit} 0%, ${emptyMid} 56%, ${emptyDeep} 100%)`,
                boxShadow: `inset 0 3px 6px rgba(255,255,255,0.22), inset 0 -9px 14px rgba(0,0,0,0.7), inset 0 0 0 2px rgba(0,0,0,0.85), inset 0 0 0 3px ${rim}`,
              }}
              sx={{
                position: 'absolute',
                top: '0',
                left: '0',
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                overflow: 'hidden',
              }}
            >
              {/* Stacked liquid segments, each rising from its own offset.
                  Always mounted (height 0 when empty) so fills slide smoothly
                  in and out instead of snapping when a value crosses zero. */}
              {drawn.map((seg, i) => (
                <Box
                  key={`seg-${i}`}
                  style={{
                    transition: FILL_TRANSITION,
                    bottom: `${seg.below}%`,
                    height: `${seg.pct}%`,
                    background: fillGradient(seg.colour),
                  }}
                  sx={{
                    position: 'absolute',
                    left: '0',
                    width: '100%',
                    overflow: 'hidden',
                  }}
                >
                  {/* Surface highlight along the top of this band */}
                  <Box
                    style={{
                      height: i === lastFilled ? '6px' : '3px',
                      background: `linear-gradient(to bottom, ${surfaceColour(seg.colour)}, transparent)`,
                    }}
                    sx={{
                      position: 'absolute',
                      top: '0',
                      left: '0',
                      width: '100%',
                      filter: 'blur(0.5px)',
                    }}
                  />
                </Box>
              ))}

              {/* Slow drifting caustics across the whole filled volume. Kept
                  mounted at all times (height 0 when empty) so the loop never
                  restarts, and scrolled by exactly one tile so it is seamless. */}
              <Box
                style={cssVariableStyle({
                  backgroundImage: `url(${safeUrlEncode(energyOverlayImg)})`,
                  animation: `orbCaustic ${CAUSTIC_DURATION} linear infinite`,
                  '--afnm-extrahealthorbs-4-1': `0px -${CAUSTIC_TILE}px`,
                  height: `${totalFillPct}%`,
                  backgroundSize: `auto ${CAUSTIC_TILE}px`,
                })}
                sx={{
                  position: 'absolute',
                  bottom: '0',
                  left: '0',
                  width: '100%',
                  transition: 'height 0.45s cubic-bezier(0.4, 0, 0.2, 1)',
                  pointerEvents: 'none',
                  backgroundRepeat: 'repeat',
                  mixBlendMode: 'overlay',
                  opacity: 0.3,

                  '@keyframes orbCaustic': {
                    '0%': { backgroundPosition: '0px 0px' },
                    '100%': {
                      backgroundPosition: 'var(--afnm-extrahealthorbs-4-1)',
                    },
                  },
                }}
              />

              {/* Spherical depth: darkens the edges so the liquid reads as round */}
              <Box
                sx={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none',
                  background: `radial-gradient(circle at 50% 44%, transparent 0%, transparent 46%, rgba(0,0,0,0.35) 82%, rgba(0,0,0,0.62) 100%)`,
                }}
              />

              {/* Glass specular highlight and sharp glint */}
              <Box
                sx={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none',
                  background: `radial-gradient(ellipse 44% 26% at 33% 22%, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.1) 45%, transparent 65%), radial-gradient(ellipse 13% 8% at 30% 19%, rgba(255,255,255,0.9) 0%, transparent 70%)`,
                }}
              />

              {/* Value readout: total filled out of capacity */}
              <Box
                sx={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 3,
                  pointerEvents: 'none',
                }}
              >
                <Typography
                  aria-hidden="true"
                  style={{
                    fontSize: covered > 1000 || orb.max > 1000 ? '90%' : '120%',
                  }}
                  sx={{
                    fontWeight: 700,

                    // The orb is a dark glass shell in both themes, so the readout
                    // must pin to white explicitly; the light-mode theme colour
                    // is dark brown and disappears against the orb's rim.
                    color: '#ffffff',

                    lineHeight: 1,
                    whiteSpace: 'nowrap',
                    textShadow: '0 1px 2px #000, 0 0 5px rgba(0,0,0,0.95)',
                  }}
                >
                  {t('{hp} / {maxhp}', {
                    hp: formatNumber(covered),
                    maxhp: formatNumber(orb.max),
                  })}
                </Typography>
              </Box>
            </Box>
          </Box>
        );

        if (!hasTooltip) return orbEl;

        return (
          <GameTooltip
            key={`orb-${orb.key}`}
            provider={() => (
              <GameTooltipBox>
                {tooltipLine !== undefined ? <TooltipLine>{tooltipLine}</TooltipLine> : null}
                {orb.segments.map((seg, i) =>
                  seg.label !== undefined ? (
                    <Box
                      key={`legend-${i}`}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.75,
                        mt: 0.5,
                      }}
                    >
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          flexShrink: 0,
                          borderRadius: '50%',
                          border: '1px solid rgba(0,0,0,0.6)',
                        }}
                        style={{
                          background: seg.colour,
                          boxShadow: `0 0 4px ${seg.colour}`,
                        }}
                      />
                      <TooltipLine>
                        {parseTooltipLine(
                          t('<name>{label}</name> <num>{value}{suffix}</num>', {
                            label: seg.label,
                            value: formatNumber(Math.max(0, seg.value)),
                            suffix: seg.valueSuffix ?? '',
                          }),
                        )}
                      </TooltipLine>
                    </Box>
                  ) : null,
                )}
              </GameTooltipBox>
            )}
          >
            {orbEl}
          </GameTooltip>
        );
      })}
    </>
  );
};

export default React.memo(ExtraHealthOrbs);
