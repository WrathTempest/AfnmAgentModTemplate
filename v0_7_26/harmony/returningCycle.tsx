/* eslint-disable react-refresh/only-export-components */
import React from 'react';
import { Box, Typography } from '@mui/material';
import { Loop } from '@mui/icons-material';
import { CraftingBuff, CraftingEntity, CraftingTechnique } from '../types';
import { HarmonyTypeConfig } from '../types/crafting';
import {
  CraftingActionResolution,
  CraftingState,
  HarmonyData,
  ProgressState,
  ReturningCycleData,
} from '../types/craftingState';
import { returningCycleUnlocked } from '../data/flags/coreFormationVaultFlags';
import { harmonyStatTables } from './statTables';
import { HarmonyFrame, HARMONY_BEHIND_Z, HARMONY_FRONT_Z } from './HarmonyFrame';
import { t, tr } from '../util/translation';
import harmonyImg from '../assets/ui/returningCycle.png';
import precisionIcon from '../assets/item/cauldron/cauldronBuffs/precision.png';

const CHARGE_POOL_FRACTION = 0.1;
const UPKEEP_HARMONY_PER_CHARGE = 3;
const UPKEEP_POOL_FRACTION_PER_CHARGE = 0.03;
const HARMONY_PER_RELEASED_CHARGE = 10;
const PRECISION_STACKS_PER_CHARGE = 5;
const CRIT_CHANCE_PER_STACK = 1;
const RETURNED_PRECISION_BUFF_NAME = 'Returned Precision';

const makeCycleData = (entity: CraftingEntity): ReturningCycleData => ({
  charges: 0,
  storedQi: 0,
  chargeSize: Math.max(1, entity.stats.maxpool * CHARGE_POOL_FRACTION),
});

const getCycleData = (harmonyData: HarmonyData, entity: CraftingEntity): ReturningCycleData => {
  const cycle = harmonyData.returningCycle;
  // Reset obsolete in-progress saves from the former three-action-sequence design.
  if (
    !cycle ||
    !Number.isFinite(cycle.charges) ||
    !Number.isFinite(cycle.storedQi) ||
    !Number.isFinite(cycle.chargeSize) ||
    cycle.chargeSize <= 0
  ) {
    const initialized = makeCycleData(entity);
    harmonyData.returningCycle = initialized;
    return initialized;
  }
  return cycle;
};

