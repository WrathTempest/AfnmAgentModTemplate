import { changeMaxStability } from '../store/slices/crafting/changeMaxStability';
import { harmonyStatTables } from './statTables';
/* eslint-disable react-refresh/only-export-components */
import React from 'react';
import { Box, Typography } from '@mui/material';
import { lingwenBrush } from '../data/items/artefacts/lingwenBrush';
import { CraftingEntity, CraftingBuff, CraftingTechnique, CraftingTechniqueType } from '../types';
import { HarmonyData, ProgressState, CraftingState } from '../types/craftingState';
import { HarmonyTypeConfig } from '../types/crafting';
import inscribedPatternsImg from '../assets/ui/inscribedPatterns.png';
import {
  HarmonyFrame,
  harmonyChargeColors,
  HARMONY_BEHIND_Z,
  HARMONY_FRONT_Z,
} from './HarmonyFrame';
import { t, tr } from '../util/translation';
import { craftingTechniqueTypeToName } from '../types/crafting';
import { inscribedPatternsCompleted } from '../data/quests/pathOfSublimeCrafting';
import { Gesture } from '@mui/icons-material';

const generateInscribedPatternBlock = (): CraftingTechniqueType[] => {
  return ['stabilize', 'support', 'fusion', 'refine', 'refine'];
};

const processInscribedPatternsEffect = (
  harmonyData: HarmonyData,
  technique: CraftingTechnique,
  progressState: ProgressState,
  entity: CraftingEntity,
  state: CraftingState,
) => {
  harmonyData.inscribedPatterns = harmonyData.inscribedPatterns || {
    currentBlock: generateInscribedPatternBlock(),
    completedBlocks: 0,
    stacks: 0,
  };

  // Check if the technique type is in the current block
  const techniqueIndex = harmonyData.inscribedPatterns.currentBlock.indexOf(technique.type);

  if (techniqueIndex !== -1) {
    // Remove the used technique from the current block
    harmonyData.inscribedPatterns.currentBlock.splice(techniqueIndex, 1);
    harmonyData.inscribedPatterns.stacks += 1;
    progressState.harmony += 10;

    state.craftingLog.push(
      t(
        'Inscribed Pattern: <goldenrod>{type}</goldenrod> used! Actions remaining: <goldenrod>{remaining}</goldenrod> <gold>+10</gold> harmony',
        {
          type: t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType'),
          remaining: harmonyData.inscribedPatterns.currentBlock.length,
        },
      ),
    );

    // Check if block is complete
    if (harmonyData.inscribedPatterns.currentBlock.length === 0) {
      harmonyData.inscribedPatterns.completedBlocks += 1;
      harmonyData.inscribedPatterns.currentBlock = generateInscribedPatternBlock();

      state.craftingLog.push(
        t('Inscribed Pattern: Block completed! Total blocks: <goldenrod>{blocks}</goldenrod>', {
          blocks: harmonyData.inscribedPatterns.completedBlocks,
        }),
      );
    }
  } else {
    // Wrong technique type - apply penalty
    harmonyData.inscribedPatterns.stacks = Math.floor(harmonyData.inscribedPatterns.stacks * 0.5);
    progressState.harmony -= 20;

    // Apply permanent penalties by reducing current max values
    if (state.recipeStats)
      changeMaxStability(-1, entity, progressState, entity.animations, state.recipeStats, state);
    entity.stats.pool -= 25;

    state.craftingLog.push(
      t(
        'Inscribed Pattern: <red>{type}</red> not in current block! Stacks halved: <red>{stacks}</red> <red>-20</red> harmony, <red>-1</red> max stability, <red>-25</red> qi pool',
        {
          type: t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType'),
          stacks: harmonyData.inscribedPatterns.stacks,
        },
      ),
    );
  }

  // Update the buff with current stacks
  const buff: CraftingBuff = {
    name: 'Inscription',
    displayName: tr('Inscription', {}, 'craftingBuff'),
    icon: lingwenBrush.icon,
    canStack: true,
    stats: {
      control: {
        value: 0.02,
        stat: 'control',
        scaling: 'stacks',
      },
      intensity: {
        value: 0.02,
        stat: 'intensity',
        scaling: 'stacks',
      },
    },
    effects: [],
    onFusion: [],
    onRefine: [],
    stacks: harmonyData.inscribedPatterns.stacks,
    displayLocation: 'none',
  };

  entity.buffs = [buff, ...entity.buffs.filter((e) => e.name !== 'Inscription')];

  // Set recommended technique types to current block
  harmonyData.recommendedTechniqueTypes = [...harmonyData.inscribedPatterns.currentBlock];
};

