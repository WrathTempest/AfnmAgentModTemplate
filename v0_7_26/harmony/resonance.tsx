import { harmonyStatTables } from './statTables';
/* eslint-disable react-refresh/only-export-components */
import React from 'react';
import { Box, Typography } from '@mui/material';
import { infusedCauldron } from '../data/items/artefacts/infusedCauldron';
import { CraftingEntity, CraftingBuff, CraftingTechnique, CraftingTechniqueType } from '../types';
import { HarmonyData, ProgressState, CraftingState } from '../types/craftingState';
import { HarmonyTypeConfig } from '../types/crafting';
import spiritualResonanceImg from '../assets/ui/spiritualResonance.png';
import {
  HarmonyFrame,
  harmonyChargeColors,
  HARMONY_BEHIND_Z,
  HARMONY_FRONT_Z,
} from './HarmonyFrame';
import { t } from '../util/translation';
import { craftingTechniqueTypeToName } from '../types/crafting';
import { spiritualResonanceCompleted } from '../data/quests/pathOfSublimeCrafting';
import { GraphicEq } from '@mui/icons-material';

const processResonanceEffect = (
  harmonyData: HarmonyData,
  technique: CraftingTechnique,
  progressState: ProgressState,
  entity: CraftingEntity,
  state: CraftingState,
) => {
  entity.buffs = entity.buffs.filter((e) => e.name !== 'Resonance');

  if (!harmonyData.resonance?.resonance) {
    harmonyData.resonance = {
      resonance: technique.type,
      strength: 1,
      pendingCount: 0,
    };
    state.craftingLog.push(
      t('Resonance: Started with <info>{type}</info> (Strength: <info>1</info>)', {
        type: t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType'),
      }),
    );
  } else if (harmonyData.resonance.resonance === technique.type) {
    // Same technique type - increase strength and reset pending
    harmonyData.resonance.strength += 1;
    harmonyData.resonance.pendingResonance = undefined;
    harmonyData.resonance.pendingCount = 0;

    const harmonyGain = 3 * harmonyData.resonance.strength;
    progressState.harmony += harmonyGain;

    state.craftingLog.push(
      t(
        'Resonance: <info>{type}</info> continues! Strength: <info>{strength}</info> <gold>+{gain}</gold> harmony',
        {
          type: t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType'),
          strength: harmonyData.resonance.strength,
          gain: harmonyGain,
        },
      ),
    );
  } else {
    // Different technique type

    // Check if it's the same as pending (continuing a resonance change)
    const isContinuingChange = harmonyData.resonance.pendingResonance === technique.type;
    const isSecondOfChange = isContinuingChange && harmonyData.resonance.pendingCount === 1;

    // Apply penalty unless it's the second technique of a resonance change
    if (!isSecondOfChange) {
      progressState.harmony -= 9;
      progressState.stability -= 3;
      harmonyData.resonance.strength = Math.max(0, harmonyData.resonance.strength - 1);
    }

    if (isContinuingChange) {
      harmonyData.resonance.pendingCount += 1;

      if (harmonyData.resonance.pendingCount >= 2) {
        // Switch resonance after 2 consecutive uses
        const oldType = harmonyData.resonance.resonance;
        harmonyData.resonance.resonance = technique.type;

        harmonyData.resonance.pendingResonance = undefined;
        harmonyData.resonance.pendingCount = 0;

        state.craftingLog.push(
          t('Resonance: <red>{oldType}</red> → <info>{newType}</info> changed!', {
            oldType: t(craftingTechniqueTypeToName[oldType], {}, 'craftingTechniqueType'),
            newType: t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType'),
          }),
        );
      } else {
        // This is the second use (no penalty)
        state.craftingLog.push(
          t('Resonance: <orange>{type}</orange> disrupting... ({count}/2)', {
            type: t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType'),
            count: harmonyData.resonance.pendingCount,
          }),
        );
      }
    } else {
      // New pending technique type (first disruption - has penalty)
      harmonyData.resonance.pendingResonance = technique.type;
      harmonyData.resonance.pendingCount = 1;

      state.craftingLog.push(
        t(
          'Resonance: <orange>{type}</orange> disrupting... ({count}/2) <red>-15</red> harmony, <red>-3</red> stability',
          {
            type: t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType'),
            count: harmonyData.resonance.pendingCount,
          },
        ),
      );
    }
  }

  const buff: CraftingBuff = {
    name: 'Resonance',
    icon: infusedCauldron.icon,
    canStack: true,
    stats: {
      critchance: {
        value: 3,
        stat: undefined,
        scaling: 'stacks',
      },
      successChanceBonus: {
        value: 0.03,
        stat: undefined,
        scaling: 'stacks',
      },
    },
    effects: [],
    onFusion: [],
    onRefine: [],
    stacks: harmonyData.resonance.strength,
    displayLocation: 'none',
  };

  entity.buffs = [buff, ...entity.buffs];

  if (harmonyData.resonance.resonance) {
    harmonyData.recommendedTechniqueTypes = [harmonyData.resonance.resonance];
  } else {
    harmonyData.recommendedTechniqueTypes = [];
  }
};