const returnedPrecisionBuff: CraftingBuff = {
  name: RETURNED_PRECISION_BUFF_NAME,
  displayName: tr('Returned Precision', {}, 'craftingBuff'),
  icon: precisionIcon,
  canStack: true,
  stats: {
    critchance: {
      value: CRIT_CHANCE_PER_STACK,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  effects: [{ kind: 'addStack', stacks: { value: -1, stat: undefined } }],
  stacks: 1,
  displayLocation: 'avatar',
};

const addReturnedPrecision = (stacks: number, entity: CraftingEntity) => {
  // Expired crafting buffs remain in inactiveBuffs for the buff bar's exit
  // animation. Remove the old instance before reactivating it so the stale
  // zero-stack copy cannot override the new one in the buff display cache.
  entity.inactiveBuffs = entity.inactiveBuffs?.filter(
    (buff) => buff.name !== RETURNED_PRECISION_BUFF_NAME,
  );

  const existingIndex = entity.buffs.findIndex(
    (buff) => buff.name === RETURNED_PRECISION_BUFF_NAME,
  );
  if (existingIndex >= 0) {
    entity.buffs = entity.buffs.map((buff, index) =>
      index === existingIndex ? { ...buff, stacks: buff.stacks + stacks } : buff,
    );
    return;
  }
  entity.buffs = [{ ...returnedPrecisionBuff, stacks }, ...entity.buffs];
};

export const processReturningCycleEffect = (
  harmonyData: HarmonyData,
  technique: CraftingTechnique,
  progressState: ProgressState,
  entity: CraftingEntity,
  state: CraftingState,
  actionResolution?: CraftingActionResolution,
) => {
  const cycle = getCycleData(harmonyData, entity);
  cycle.pulseKey = (cycle.pulseKey ?? 0) + 1;
  harmonyData.recommendedTechniqueTypes = [];

  const paidQi = Math.max(0, actionResolution?.poolCost ?? 0);
  cycle.storedQi += paidQi;
  const gainedCharges = Math.floor((cycle.storedQi + cycle.chargeSize * 1e-9) / cycle.chargeSize);
  if (gainedCharges > 0) {
    cycle.charges += gainedCharges;
    cycle.storedQi = Math.max(0, cycle.storedQi - gainedCharges * cycle.chargeSize);
    cycle.lastOutcome = 'charge';
  } else {
    cycle.lastOutcome = 'drain';
  }

  if (cycle.charges > 0) {
    const harmonyLoss = cycle.charges * UPKEEP_HARMONY_PER_CHARGE;
    const poolLoss =
      cycle.charges * cycle.chargeSize * (UPKEEP_POOL_FRACTION_PER_CHARGE / CHARGE_POOL_FRACTION);
    progressState.harmony -= harmonyLoss;
    entity.stats.pool = Math.max(0, entity.stats.pool - poolLoss);

    state.craftingLog.push(
      t(
        'Returning Cycle: [[{charges} | 1 : {charges} active Charge | {charges} active Charges]] consume <red>{harmony}</red> harmony and <red>{pool}</red> Qi Pool.',
        {
          charges: cycle.charges,
          harmony: harmonyLoss,
          pool: poolLoss,
        },
      ),
    );
  }

  if (technique.type !== 'stabilize') return;

  const releasedCharges = cycle.charges;
  cycle.charges = 0;
  cycle.lastOutcome = 'release';

  if (releasedCharges > 0) {
    const harmonyGain = releasedCharges * HARMONY_PER_RELEASED_CHARGE;
    const precisionStacks = releasedCharges * PRECISION_STACKS_PER_CHARGE;
    progressState.harmony += harmonyGain;
    addReturnedPrecision(precisionStacks, entity);
    state.craftingLog.push(
      t(
        'Returning Cycle: Released {charges} [[{charges} | 1 : Charge | Charges]]. <gold>+{harmony}</gold> harmony and <good>+{stacks}</good> Returned Precision.',
        {
          charges: releasedCharges,
          harmony: harmonyGain,
          stacks: precisionStacks,
        },
      ),
    );
  }
};

const initReturningCycleEffect = (harmonyData: HarmonyData, entity: CraftingEntity) => {
  harmonyData.returningCycle = makeCycleData(entity);
  harmonyData.recommendedTechniqueTypes = [];
  entity.buffs = entity.buffs.filter((buff) => buff.name !== RETURNED_PRECISION_BUFF_NAME);
};

const ReturningCycleComponent: React.FC<{
  cycle: ReturningCycleData | undefined;
}> = ({ cycle }) => {
  const charges = cycle?.charges ?? 0;
  const nextChargeProgress =
    cycle && Number.isFinite(cycle.storedQi) && Number.isFinite(cycle.chargeSize)
      ? Math.min(1, cycle.storedQi / cycle.chargeSize)
      : 0;
  const chargeDigits = String(charges).length;
  const countScale = Math.min(1, 3 / chargeDigits);
  const chargeLightLevel = Math.log2(charges + 1);
  const chargeBrightness = 0.7 + chargeLightLevel * 0.16;
  const chargeGlow = 4 + chargeLightLevel * 5;

  return (
    <HarmonyFrame image={harmonyImg} id="returning-cycle">
      {/* The narrow chamber fills with Qi toward the next Charge. */}
      <Box
        sx={{
          position: 'absolute',
          left: '90.6%',
          top: '10.7%',
          width: '4.2%',
          height: '26.6%',
          borderRadius: '10%',
          overflow: 'hidden',
          pointerEvents: 'none',
          background: '#160b1f',
        }}
        style={{
          zIndex: HARMONY_BEHIND_Z,
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            transition: 'height 0.3s ease-out',
            background: 'linear-gradient(to top, #2e0969ff, #710a97ff)',
            boxShadow: '0 0 5px rgba(113, 10, 151, 0.9)',
          }}
          style={{
            height: `${nextChargeProgress * 100}%`,
          }}
        />
      </Box>

      {/* The oval records the Charges currently held. Each Charge increases its
          purple light without imposing a visual cap on the counter. */}
      <Box
        sx={{
          position: 'absolute',
          left: '69%',
          top: '2%',
          width: '20%',
          height: '14%',
          borderRadius: '50%',
          pointerEvents: 'none',
          transition: 'background 0.25s ease-out, filter 0.25s ease-out, box-shadow 0.25s ease-out',
        }}
        style={{
          zIndex: HARMONY_BEHIND_Z,
          background:
            charges > 0
              ? 'radial-gradient(circle at 50% 45%, #f4cfff 0%, #c238e8 48%, #4d076d 100%)'
              : 'radial-gradient(circle at 50% 45%, #3b2144 0%, #24152c 75%)',
          filter: `brightness(${chargeBrightness})`,
          boxShadow:
            charges > 0
              ? `inset 0 0 6px #f1b7ff, 0 0 ${chargeGlow}px rgba(207, 56, 255, 0.95)`
              : undefined,
        }}
      />

      <Typography
        aria-label={t('Returning Cycle Charges: {charges}', { charges })}
        sx={{
          position: 'absolute',
          left: '78.4%',
          top: '9.2%',
          fontSize: '145%',
          lineHeight: 1,
          fontFamily: 'fancyFont',
          fontWeight: 'bold',
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
        }}
        style={{
          zIndex: HARMONY_FRONT_Z,
          transform: `translate(-50%, -50%) scaleX(${countScale})`,
          color: charges > 0 ? '#fff0ff' : '#8c668f',
        }}
      >
        {charges}
      </Typography>
    </HarmonyFrame>
  );
};

const renderReturningCycle = (harmonyData: HarmonyData) => (
  <ReturningCycleComponent cycle={harmonyData.returningCycle} />
);

export const returningCycleHarmony: HarmonyTypeConfig = {
  name: 'Returning Cycle',
  description: `Store all <name>Qi Pool</name> spent. Every <num>10%</num> of your starting <name>Qi Pool</name> spent grants <num>1</num> <name>Charge</name>. After each action, lose <num>3</num> <name>Harmony</name> and <num>3%</num> of your starting <name>Qi Pool</name> per charge.
  <br/>
  <br/>
  Using a <stabilize>Stabilize</stabilize> action expends all charges:
  <li>Gain <good>10</good> <name>Harmony</name> per Charge.</li>
  <li>Gain <good>5</good> stacks of <name>Returned Precision</name> per Charge.</li>
  <br/>
  Each stack of <name>Returned Precision</name> grants <good>+1%</good> <name>Crit Chance</name> and loses <num>1</num> stack after each action.`,
  shortDescription:
    'Spend Qi to gain uncapped Charges, then stabilize to convert them into harmony and crit chance.',
  initEffect: initReturningCycleEffect,
  processEffect: processReturningCycleEffect,
  renderComponent: renderReturningCycle,
  icon: Loop,
  iconColour: '#75cbd0',
  iconBorderColour: '#28777c',
  complexityMultiplier: 1.3,
  unlockFlag: returningCycleUnlocked,
  statTable: harmonyStatTables.returningCycle,
};
