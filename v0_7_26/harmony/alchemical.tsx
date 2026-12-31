import { harmonyStatTables } from './statTables';
/* eslint-disable react-refresh/only-export-components */
import React, { useState, useEffect } from 'react';
import { Box } from '@mui/material';
import { elixirs } from '../data/items/elixir/elixirs';
import { CraftingEntity, CraftingBuff, CraftingTechnique, CraftingTechniqueType } from '../types';
import { HarmonyData, ProgressState, CraftingState } from '../types/craftingState';
import { HarmonyTypeConfig } from '../types/crafting';
import alchemicalArtsImg from '../assets/ui/alchemicalArts.png';
import {
  HarmonyFrame,
  harmonyChargeColors,
  HARMONY_BEHIND_Z,
  HARMONY_FRONT_Z,
} from './HarmonyFrame';
import { t } from '../util/translation';
import { craftingTechniqueTypeToName } from '../types/crafting';
import { alchemicalArtsCompleted } from '../data/quests/pathOfSublimeCrafting';

import { Science } from '@mui/icons-material';

interface AlchemicalArtCombo {
  charges: [CraftingTechniqueType, CraftingTechniqueType, CraftingTechniqueType];
  effect: (entity: CraftingEntity) => void;
}

const alchemicalArtCombos: AlchemicalArtCombo[] = [
  {
    charges: ['fusion', 'refine', 'support'],
    effect: (entity) => {
      const buff: CraftingBuff = {
        name: 'Reaction',
        icon: elixirs[0].icon,
        canStack: false,
        stats: {
          stabilityCostReduction: {
            value: 25,
            stat: undefined,
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      };

      entity.buffs = [buff, ...entity.buffs.filter((e) => e.name !== 'Reaction')];
    },
  },
  {
    charges: ['fusion', 'refine', 'refine'],
    effect: (entity) => {
      const buff: CraftingBuff = {
        name: 'Reaction',
        icon: elixirs[0].icon,
        canStack: false,
        stats: {
          intensity: {
            value: 0.25,
            stat: 'intensity',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      };

      entity.buffs = [buff, ...entity.buffs.filter((e) => e.name !== 'Reaction')];
    },
  },
  {
    charges: ['fusion', 'fusion', 'refine'],
    effect: (entity) => {
      const buff: CraftingBuff = {
        name: 'Reaction',
        icon: elixirs[0].icon,
        canStack: false,
        stats: {
          control: {
            value: 0.25,
            stat: 'control',
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      };

      entity.buffs = [buff, ...entity.buffs.filter((e) => e.name !== 'Reaction')];
    },
  },
  {
    charges: ['fusion', 'refine', 'stabilize'],
    effect: (entity) => {
      const buff: CraftingBuff = {
        name: 'Reaction',
        icon: elixirs[0].icon,
        canStack: false,
        stats: {
          critchance: {
            value: 25,
            stat: undefined,
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      };

      entity.buffs = [buff, ...entity.buffs.filter((e) => e.name !== 'Reaction')];
    },
  },
  {
    charges: ['refine', 'refine', 'support'],
    effect: (entity) => {
      const buff: CraftingBuff = {
        name: 'Reaction',
        icon: elixirs[0].icon,
        canStack: false,
        stats: {
          qiCostReduction: {
            value: 25,
            stat: undefined,
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      };

      entity.buffs = [buff, ...entity.buffs.filter((e) => e.name !== 'Reaction')];
    },
  },
  {
    charges: ['refine', 'stabilize', 'support'],
    effect: (entity) => {
      const buff: CraftingBuff = {
        name: 'Reaction',
        icon: elixirs[0].icon,
        canStack: false,
        stats: {
          successChanceBonus: {
            value: 0.25,
            stat: undefined,
          },
        },
        effects: [],
        onFusion: [],
        onRefine: [],
        stacks: 1,
        displayLocation: 'none',
      };

      entity.buffs = [buff, ...entity.buffs.filter((e) => e.name !== 'Reaction')];
    },
  },
];

const getNextValidChargeTypes = (charges: CraftingTechniqueType[]): CraftingTechniqueType[] => {
  const currentFilledCharges = charges.filter((charge) => charge);
  if (currentFilledCharges.length >= 3 || currentFilledCharges.length === 0) return [];

  // Get all possible next charge types that would lead to valid combos
  const validNextCharges = new Set<CraftingTechniqueType>();

  for (const combo of alchemicalArtCombos) {
    let comboCharges = [...combo.charges];

    let missingCharge = false;
    for (const c of charges) {
      // remove first instance of each charge type from the combo
      const index = comboCharges.indexOf(c);

      if (index === -1) {
        missingCharge = true;
        break; // If any charge is missing, this combo can't be formed
      }

      comboCharges.splice(index, 1);
    }

    if (missingCharge) {
      continue;
    }

    comboCharges.forEach((c) => {
      validNextCharges.add(c);
    });
  }

  return Array.from(validNextCharges).sort(); // Sort for consistent display order
};

const processAlchemicalArtsEffect = (
  harmonyData: HarmonyData,
  technique: CraftingTechnique,
  progressState: ProgressState,
  entity: CraftingEntity,
  state: CraftingState,
) => {
  harmonyData.alchemicalArts = harmonyData.alchemicalArts || {
    charges: [],
    lastCombo: [],
  };

  harmonyData.alchemicalArts.charges.push(technique.type);
  harmonyData.alchemicalArts.charges.sort();

  // Log the charge added
  state.craftingLog.push(
    t('Alchemical Arts: Added <purple>{type}</purple> charge ({count}/3)', {
      type: t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType'),
      count: harmonyData.alchemicalArts.charges.length,
    }),
  );

  if (
    harmonyData.alchemicalArts.charges.length > 0 &&
    harmonyData.alchemicalArts.charges.length < 3
  ) {
    harmonyData.recommendedTechniqueTypes = getNextValidChargeTypes(
      harmonyData.alchemicalArts.charges,
    );
  } else {
    harmonyData.recommendedTechniqueTypes = [];
  }

  if (harmonyData.alchemicalArts.charges.length < 3) {
    return;
  }

  const charges = harmonyData.alchemicalArts.charges.slice(-3);
  const matchingCombo = alchemicalArtCombos.find(
    (combo) => combo.charges.sort().join(',') === charges.join(','),
  );

  if (matchingCombo) {
    matchingCombo.effect(entity);
    progressState.harmony += 20;
    state.craftingLog.push(
      t(
        'Alchemical Reaction: <purple>{charges}</purple> = <success>Success!</success> <gold>+20</gold> harmony',
        {
          charges: charges
            .map((c) => t(craftingTechniqueTypeToName[c], {}, 'craftingTechniqueType'))
            .join(' + '),
        },
      ),
    );
  } else {
    const buff: CraftingBuff = {
      name: 'Reaction',
      icon: elixirs[0].icon,
      canStack: false,
      stats: {
        control: {
          value: -0.25,
          stat: 'control',
        },
      },
      effects: [],
      onFusion: [],
      onRefine: [],
      stacks: 1,
      displayLocation: 'none',
    };

    entity.buffs = [buff, ...entity.buffs.filter((e) => e.name !== 'Reaction')];

    progressState.harmony -= 20;
    state.craftingLog.push(
      t(
        'Alchemical Reaction: <purple>{charges}</purple> = <red>Failed!</red> <red>-20</red> harmony',
        {
          charges: charges
            .map((c) => t(craftingTechniqueTypeToName[c], {}, 'craftingTechniqueType'))
            .join(' + '),
        },
      ),
    );
  }

  harmonyData.alchemicalArts.lastCombo = charges;
  harmonyData.alchemicalArts.charges = [];
};

const initAlchemicalArtsEffect = (harmonyData: HarmonyData) => {
  harmonyData.alchemicalArts = { charges: [], lastCombo: [] };
  harmonyData.recommendedTechniqueTypes = [];
};

// Slot rectangles in % of the frame, aligned to the three transparent windows
// in the art so the coloured charges show through them.
const chargePositions: { x: number; y: number; w: number; h: number }[] = [
  { x: 34.38, y: 3.07, w: 10.16, h: 12.68 },
  { x: 44.92, y: 3.07, w: 10.16, h: 12.68 },
  { x: 55.47, y: 3.07, w: 10.16, h: 12.68 },
];

const AlchemicalArtsComponent: React.FC<{
  charges: CraftingTechniqueType[];
  lastCombo: CraftingTechniqueType[];
  validNextCharges: CraftingTechniqueType[];
}> = ({ charges, lastCombo, validNextCharges }) => {
  const [showLastCombo, setShowLastCombo] = useState(false);
  const [_fadeKey, setFadeKey] = useState(0);

  // Check if charges array is empty (no charges or all undefined)
  const chargesEmpty = charges.every((charge) => !charge);

  // Effect to restart fade animation when charges become empty
  useEffect(() => {
    if (chargesEmpty && lastCombo.length > 0) {
      setShowLastCombo(true);
      setFadeKey((prev) => prev + 1); // Force re-render to restart animation

      // Hide after fade completes
      const timer = setTimeout(() => {
        setShowLastCombo(false);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [chargesEmpty, lastCombo]);

  const nextSlot = chargePositions[charges.filter((charge) => charge).length];

  return (
    <HarmonyFrame image={alchemicalArtsImg} id="alchemical-arts">
      {/* Render charge meter with 3 slots */}
      {[0, 1, 2].map((index) => {
        const charge = charges[index];
        const isEmpty = !charge;
        const color = isEmpty ? '#333' : harmonyChargeColors[charge];

        const chargePos = chargePositions[index];

        return (
          <Box
            key={index}
            sx={{
              position: 'absolute',
              transition: 'all 0.6s ease',
            }}
            style={{
              zIndex: HARMONY_BEHIND_Z,
              left: `${chargePos.x}%`,
              top: `${chargePos.y}%`,
              width: `${chargePos.w}%`,
              height: `${chargePos.h}%`,
              background: isEmpty ? '#333' : `radial-gradient(circle, ${color} 60%, black 100%)`,
            }}
          />
        );
      })}

      {showLastCombo &&
        lastCombo.map((charge, index) => {
          const isEmpty = !charge;
          const color = isEmpty ? '#333' : harmonyChargeColors[charge];

          const chargePos = chargePositions[index];

          return (
            <Box
              key={index}
              sx={{
                position: 'absolute',
                animation: 'fadeOut 1s ease-out forwards',
                '@keyframes fadeOut': {
                  '0%': {
                    opacity: 1,
                  },
                  '100%': {
                    opacity: 0,
                  },
                },
              }}
              style={{
                zIndex: HARMONY_BEHIND_Z,
                left: `${chargePos.x}%`,
                top: `${chargePos.y}%`,
                width: `${chargePos.w}%`,
                height: `${chargePos.h}%`,
                background: `radial-gradient(circle, ${color} 60%, black 100%)`,
              }}
            />
          );
        })}

      {/* Render preview of valid next charges under the next unfilled slot */}
      {validNextCharges.length > 0 && nextSlot && (
        <Box
          style={{
            zIndex: HARMONY_FRONT_Z,
            left: `${nextSlot.x + nextSlot.w / 2}%`,
          }}
          sx={{
            position: 'absolute',
            top: '16.5%',
            width: '6%',
            height: '16%',
            transform: 'translateX(-50%)',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              top: 0,
              transform: 'translateX(-50%)',
              width: '10%',
              height: '28%',
              background: 'gold',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: '32%',
              left: 0,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            {validNextCharges.map((chargeType) => (
              <Box
                key={chargeType}
                sx={{
                  width: '60%',
                  aspectRatio: '1',
                  borderRadius: '50%',
                  border: '2px solid gold',
                }}
                style={{
                  background: `radial-gradient(circle, ${harmonyChargeColors[chargeType]} 40%, black 100%)`,
                }}
              />
            ))}
          </Box>
        </Box>
      )}
    </HarmonyFrame>
  );
};

const renderAlchemicalComponent = (harmonyData: HarmonyData) => {
  const charges = harmonyData.alchemicalArts?.charges || [];
  const lastCombo = harmonyData.alchemicalArts?.lastCombo || [];
  const validNextCharges = harmonyData.recommendedTechniqueTypes || [];

  return (
    <AlchemicalArtsComponent
      charges={charges}
      lastCombo={lastCombo}
      validNextCharges={validNextCharges}
    />
  );
};

export const alchemicalHarmony: HarmonyTypeConfig = {
  name: 'Alchemical Arts',
  description: `Mix the energies of different actions to maintain <name>Harmony</name>.
  <br/>
  Each action used creates a charge of the corresponding type. After <num>3</num> charges are formed (<name>in any order</name>) they merge to grant 20 <name>Harmony</name> and produce a unique effect until the next combination:
  <li><fusion>Fusion</fusion> + <refine>Refine</refine> + <support>Support</support>: Gain <num>25%</num> <name>Stability Cost Reduction</name>.</li>
  <li><fusion>Fusion</fusion> + <refine>Refine</refine> + <refine>Refine</refine>: Gain <num>+25%</num> <name>Qi Intensity</name>.</li>
  <li><fusion>Fusion</fusion> + <fusion>Fusion</fusion> + <refine>Refine</refine>: Gain <num>+25%</num> <name>Qi Control</name>.</li>
  <li><fusion>Fusion</fusion> + <refine>Refine</refine> + <stabilize>Stabilize</stabilize>: Gain <num>+25%</num> <name>Crit Chance</name>.</li>
  <li><refine>Refine</refine> + <refine>Refine</refine> + <support>Support</support>: Gain <num>25%</num> <name>Qi Cost Reduction</name>.</li>
  <li><refine>Refine</refine> + <stabilize>Stabilize</stabilize> + <support>Support</support>: Gain <num>+25%</num> <name>Action Success Chance</name>.</li>
  <br/>
  If you do not produce a valid combination, instead lose <num>20</num> <name>Harmony</name> and <num>-25%</num> <name>Qi Control</name>.
  `,
  shortDescription:
    'Practice the art of guided transformation. Combine three different action types to create powerful synergies.',
  processEffect: processAlchemicalArtsEffect,
  initEffect: initAlchemicalArtsEffect,
  renderComponent: renderAlchemicalComponent,
  icon: Science,
  iconColour: 'rgb(116, 255, 162)',
  iconBorderColour: 'rgb(19, 151, 63)',
  complexityMultiplier: 1.2,
  unlockFlag: alchemicalArtsCompleted,
  statTable: harmonyStatTables.alchemical,
};
