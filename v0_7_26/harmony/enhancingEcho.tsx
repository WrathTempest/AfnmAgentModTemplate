import { harmonyStatTables } from './statTables';
/* eslint-disable react-refresh/only-export-components */
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { CraftingEntity, CraftingTechnique, CraftingTechniqueType } from '../types';
import { HarmonyData, ProgressState, CraftingState } from '../types/craftingState';
import { HarmonyTypeConfig } from '../types/crafting';
import harmonyImg from '../assets/ui/enhancingEcho.png';
import {
  harmonyChargeColors,
  HARMONY_FRONT_Z,
  HARMONY_FRAME_LEFT,
  HARMONY_FRAME_TOP,
  HARMONY_FRAME_WIDTH,
  HARMONY_FRAME_HEIGHT,
} from './HarmonyFrame';
import { VfxContext } from '../components/contexts/vfx/vfxContext';
import { t } from '../util/translation';
import { craftingTechniqueTypeToName } from '../types/crafting';
import { enhancingEchoCompleted } from '../data/quests/pathOfSublimeCrafting';
import { Repeat } from '@mui/icons-material';
import { safeUrlEncode } from '../util/safeUrlEncode';

const processEnhancingEchoEffect = (
  harmonyData: HarmonyData,
  technique: CraftingTechnique,
  progressState: ProgressState,
  _entity: CraftingEntity,
  state: CraftingState,
) => {
  harmonyData.enhancingEcho = harmonyData.enhancingEcho || {
    attunedType: undefined,
  };
  const echo = harmonyData.enhancingEcho;
  echo.pulseKey = (echo.pulseKey ?? 0) + 1;
  echo.lastActionType = technique.type;

  // The action's Qi Pool / Stability cost was already scaled live at spend time
  // (this harmony's costMultiplier) so it matches the button and tooltip. Here we
  // only resolve the pair: harmony reward / penalty and the attunement state.
  const typeName = t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType');

  if (!echo.attunedType) {
    // First action of a pair. Attune to it, no reward or penalty yet.
    echo.attunedType = technique.type;
    echo.lastOutcome = 'attune';
    state.craftingLog.push(
      t('Enhancing Echo: Attuned to <info>{type}</info>. Echo it to complete the pair.', {
        type: typeName,
      }),
    );
  } else if (technique.type === echo.attunedType) {
    // Second action of the attuned type completes the pair.
    progressState.harmony += 10;
    echo.attunedType = undefined;
    echo.lastOutcome = 'echo';
    state.craftingLog.push(
      t(
        'Enhancing Echo: <info>{type}</info> echoed! <gold>+10</gold> harmony, <good>-50%</good> Qi Pool and Stability cost.',
        { type: typeName },
      ),
    );
  } else {
    // A different action breaks the pair. Penalise it and fail the echo entirely:
    // the attunement is lost, so the next action starts a fresh pair.
    progressState.harmony -= 10;
    echo.attunedType = undefined;
    echo.lastOutcome = 'discord';
    state.craftingLog.push(
      t(
        'Enhancing Echo: <red>{type}</red> breaks the echo! <red>-10</red> harmony, <red>+100%</red> Qi Pool and Stability cost. The pairing fails.',
        { type: typeName },
      ),
    );
  }

  harmonyData.recommendedTechniqueTypes = echo.attunedType ? [echo.attunedType] : [];
};

const initEnhancingEchoEffect = (harmonyData: HarmonyData) => {
  harmonyData.enhancingEcho = { attunedType: undefined };
  harmonyData.recommendedTechniqueTypes = [];
};

// Echo (same type as the attuned type) halves the action's cost; discord (a
// different type) adds half; the first action of a pair pays the normal cost.
const enhancingEchoCostMultiplier = (
  technique: CraftingTechnique,
  harmonyData: HarmonyData,
): number => {
  const attuned = harmonyData.enhancingEcho?.attunedType;
  if (!attuned) return 1;
  return technique.type === attuned ? 0.5 : 2;
};

// Inline style carrying CSS custom properties alongside normal style props. Every
// mote shares ONE keyframe/emotion class and only its per-mote trajectory rides
// on these vars, so we never mint a fresh never-evicted rule per mote.
type StyleWithVars = React.CSSProperties & Record<`--${string}`, string | number>;