const initResonanceEffect = (harmonyData: HarmonyData) => {
  harmonyData.resonance = {
    resonance: undefined,
    strength: 0,
    pendingCount: 0,
  };
  harmonyData.recommendedTechniqueTypes = [];
};

const ResonanceComponent: React.FC<{
  resonance: CraftingTechniqueType | undefined;
  strength: number;
}> = ({ resonance, strength }) => {
  return (
    <HarmonyFrame image={spiritualResonanceImg} id="spiritual-resonance">
      {/* Resonance colour, shown as a ring around the central gem */}
      <Box
        sx={{
          position: 'absolute',
          left: '83.74%',
          top: '19.28%',
          transform: 'translate(-50%, -50%)',
          width: '23.44%',
          aspectRatio: '1',
          borderRadius: '50%',
          border: '4px solid #C79947',
        }}
        style={{
          zIndex: HARMONY_BEHIND_Z,
          background: resonance ? harmonyChargeColors[resonance] : 'rgb(50, 50, 50)',
        }}
      />

      <Typography
        sx={{
          position: 'absolute',
          left: '83.74%',
          top: '19.28%',
          transform: 'translate(-50%, -50%)',
          color: 'white',
          fontSize: '200%',
          fontFamily: 'fancyFont',
          textAlign: 'center',
          fontWeight: 'bold',
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
        }}
        style={{
          zIndex: HARMONY_FRONT_Z,
        }}
      >
        {strength}
      </Typography>
    </HarmonyFrame>
  );
};

const renderResonanceComponent = (harmonyData: HarmonyData) => {
  return (
    <ResonanceComponent
      resonance={harmonyData.resonance?.resonance}
      strength={harmonyData.resonance?.strength ?? 0}
    />
  );
};

export const resonanceHarmony: HarmonyTypeConfig = {
  name: 'Spiritual Resonance',
  description: `Build the resonance of singular action types to maintain <name>Harmony</name>.
  <br/>
  Each time you perform an action that matches the resonance gain a resonance point, and the following effects:
  <li>Gain <good>3</good> <name>Harmony</name> per resonance point.</li>
  <li>Gain <good>+3%</good> <name>Crit Chance</name> per resonance point.</li>
  <li>Gain <good>+3%</good> <name>Action Success Chance</name> per resonance point.</li>
  When using a different action type, the first use will disrupt your resonance and lose <num>9</num> <name>Harmony</name>, <num>1</num> resonance point and <num>3</num> <name>Stability</name>. Using a second action of that same type will change the resonance without penalty.`,
  shortDescription:
    'Build power through consistency. Repeated action types create resonance while switching disrupts the flow.',
  processEffect: processResonanceEffect,
  initEffect: initResonanceEffect,
  renderComponent: renderResonanceComponent,
  icon: GraphicEq,
  iconColour: 'rgb(236, 161, 255)',
  iconBorderColour: '#b80fc7',
  complexityMultiplier: 1.3,
  unlockFlag: spiritualResonanceCompleted,
  statTable: harmonyStatTables.resonance,
};