const initInscribedPatternsEffect = (harmonyData: HarmonyData) => {
  harmonyData.inscribedPatterns = {
    currentBlock: generateInscribedPatternBlock(),
    completedBlocks: 0,
    stacks: 0,
  };

  harmonyData.recommendedTechniqueTypes = [...harmonyData.inscribedPatterns.currentBlock];
};

// Each rune slot in the medallion art, as a centre point in % of the frame. The
// array order (and the index-1 "second refine" rule below) matches the pattern
// logic, so do not reorder.
const blockPositions: {
  cx: number;
  cy: number;
  type: CraftingTechniqueType;
}[] = [
  { cx: 72.5, cy: 20.85, type: 'refine' }, // bottom-left
  { cx: 84.16, cy: 20.96, type: 'refine' }, // bottom-right
  { cx: 72.58, cy: 9.51, type: 'fusion' }, // top-left
  { cx: 78.45, cy: 6.63, type: 'stabilize' }, // top-centre
  { cx: 84.31, cy: 9.57, type: 'support' }, // top-right
];

const InscribedPatternComponent: React.FC<{
  currentBlock: CraftingTechniqueType[];
  stacks: number;
}> = ({ currentBlock, stacks }) => {
  return (
    <HarmonyFrame image={inscribedPatternsImg} id="inscribed-patterns">
      {blockPositions.map((e, i) => {
        let isActive = currentBlock.includes(e.type);
        if (i === 1 && currentBlock.filter((c) => c === 'refine').length < 2) {
          isActive = false;
        }

        return (
          <Box
            key={`${e.type}-${i}`}
            style={{
              zIndex: HARMONY_BEHIND_Z,
              background: isActive ? harmonyChargeColors[e.type] : 'rgb(50, 50, 50)',
              left: `${e.cx}%`,
              top: `${e.cy}%`,
            }}
            sx={{
              position: 'absolute',
              transform: 'translate(-50%, -50%)',
              width: '5%',
              aspectRatio: '1',
              borderRadius: '50%',
              transition: 'background 0.5s ease-out',
            }}
          />
        );
      })}

      <Typography
        sx={{
          position: 'absolute',
          left: '78.4%',
          top: '15.1%',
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
        {stacks}
      </Typography>
    </HarmonyFrame>
  );
};

const renderInscriptionComponent = (harmonyData: HarmonyData) => {
  const currentBlock = harmonyData.inscribedPatterns?.currentBlock || [];
  const stacks = harmonyData.inscribedPatterns?.stacks || 0;

  return <InscribedPatternComponent currentBlock={currentBlock} stacks={stacks} />;
};

export const inscriptionHarmony: HarmonyTypeConfig = {
  name: 'Inscribed Patterns',
  description: `Follow the inscribed pattern blocks to maintain <name>Harmony</name>.
  <br/>
  Each block contains <num>5</num> required action types: <num>1</num> <stabilize>Stabilize</stabilize>, <num>1</num> <support>Support</support>, <num>1</num> <fusion>Fusion</fusion>, and <num>2</num> <refine>Refine</refine>.
  <br/>
  Use actions in any order to complete the block.

  <li><good>Valid Action</good>: Gain <good>10</good> <name>Harmony</name> and a stacking <good>+2%</good> <name>Qi Intensity</name> and <name>Qi Control</name>.</li>
  <li><name>Invalid Action</name>: Lose <num>20</num> <name>Harmony</name>, half your stacks, <num>1</num> max <name>Stability</name>, and <num>25</num> <name>Qi Pool</name>.</li>`,
  shortDescription:
    'Train in ancient geometric designs. Complete pattern blocks with precise combinations of actions.',
  processEffect: processInscribedPatternsEffect,
  initEffect: initInscribedPatternsEffect,
  renderComponent: renderInscriptionComponent,
  icon: Gesture,
  iconColour: 'rgb(255, 232, 105)',
  iconBorderColour: '#cf7b0c',
  complexityMultiplier: 0.9,
  unlockFlag: inscribedPatternsCompleted,
  statTable: harmonyStatTables.inscription,
};
