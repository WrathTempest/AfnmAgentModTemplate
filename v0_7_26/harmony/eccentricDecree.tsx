import { harmonyStatTables } from './statTables';
/* eslint-disable react-refresh/only-export-components */
import React from 'react';
import { Box } from '@mui/material';
import { infusedCauldron } from '../data/items/artefacts/infusedCauldron';
import { CraftingEntity, CraftingBuff, CraftingTechnique } from '../types';
import { HarmonyData, ProgressState, CraftingState } from '../types/craftingState';
import { HarmonyTypeConfig } from '../types/crafting';
import harmonyImg from '../assets/ui/eccentricDecree.png';
import energyOverlayImg from '../assets/ui/energyOverlay.png';
import { HarmonyFrame, HARMONY_BEHIND_Z, HARMONY_FRONT_Z } from './HarmonyFrame';
import Crack from '../assets/crack1.svg?react';
import { t } from '../util/translation';
import {
  getMaxCompletion,
  getMaxPerfection,
  getBonusAndChance,
  getMaxStepsBoost,
} from '../util/craftingUtils';
import { eccentricDecreeCompleted } from '../data/quests/pathOfSublimeCrafting';
import { Balance } from '@mui/icons-material';
import { safeUrlEncode } from '../util/safeUrlEncode';

type FocusedBar = 'completion' | 'perfection';

// Match the crafting screen's completion (green) / perfection (cyan) bar colours.
const focusColors: Record<FocusedBar, string> = {
  completion: 'rgba(8, 206, 24, 1)',
  perfection: 'rgba(8, 206, 206, 1)',
};

const focusBarName: Record<FocusedBar, string> = {
  completion: 'Completion',
  perfection: 'Perfection',
};

const DECREE_FOCUS_BUFF = 'Decree Focus';

// The focused bar grants +50% to the stat that drives it: intensity feeds
// completion, control feeds perfection.
const setDecreeFocusBuff = (focusedBar: FocusedBar, entity: CraftingEntity) => {
  const buff: CraftingBuff = {
    name: DECREE_FOCUS_BUFF,
    icon: infusedCauldron.icon,
    canStack: false,
    stats:
      focusedBar === 'completion'
        ? { intensity: { value: 0.5, stat: 'intensity' } }
        : { control: { value: 0.5, stat: 'control' } },
    effects: [],
    onFusion: [],
    onRefine: [],
    stacks: 1,
    displayLocation: 'none',
  };

  entity.buffs = [buff, ...entity.buffs.filter((e) => e.name !== DECREE_FOCUS_BUFF)];
};

/** Per-instance Eccentric Decree handler fired from `changeCompletion` /
 *  `changePerfection`. Scores the focused bonus / wrong-bar penalty against
 *  the delta from the previous individual change (not the end-of-turn
 *  aggregate) and updates the one-shot pulse/crack visuals. Focus stays fixed
 *  for the whole action and flips in `processEccentricDecreeTurnEffect`.
 *  Registered as the harmony's `onBarChange`. */