const DISCORD_BURST_COLOR = '#ff3b3b';

const moteCountForQuality = (quality: string): number => {
  switch (quality) {
    case 'off':
      return 0;
    case 'low':
      return 6;
    case 'high':
      return 14;
    default:
      return 10;
  }
};

const EnhancingEchoComponent: React.FC<{
  attunedType: CraftingTechniqueType | undefined;
  lastOutcome: 'attune' | 'echo' | 'discord' | undefined;
  lastActionType: CraftingTechniqueType | undefined;
  pulseKey: number;
}> = ({ attunedType, lastOutcome, lastActionType, pulseKey }) => {
  const { quality } = useContext(VfxContext);

  const attunedColor = attunedType ? harmonyChargeColors[attunedType] : undefined;

  // Persist the mote colour for one fade-out beat after the pair resolves, so the
  // motes fade away instead of vanishing the instant the attunement clears.
  const [displayColor, setDisplayColor] = useState<string | undefined>(attunedColor);
  useEffect(() => {
    if (attunedColor) {
      setDisplayColor(attunedColor);
      return;
    }
    const timer = setTimeout(() => setDisplayColor(undefined), 500);
    return () => clearTimeout(timer);
  }, [attunedColor]);

  // While a type is attuned, motes of that colour stream inward from the echo
  // art's outer edge. Start points sit on the ellipse that hugs the art's opaque
  // footprint (measured from the mask: centred ~50/46%, radii ~38/42%), so they
  // emanate from the echo ripple itself, not the wider frame corners. Per-mote
  // timing rides on inline-style vars so all motes share a single emotion class.
  const motes = useMemo(() => {
    const count = moteCountForQuality(quality);
    if (!displayColor || count === 0) return [];
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const sx = 50 + Math.cos(angle) * 38;
      const sy = 46 + Math.sin(angle) * 42;
      const duration = 1.7 + (i % 4) * 0.28;
      const style: StyleWithVars = {
        '--sx': `${sx}%`,
        '--sy': `${sy}%`,
        animationDuration: `${duration}s`,
        animationDelay: `${-(duration * (i / count))}s`,
      };
      return { key: i, style };
    });
  }, [displayColor, quality]);

  const showBurst = lastOutcome === 'echo' || lastOutcome === 'discord';
  const isDiscord = lastOutcome === 'discord';
  const burstColor = isDiscord
    ? DISCORD_BURST_COLOR
    : lastActionType
      ? harmonyChargeColors[lastActionType]
      : 'white';
  const burstStyle: StyleWithVars = {
    '--burst-color': burstColor,
    '--burst-scale': isDiscord ? 0.95 : 1.9,
  };

  return (
    <Box
      id="enhancingEcho"
      sx={{
        display: 'flex',
        position: 'relative',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          width: 'var(--harmony-size, calc(min(35vw, 35vh)))',
          height: 'var(--harmony-size, calc(min(35vw, 35vh)))',
          flexShrink: 0,
          position: 'relative',
          overflow: 'visible',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            left: `${HARMONY_FRAME_LEFT}%`,
            top: `${HARMONY_FRAME_TOP}%`,
            width: `${HARMONY_FRAME_WIDTH}%`,
            height: `${HARMONY_FRAME_HEIGHT}%`,
          }}
        >
          <Box
            style={{
              maskImage: `url(${safeUrlEncode(harmonyImg)})`,
            }}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              opacity: 0.8,
              maskRepeat: 'no-repeat',
              maskSize: 'contain',
              maskPosition: 'center',
              pointerEvents: 'none',
              zIndex: 14,
            }}
          >
            <Box
              style={{
                background: attunedType ? harmonyChargeColors[attunedType] : 'black',
              }}
              sx={{
                width: '100%',
                height: '100%',
                transition: 'background 1s ease-in-out',
              }}
            />
          </Box>

          {/* Energy motes drawn into the centre while a type is attuned. The layer
              fades out when the pair resolves so the motes never vanish abruptly. */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 0,
              pointerEvents: 'none',
              transition: 'opacity 0.45s ease-out',
            }}
            style={{
              opacity: attunedType ? 1 : 0,
            }}
          >
            {motes.map((mote) => (
              <Box
                key={mote.key}
                style={{
                  background: `radial-gradient(circle, ${displayColor} 0%, ${displayColor} 30%, transparent 72%)`,
                  boxShadow: `0 0 6px 1px ${displayColor}`,
                  ...mote.style,
                }}
                sx={{
                  position: 'absolute',
                  width: '4.5%',
                  height: '4.5%',
                  borderRadius: '50%',
                  animationName: 'moteConverge',
                  animationTimingFunction: 'linear',
                  animationIterationCount: 'infinite',
                  '@keyframes moteConverge': {
                    '0%': {
                      left: 'var(--sx)',
                      top: 'var(--sy)',
                      opacity: 0,
                      transform: 'translate(-50%, -50%) scale(0.4)',
                    },
                    '15%': { opacity: 1 },
                    '85%': { opacity: 1 },
                    '100%': {
                      left: '50%',
                      top: '46%',
                      opacity: 0,
                      transform: 'translate(-50%, -50%) scale(0)',
                    },
                  },
                }}
              />
            ))}
          </Box>

          {/* One-shot burst on echo (type colour, large) or discord (red, small).
              Keyed by pulseKey so an identical outcome replays the animation. */}
          {showBurst && (
            <Box
              key={pulseKey}
              style={{
                zIndex: HARMONY_FRONT_Z,
                ...burstStyle,
              }}
              sx={{
                position: 'absolute',
                left: '50%',
                top: '46%',
                width: '55%',
                height: '55%',
                borderRadius: '50%',
                pointerEvents: 'none',
                opacity: 0,
                background:
                  'radial-gradient(circle, var(--burst-color) 0%, var(--burst-color) 38%, transparent 62%)',
                animationName: 'echoBurst',
                animationDuration: '0.6s',
                animationDelay: '0.2s',
                animationTimingFunction: 'cubic-bezier(0.12, 0.8, 0.3, 1)',
                animationFillMode: 'forwards',
                '@keyframes echoBurst': {
                  '0%': {
                    opacity: 1,
                    transform: 'translate(-50%, -50%) scale(0.05)',
                  },
                  '25%': { opacity: 1 },
                  '100%': {
                    opacity: 0,
                    transform: 'translate(-50%, -50%) scale(var(--burst-scale))',
                  },
                },
              }}
            />
          )}
        </Box>
      </Box>
    </Box>
  );
};

