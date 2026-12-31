import { harmonyStatTables } from './statTables';
/* eslint-disable react-refresh/only-export-components */
import React from 'react';
import { Box, Typography } from '@mui/material';
import { flames } from '../data/items/flames/flames';
import { CraftingEntity, CraftingBuff, CraftingTechnique } from '../types';
import { HarmonyData, ProgressState, CraftingState } from '../types/craftingState';
import { HarmonyTypeConfig } from '../types/crafting';
import forgeWorksImg from '../assets/ui/forgeWorks.png';
import { HarmonyFrame, HARMONY_BEHIND_Z, HARMONY_FRONT_Z } from './HarmonyFrame';
import { t } from '../util/translation';
import { forgeWorksCompleted } from '../data/quests/pathOfSublimeCrafting';
import { LocalFireDepartment } from '@mui/icons-material';

const setForgeworksBuff = (heat: number, entity: CraftingEntity) => {
  if (heat >= 4 && heat <= 6) {
    const perfectHeatBuff: CraftingBuff = {
      name: 'Heat (Perfect)',
      icon: flames[0].icon,
      canStack: false,
      stats: {
        control: {
          value: 0.5,
          stat: 'control',
        },
        intensity: {
          value: 0.5,
          stat: 'intensity',
        },
      },
      effects: [],
      onFusion: [],
      onRefine: [],
      stacks: 1,
      displayLocation: 'none',
    };

    entity.buffs = [perfectHeatBuff, ...entity.buffs.filter((e) => !e.name.startsWith('Heat ('))];
  } else if ((heat >= 2 && heat <= 3) || (heat >= 7 && heat <= 9)) {
    if (heat < 5) {
      const heatBuff: CraftingBuff = {
        name: 'Heat (Low)',
        icon: flames[0].icon,
        canStack: false,
        stats: {
          control: {
            value: -0.5,
            stat: 'control',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      };

      entity.buffs = [heatBuff, ...entity.buffs.filter((e) => !e.name.startsWith('Heat ('))];
    } else {
      const heatBuff: CraftingBuff = {
        name: 'Heat (High)',
        icon: flames[0].icon,
        canStack: false,
        stats: {
          intensity: {
            value: -0.5,
            stat: 'intensity',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      };

      entity.buffs = [heatBuff, ...entity.buffs.filter((e) => !e.name.startsWith('Heat ('))];
    }
  } else if (heat === 0 || heat === 10) {
    if (heat === 0) {
      const heatBuff: CraftingBuff = {
        name: 'Heat (Frozen)',
        icon: flames[0].icon,
        canStack: false,
        stats: {
          control: {
            value: -10,
            stat: 'control',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      };

      entity.buffs = [heatBuff, ...entity.buffs.filter((e) => !e.name.startsWith('Heat ('))];
    } else {
      const heatBuff: CraftingBuff = {
        name: 'Heat (Burning)',
        icon: flames[0].icon,
        canStack: false,
        stats: {
          intensity: {
            value: -10,
            stat: 'intensity',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      };

      entity.buffs = [heatBuff, ...entity.buffs.filter((e) => !e.name.startsWith('Heat ('))];
    }
  }
};

const processForgeWorksEffect = (
  harmonyData: HarmonyData,
  technique: CraftingTechnique,
  progressState: ProgressState,
  entity: CraftingEntity,
  state: CraftingState,
) => {
  harmonyData.forgeWorks = harmonyData.forgeWorks || {
    heat: 0,
  };

  const previousHeat = harmonyData.forgeWorks.heat;

  if (technique.type === 'fusion') {
    harmonyData.forgeWorks.heat += 2;
  } else {
    harmonyData.forgeWorks.heat -= 1;
  }

  if (harmonyData.forgeWorks.heat < 0) {
    harmonyData.forgeWorks.heat = 0;
  }

  if (harmonyData.forgeWorks.heat > 10) {
    harmonyData.forgeWorks.heat = 10;
  }

  // Log heat change
  const heatChange = harmonyData.forgeWorks.heat - previousHeat;
  state.craftingLog.push(
    t('Forge Works Heat: <heat>{sign}{change}</heat> (<heat>{current}/10</heat>)', {
      sign: heatChange > 0 ? '+' : '',
      change: heatChange,
      current: harmonyData.forgeWorks.heat,
    }),
  );

  // Between 4-6, increase progress harmony by 10
  if (harmonyData.forgeWorks.heat >= 4 && harmonyData.forgeWorks.heat <= 6) {
    progressState.harmony += 10;
    state.craftingLog.push(t('Perfect Heat Zone: <gold>+10</gold> harmony'));
  }
  // if (2-3 or 7-9), decrease progress harmony by 10
  else if (
    (harmonyData.forgeWorks.heat >= 2 && harmonyData.forgeWorks.heat <= 3) ||
    (harmonyData.forgeWorks.heat >= 7 && harmonyData.forgeWorks.heat <= 9)
  ) {
    progressState.harmony -= 10;
    state.craftingLog.push(t('Suboptimal Heat: <red>-10</red> harmony'));
  }
  // if (0-1 or 10), decrease progress harmony by 20
  else if (harmonyData.forgeWorks.heat === 0 || harmonyData.forgeWorks.heat === 10) {
    progressState.harmony -= 20;
    state.craftingLog.push(t('Extreme Heat: <red>-20</red> harmony'));
  }

  setForgeworksBuff(harmonyData.forgeWorks.heat, entity);

  if (harmonyData.forgeWorks.heat <= 4) {
    harmonyData.recommendedTechniqueTypes = ['fusion'];
  } else {
    harmonyData.recommendedTechniqueTypes = ['refine', 'support', 'stabilize'];
  }
};

const initForgeWorksEffect = (harmonyData: HarmonyData, entity: CraftingEntity) => {
  harmonyData.forgeWorks = {
    heat: 0,
  };

  setForgeworksBuff(0, entity);
  harmonyData.recommendedTechniqueTypes = ['fusion'];
};

const getHeatColor = (heat: number): string => {
  if (heat >= 4 && heat <= 6) {
    return 'rgb(0, 255, 0)';
  }
  return 'red';
};

const calculateDialValues = (value: number, maxValue: number) => {
  const clampedValue = Math.max(0, Math.min(maxValue, value));
  const percentage = clampedValue / maxValue;
  const isInSweetSpot = clampedValue >= 4 && clampedValue <= 6;
  const dialColor = getHeatColor(clampedValue);

  return {
    clampedValue,
    percentage,
    isInSweetSpot,
    dialColor,
  };
};

const ForgeWorksComponent: React.FC<{
  value: number;
  maxValue?: number;
}> = ({ value, maxValue = 10 }) => {
  const calculations = calculateDialValues(value, maxValue);
  // Heat gauge fills the thermometer channel in the art (% of the frame).
  const GAUGE_LEFT = 83.59;
  const GAUGE_WIDTH = 7.81;
  const GAUGE_BOTTOM = 44.5;
  const GAUGE_HEIGHT = 38.05;
  return (
    <HarmonyFrame image={forgeWorksImg} id="forge">
      {/* Gauge track */}
      <Box
        sx={{
          position: 'absolute',
          background: 'rgb(50, 50, 50)',
        }}
        style={{
          left: `${GAUGE_LEFT}%`,
          bottom: `${GAUGE_BOTTOM}%`,
          width: `${GAUGE_WIDTH}%`,
          height: `${GAUGE_HEIGHT}%`,
          zIndex: HARMONY_BEHIND_Z,
        }}
      />
      {/* Gauge fill */}
      <Box
        sx={{
          position: 'absolute',
          transition: 'height 0.5s ease-out, background 0.5s ease-out',
        }}
        style={{
          left: `${GAUGE_LEFT}%`,
          bottom: `${GAUGE_BOTTOM}%`,
          width: `${GAUGE_WIDTH}%`,
          zIndex: HARMONY_BEHIND_Z,
          height: `${GAUGE_HEIGHT * calculations.percentage}%`,
          background: calculations.dialColor,
        }}
      />

      <Typography
        sx={{
          position: 'absolute',
          top: '4.34%',
          left: '87.5%',
          transform: 'translateX(-50%)',
          fontSize: '200%',
          fontFamily: 'fancyFont',
          textAlign: 'center',
          fontWeight: 'bold',
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
        }}
        style={{
          zIndex: HARMONY_FRONT_Z,
          color:
            calculations.clampedValue >= 4 && calculations.clampedValue <= 6 ? 'lime' : '#fa4b00',
        }}
      >
        {value}
      </Typography>
    </HarmonyFrame>
  );
};

const renderForgeComponent = (harmonyData: HarmonyData) => {
  const heat = harmonyData.forgeWorks?.heat || 0;
  return <ForgeWorksComponent value={heat} maxValue={10} />;
};

export const forgeHarmony: HarmonyTypeConfig = {
  name: 'Forge Works',
  description: `Maintain the heat of the cauldron to maintain <name>Harmony</name>.
    <br/>
    <fusion>Fusion</fusion> actions increase the heat by <num>2</num>, and all other actions decrease it by <num>1</num>.
    <br/>
    <br/>
    After each action, gain the following effects based on the current heat:
    <li><num>0</num>: Lose <num>20</num> <name>Harmony</name> and <num>-1000%</num> <name>Qi Control</name>.</li>
    <li><num>1-3</num>: Lose <num>10</num> <name>Harmony</name> and <num>-50%</num> <name>Qi Control</name>.</li>
    <li><good>4-6</good>: Gain <good>10</good> <name>Harmony</name> and <good>+50%</good> <name>Qi Intensity</name> and <name>Qi Control</name>.</li>
    <li><num>7-9</num>: Lose <num>10</num> <name>Harmony</name> and <num>-50%</num> <name>Qi Intensity</name>.</li>
    <li><num>10</num>: Lose <num>20</num> <name>Harmony</name> and <num>-1000%</num> <name>Qi Intensity</name>.</li>
    `,
  shortDescription:
    'Master the dance of heat and action. Fusion techniques stoke the spiritual flames while others consume that energy.',
  processEffect: processForgeWorksEffect,
  initEffect: initForgeWorksEffect,
  renderComponent: renderForgeComponent,
  icon: LocalFireDepartment,
  iconColour: 'rgb(255, 187, 0)',
  iconBorderColour: 'rgb(64, 210, 255)',
  complexityMultiplier: 1.2,
  unlockFlag: forgeWorksCompleted,
  statTable: harmonyStatTables.forge,
};