export const processEccentricDecreeEffect = (
  _bar: 'completion' | 'perfection',
  harmonyData: HarmonyData,
  progressState: ProgressState,
  entity: CraftingEntity,
  state: CraftingState,
) => {
  harmonyData.eccentricDecree = harmonyData.eccentricDecree || {
    focusedBar: 'completion',
    lastCompletion: progressState.completion,
    lastPerfection: progressState.perfection,
  };
  const data = harmonyData.eccentricDecree;

  // Clamp to the flat maxima so a bar sitting at its cap stops paying out
  // (processTurn clamps completion/perfection to these maxima after us).
  const recipeStats = state.recipeStats!;
  const maxStepsBoost = getMaxStepsBoost(entity);
  const maxCompletion = getMaxCompletion(
    state.recipe!,
    recipeStats,
    entity.realm,
    maxStepsBoost,
  ).flat;
  const maxPerfection = getMaxPerfection(
    state.recipe!,
    recipeStats,
    entity.realm,
    maxStepsBoost,
  ).flat;
  const curCompletion = Math.min(maxCompletion, Math.max(0, Math.floor(progressState.completion)));
  const curPerfection = Math.min(maxPerfection, Math.max(0, Math.floor(progressState.perfection)));

  const prevCompletion = data.lastCompletion;
  const prevPerfection = data.lastPerfection;

  // Older saves have no action-start snapshot. Seed it before recording this
  // first change so a threshold crossed by this action is still detected.
  data.actionStartCompletion ??= prevCompletion;
  data.actionStartPerfection ??= prevPerfection;

  const completionDelta = curCompletion - prevCompletion;
  const perfectionDelta = curPerfection - prevPerfection;

  const focusedDelta = data.focusedBar === 'completion' ? completionDelta : perfectionDelta;
  const otherDelta = data.focusedBar === 'completion' ? perfectionDelta : completionDelta;
  const otherBar: FocusedBar = data.focusedBar === 'completion' ? 'perfection' : 'completion';

  const focusedRaised = focusedDelta > 0;
  const strayed = otherDelta > 0;

  if (focusedRaised || strayed) {
    // First bar change of a new turn: clear the previous turn's stale
    // pulse/crack so they only show for the turn that earned them.
    if (data.lastVisualStep !== progressState.step) {
      data.pulseBar = undefined;
      data.crackBar = undefined;
    }
    data.pulseKey = (data.pulseKey ?? 0) + 1;
    if (focusedRaised) data.pulseBar = data.focusedBar;
    if (strayed) data.crackBar = otherBar;
    data.lastVisualStep = progressState.step;
  }

  if (focusedRaised) {
    progressState.harmony += 5;
    state.craftingLog.push(
      t('Eccentric Decree: <info>{bar}</info> advanced. <gold>+5</gold> harmony', {
        bar: t(focusBarName[data.focusedBar]),
      }),
    );
  }

  if (strayed) {
    progressState.harmony -= 15;
    entity.stats.pool -= 15;
    state.craftingLog.push(
      t(
        'Eccentric Decree: strayed to <red>{bar}</red>. <red>-15</red> harmony, <red>-15</red> Qi Pool',
        { bar: t(focusBarName[otherBar]) },
      ),
    );
  }

  data.lastCompletion = curCompletion;
  data.lastPerfection = curPerfection;

  setDecreeFocusBuff(data.focusedBar, entity);
  harmonyData.recommendedTechniqueTypes =
    data.focusedBar === 'completion' ? ['fusion'] : ['refine'];
};

/** Per-turn hook for Eccentric Decree. Per-instance scoring and visuals live
 *  in `processEccentricDecreeEffect` (registered as the harmony's
 *  `onBarChange`); this hook just keeps the focus buff and recommended
 *  technique types in sync with the focused bar in case the buff was cleared
 *  or the recipe's harmony bookkeeping was reset mid-turn. */