const renderEnhancingEchoComponent = (harmonyData: HarmonyData) => {
  const echo = harmonyData.enhancingEcho;
  return (
    <EnhancingEchoComponent
      attunedType={echo?.attunedType}
      lastOutcome={echo?.lastOutcome}
      lastActionType={echo?.lastActionType}
      pulseKey={echo?.pulseKey ?? 0}
    />
  );
};

export const enhancingEchoHarmony: HarmonyTypeConfig = {
  name: 'Enhancing Echo',
  description: `Use your actions in echoing pairs to maintain <name>Harmony</name>.
  <br/>
  The first action of a pair <name>attunes</name> to its type. The next action then resolves:
  <li><good>Echo</good> (the same type again): Gain <good>10</good> <name>Harmony</name> and reduce costs by <good>50%</good> for <name>Qi Pool</name> and <name>Stability</name> for that action.</li>
  <li><name>Discord</name> (any other type): Lose <num>10</num> <name>Harmony</name> and increase costs by <num>100%</num> for <name>Qi Pool</name> and <name>Stability</name> for that action. The pair <red>fails</red> and the attunement is lost.</li>`,
  shortDescription:
    'Work your actions in echoing pairs. Repeat a type to echo it and cut its cost; switch types and the echo breaks.',
  processEffect: processEnhancingEchoEffect,
  initEffect: initEnhancingEchoEffect,
  // Echo and discord scale Qi Pool and Stability cost identically, so both hooks
  // share one calculation.
  qiCostMultiplier: enhancingEchoCostMultiplier,
  stabilityCostMultiplier: enhancingEchoCostMultiplier,
  renderComponent: renderEnhancingEchoComponent,
  icon: Repeat,
  iconColour: 'rgb(255, 214, 120)',
  iconBorderColour: '#b8720f',
  complexityMultiplier: 1.3,
  unlockFlag: enhancingEchoCompleted,
  statTable: harmonyStatTables.enhancingEcho,
};
