import { changeMaxStability } from '../store/slices/crafting/changeMaxStability';
import { harmonyStatTables } from './statTables';
/* eslint-disable react-refresh/only-export-components */
import React from 'react';
import { Box, Typography } from '@mui/material';
import { MusicNote } from '@mui/icons-material';
import { HarmonyTypeConfig } from '../types/crafting';
import { CraftingBuff, CraftingTechnique } from '../types';
import { HarmonyData, ProgressState, CraftingState } from '../types/craftingState';
import { CraftingEntity } from '../types/entity';
import { CraftingTechniqueType } from '../types/craftingTechnique';
import { captivatingCadenceCompleted } from '../data/quests/pathOfSublimeCrafting';
import { t, tr } from '../util/translation';
import captivatingCadenceImg from '../assets/ui/captivatingCadence.png';
import {
  HarmonyFrame,
  harmonyChargeColors,
  HARMONY_BEHIND_Z,
  HARMONY_FRONT_Z,
} from './HarmonyFrame';
import { craftingTechniqueTypeToName } from '../types/crafting';
import { caifengRobes } from '../data/items/clothing/caifengRobes';

const ACTION_TYPES: CraftingTechniqueType[] = ['fusion', 'refine', 'stabilize', 'support'];
const HARMONY_PER_CHAIN = 3;
const CADENCE_STAT_PER_CHAIN = 0.02;
const FAILED_HARMONY_PENALTY = 50;
const CADENCE_BUFF_NAME = 'Captivating Cadence Chain';

export const processCaptivatingCadenceEffect = (
  harmonyData: HarmonyData,
  technique: CraftingTechnique,
  progressState: ProgressState,
  entity: CraftingEntity,
  state: CraftingState,
) => {
  entity.buffs = entity.buffs.filter((buff) => buff.name !== CADENCE_BUFF_NAME);

  harmonyData.captivatingCadence = harmonyData.captivatingCadence ?? {
    lastAction: undefined,
    chain: 0,
  };
  const data = harmonyData.captivatingCadence;
  const actionName = t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType');

  data.pulseKey = (data.pulseKey ?? 0) + 1;

  if (data.lastAction === technique.type) {
    const lostChain = data.chain;
    data.chain = 0;
    data.lastOutcome = 'break';
    progressState.harmony -= FAILED_HARMONY_PENALTY;
    if (state.recipeStats)
      changeMaxStability(-1, entity, progressState, entity.animations, state.recipeStats, state);

    state.craftingLog.push(
      t(
        'Captivating Cadence: <red>{type}</red> repeats! Chain lost: <red>{chain}</red>, <red>-{harmony}</red> harmony, <red>-1</red> max stability',
        {
          type: actionName,
          chain: lostChain,
          harmony: FAILED_HARMONY_PENALTY,
        },
      ),
    );
  } else {
    data.chain += 1;
    data.lastOutcome = 'build';

    if (data.chain === 1) {
      state.craftingLog.push(
        t('Captivating Cadence: <info>{type}</info> begins the chain.', {
          type: actionName,
        }),
      );
    } else {
      const harmonyGain = HARMONY_PER_CHAIN * data.chain;
      progressState.harmony += harmonyGain;
      state.craftingLog.push(
        t(
          'Captivating Cadence: <info>{type}</info> extends the chain to <info>{chain}</info>. <gold>+{gain}</gold> harmony',
          {
            type: actionName,
            chain: data.chain,
            gain: harmonyGain,
          },
        ),
      );
    }
  }

  data.lastAction = technique.type;
  harmonyData.recommendedTechniqueTypes = ACTION_TYPES.filter((type) => type !== data.lastAction);

  if (data.chain > 0) {
    const cadenceBuff: CraftingBuff = {
      name: CADENCE_BUFF_NAME,
      displayName: tr('Captivating Cadence', {}, 'craftingBuff'),
      icon: caifengRobes.icon,
      canStack: true,
      stats: {
        intensity: {
          value: CADENCE_STAT_PER_CHAIN,
          stat: 'intensity',
          scaling: 'stacks',
        },
        control: {
          value: CADENCE_STAT_PER_CHAIN,
          stat: 'control',
          scaling: 'stacks',
        },
      },
      effects: [],
      onFusion: [],
      onRefine: [],
      stacks: data.chain,
      displayLocation: 'none',
    };

    entity.buffs = [cadenceBuff, ...entity.buffs];
  }
};

const initCaptivatingCadenceEffect = (harmonyData: HarmonyData) => {
  harmonyData.captivatingCadence = {
    lastAction: undefined,
    chain: 0,
  };
  harmonyData.recommendedTechniqueTypes = [];
};