const processEccentricDecreeTurnEffect = (
  harmonyData: HarmonyData,
  _technique: CraftingTechnique,
  progressState: ProgressState,
  entity: CraftingEntity,
  state: CraftingState,
) => {
  harmonyData.eccentricDecree = harmonyData.eccentricDecree || {
    focusedBar: 'completion',
    lastCompletion: progressState.completion,
    lastPerfection: progressState.perfection,
  };
  const data = harmonyData.eccentricDecree;

  // Resolve the completed action against its starting focus. One technique can
  // produce several same-bar changes, so a threshold crossed by an early effect
  // must not make a later effect from that action count as straying.
  const recipeStats = state.recipeStats!;
  const maxStepsBoost = getMaxStepsBoost(entity);
  const maxCompletion = getMaxCompletion(
    state.recipe!,
    recipeStats,
    entity.realm,
    maxStepsBoost,
  ).flat;
  const maxPerfection = getMaxPerfection(
    state.recipe!,
    recipeStats,
    entity.realm,
    maxStepsBoost,
  ).flat;
  const curCompletion = Math.min(maxCompletion, Math.max(0, Math.floor(progressState.completion)));
  const curPerfection = Math.min(maxPerfection, Math.max(0, Math.floor(progressState.perfection)));
  const actionStartCompletion = Math.min(
    maxCompletion,
    Math.max(0, Math.floor(data.actionStartCompletion ?? data.lastCompletion)),
  );
  const actionStartPerfection = Math.min(
    maxPerfection,
    Math.max(0, Math.floor(data.actionStartPerfection ?? data.lastPerfection)),
  );
  const focusedTarget =
    data.focusedBar === 'completion' ? recipeStats.completion : recipeStats.perfection;
  const actionStartFocused =
    data.focusedBar === 'completion' ? actionStartCompletion : actionStartPerfection;
  const currentFocused = data.focusedBar === 'completion' ? curCompletion : curPerfection;
  const actionStartCrossings = getBonusAndChance(actionStartFocused, focusedTarget).guaranteed;
  const currentCrossings = getBonusAndChance(currentFocused, focusedTarget).guaranteed;
  if (currentCrossings > actionStartCrossings) {
    data.focusedBar = data.focusedBar === 'completion' ? 'perfection' : 'completion';
    state.craftingLog.push(
      t('Eccentric Decree: bar filled! Focus flips to <info>{bar}</info>', {
        bar: t(focusBarName[data.focusedBar]),
      }),
    );
  }

  data.lastCompletion = curCompletion;
  data.lastPerfection = curPerfection;
  data.actionStartCompletion = curCompletion;
  data.actionStartPerfection = curPerfection;

  setDecreeFocusBuff(data.focusedBar, entity);
  harmonyData.recommendedTechniqueTypes =
    data.focusedBar === 'completion' ? ['fusion'] : ['refine'];
};

const initEccentricDecreeEffect = (harmonyData: HarmonyData, entity: CraftingEntity) => {
  harmonyData.eccentricDecree = {
    focusedBar: 'completion',
    lastCompletion: 0,
    lastPerfection: 0,
    actionStartCompletion: 0,
    actionStartPerfection: 0,
  };
  setDecreeFocusBuff('completion', entity);
  harmonyData.recommendedTechniqueTypes = ['fusion'];
};

// Shared geometry for a decree bar, so the colour fill, energy overlay, and the
// one-shot pulse/crack layers all sit exactly on top of each other.
const barPosition = (left: string): React.CSSProperties => ({
  position: 'absolute',
  left,
  top: '16%',
  transform: 'translate(-50%, -50%)',
  width: '30%',
  height: '7%',
});

const DecreeBar: React.FC<{
  bar: FocusedBar;
  left: string;
  focused: boolean;
  pulseKey: number;
  pulse: boolean;
  crack: boolean;
}> = ({ bar, left, focused, pulseKey, pulse, crack }) => {
  const pos = barPosition(left);
  return (
    <>
      {/* Bar colour */}
      <Box
        sx={{
          transition: 'filter 1s ease-out',
        }}
        style={{
          zIndex: HARMONY_BEHIND_Z,
          ...pos,
          background: focusColors[bar],
          filter: focused ? undefined : 'brightness(0.1)',
        }}
      />
      {/* Energy texture overlay */}
      <Box
        sx={{
          backgroundSize: '500px auto',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: `50% 50%`,
          pointerEvents: 'none',
          mixBlendMode: 'overlay',
          opacity: 0.2,
        }}
        style={{
          backgroundImage: `url(${safeUrlEncode(energyOverlayImg)})`,
          zIndex: HARMONY_BEHIND_Z,
          ...pos,
        }}
      />
      {/* Pulse: the correctly-raised bar swells and fades. Keyed by pulseKey so
          an identical outcome replays the animation. */}
      {pulse && (
        <Box
          key={`pulse-${pulseKey}`}
          sx={{
            pointerEvents: 'none',
            opacity: 0,
            animationName: 'decreePulse',
            animationDuration: '0.7s',
            animationTimingFunction: 'cubic-bezier(0.2, 0.8, 0.3, 1)',
            animationFillMode: 'forwards',
            '@keyframes decreePulse': {
              '0%': {
                opacity: 0.9,
                transform: 'translate(-50%, -50%) scale(1, 1)',
              },
              '100%': {
                opacity: 0,
                transform: 'translate(-50%, -50%) scale(1.15, 2.6)',
              },
            },
          }}
          style={{
            zIndex: HARMONY_FRONT_Z,
            ...pos,
            background: focusColors[bar],
            boxShadow: `0 0 12px 3px ${focusColors[bar]}`,
          }}
        />
      )}
      {/* Cracks flash on the strayed-onto bar, mirroring the stability cracks. */}
      {crack && (
        <Box
          key={`crack-${pulseKey}`}
          sx={{
            pointerEvents: 'none',
            overflow: 'hidden',
            opacity: 0,
            animationName: 'decreeCrackFlash',
            animationDuration: '0.9s',
            animationTimingFunction: 'ease-out',
            animationFillMode: 'forwards',
            '@keyframes decreeCrackFlash': {
              '0%': { opacity: 0 },
              '12%': { opacity: 0.95 },
              '100%': { opacity: 0 },
            },
          }}
          style={{
            zIndex: HARMONY_FRONT_Z,
            ...pos,
          }}
        >
          <Crack
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: '100%',
              height: 'auto',
              fill: 'red',
            }}
          />
        </Box>
      )}
    </>
  );
};