const CHIME_MARKERS: {
  type: CraftingTechniqueType;
  left: string;
  top: string;
}[] = [
  { type: 'fusion', left: '50.26%', top: '16.57%' },
  { type: 'refine', left: '60.43%', top: '16.57%' },
  { type: 'stabilize', left: '70.5%', top: '16.57%' },
  { type: 'support', left: '80.78%', top: '16.57%' },
];

const CaptivatingCadenceComponent: React.FC<{
  chain: number;
  lastAction: CraftingTechniqueType | undefined;
  lastOutcome: 'build' | 'break' | undefined;
  pulseKey: number;
}> = ({ chain, lastAction, lastOutcome, pulseKey }) => (
  <HarmonyFrame image={captivatingCadenceImg} id="captivating-cadence">
    {lastOutcome === 'break' && (
      <Box
        key={`break-${pulseKey}`}
        sx={{
          position: 'absolute',
          left: '39.4%',
          top: '7.5%',
          width: '60.5%',
          height: '17%',
          borderRadius: '16%',
          boxShadow: '0 0 12px 4px red',
          animation: 'cadenceBreak 0.45s ease-out',
          '@keyframes cadenceBreak': {
            '0%': { opacity: 1 },
            '100%': { opacity: 0 },
          },
        }}
        style={{
          zIndex: HARMONY_FRONT_Z,
        }}
      />
    )}

    {CHIME_MARKERS.map((marker) => {
      const isValid = marker.type !== lastAction;
      const isNewest = !isValid && lastOutcome === 'build';
      return (
        <Box
          key={`${marker.type}-${isNewest ? pulseKey : 0}`}
          sx={{
            position: 'absolute',
            transform: 'translate(-50%, -50%)',
            width: '7.2%',
            aspectRatio: '1',
            borderRadius: '50%',
            animationDuration: '0.65s',
            animationTimingFunction: 'ease-out',
            '@keyframes cadenceChime': {
              '0%': {
                transform: 'translate(-50%, -50%) scale(0.75)',
                opacity: 1,
              },
              '60%': {
                transform: 'translate(-50%, -50%) scale(1.12)',
                opacity: 0.9,
              },
              '100%': {
                transform: 'translate(-50%, -50%) scale(1)',
                opacity: 0.75,
              },
            },
          }}
          style={{
            opacity: isValid ? 0.8 : 1,
            zIndex: HARMONY_BEHIND_Z,
            left: marker.left,
            top: marker.top,
            background: isValid ? harmonyChargeColors[marker.type] : 'rgb(50, 50, 50)',
            boxShadow: isValid ? `0 0 8px ${harmonyChargeColors[marker.type]}` : undefined,
            animationName: isNewest ? 'cadenceChime' : undefined,
          }}
        />
      );
    })}

    <Typography
      sx={{
        position: 'absolute',
        left: '90.91%',
        top: '16.57%',
        transform: 'translate(-50%, -50%)',
        fontSize: '150%',
        fontFamily: 'fancyFont',
        fontWeight: 'bold',
        lineHeight: 1,
        textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
      }}
      style={{
        zIndex: HARMONY_FRONT_Z,
        color: chain > 0 ? '#fff4b5' : '#738b78',
      }}
    >
      {chain}
    </Typography>
  </HarmonyFrame>
);

const renderCaptivatingCadenceComponent = (harmonyData: HarmonyData) => {
  const cadence = harmonyData.captivatingCadence;
  return (
    <CaptivatingCadenceComponent
      chain={cadence?.chain ?? 0}
      lastAction={cadence?.lastAction}
      lastOutcome={cadence?.lastOutcome}
      pulseKey={cadence?.pulseKey ?? 0}
    />
  );
};

export const captivatingCadenceHarmony: HarmonyTypeConfig = {
  name: 'Captivating Cadence',
  description: `Build a <name>Cadence</name> by changing action types.
    <br/>
    <li>The first action starts the chain at <num>1</num> chain point.</li>
    <li>Using an action type different from the previous action increases the chain and grants <good>3</good> <name>Harmony</name> for each point in the chain.</li>
    <li>Each chain point grants <good>+2%</good> <name>Qi Intensity</name> and <name>Qi Control</name>.</li>
    <li>Repeating the previous action type resets the chain, loses <num>50</num> <name>Harmony</name>, and reduces max <name>Stability</name> by <num>1</num>.</li>`,
  shortDescription:
    'Build power through variety. Changing action types strengthens the cadence, while repeating the previous type breaks it.',
  processEffect: processCaptivatingCadenceEffect,
  initEffect: initCaptivatingCadenceEffect,
  renderComponent: renderCaptivatingCadenceComponent,
  icon: MusicNote,
  iconColour: 'rgb(157, 255, 205)',
  iconBorderColour: 'rgb(188, 132, 32)',
  complexityMultiplier: 1.5,
  unlockFlag: captivatingCadenceCompleted,
  statTable: harmonyStatTables.captivatingCadence,
};