const EccentricDecreeComponent: React.FC<{
  focusedBar: FocusedBar;
  pulseKey: number;
  pulseBar: FocusedBar | undefined;
  crackBar: FocusedBar | undefined;
}> = ({ focusedBar, pulseKey, pulseBar, crackBar }) => {
  return (
    <HarmonyFrame image={harmonyImg} id="eccentric-decree">
      <DecreeBar
        bar="completion"
        left="35%"
        focused={focusedBar === 'completion'}
        pulseKey={pulseKey}
        pulse={pulseBar === 'completion'}
        crack={crackBar === 'completion'}
      />
      <DecreeBar
        bar="perfection"
        left="65%"
        focused={focusedBar === 'perfection'}
        pulseKey={pulseKey}
        pulse={pulseBar === 'perfection'}
        crack={crackBar === 'perfection'}
      />
    </HarmonyFrame>
  );
};

const renderEccentricDecreeComponent = (harmonyData: HarmonyData) => {
  const decree = harmonyData.eccentricDecree;
  return (
    <EccentricDecreeComponent
      focusedBar={decree?.focusedBar ?? 'completion'}
      pulseKey={decree?.pulseKey ?? 0}
      pulseBar={decree?.pulseBar}
      crackBar={decree?.crackBar}
    />
  );
};

export const eccentricDecreeHarmony: HarmonyTypeConfig = {
  name: 'Eccentric Decree',
  description: `Pour your focus into one bar at a time to maintain <name>Harmony</name>. The decree begins on <name>Completion</name>.
  <br/>
  <li>Raising the <good>focused</good> bar grants <good>5</good> <name>Harmony</name>.</li>
  <li>Raising the <name>other</name> bar loses <num>15</num> <name>Harmony</name> and <num>15</num> <name>Qi Pool</name>.</li>
  <li>The focused bar grants <good>+50%</good> of the stat that drives it: <name>Qi Intensity</name> for <name>Completion</name>, <name>Qi Control</name> for <name>Perfection</name>.</li>
  <br/>
  When the focused bar fills to <num>100%</num>, the decree flips to the other bar.`,
  shortDescription:
    'Pour your focus into one bar at a time. Raise the focused bar for reward, stray to the other and it costs you, and the focus flips each time a bar fills.',
  processEffect: processEccentricDecreeTurnEffect,
  onBarChange: processEccentricDecreeEffect,
  initEffect: initEccentricDecreeEffect,
  renderComponent: renderEccentricDecreeComponent,
  icon: Balance,
  iconColour: 'rgb(120, 220, 255)',
  iconBorderColour: '#0f6fb8',
  complexityMultiplier: 1,
  unlockFlag: eccentricDecreeCompleted,
  statTable: harmonyStatTables.eccentricDecree,
};
