import { Box, Typography } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { Breakthrough } from '../../types';
import { t } from '../../util/translation';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { getBreakthroughCharisma } from '../../util/getBreakthroughCharisma';
import { getForgingBreakthroughStats } from '../../util/getForgingBreakthroughStats';

export const mortalShedding: Breakthrough = {
  requirements: [
    (args) => ({
      done: (args.breakthrough.bodyForging?.forging?.count ?? 0) === 1,
      preview: (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {parseTooltipLine(
                  t(
                    `Select a body part and forge it using the required <name>Primer Pill</name> and <name>Infusion Reagent</name>`,
                  ),
                )}
              </TooltipLine>
            </GameTooltipBox>
          )}
        >
          <Box sx={{ display: 'flex' }}>
            <Typography sx={{ fontSize: '120%' }}>
              {parseTooltipLine(t('Exactly <num>1</num> body part forged'))}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
  ],
  totalRequirements: 1,
  getNumDone: (args): number => {
    let count = 0;
    if ((args.breakthrough.bodyForging?.forging?.count ?? 0) === 1) {
      count++;
    }
    return count;
  },
  name: 'Mortal Shedding',
  description: 'Enter Meridian Opening with one reforged part of your body.',
  physicalStats: {},
  socialStats: {
    lifespan: 50,
    charisma: getBreakthroughCharisma('bodyForging', 1),
  },
  dynamicStats: (args) => {
    const forgingStats = getForgingBreakthroughStats(args.breakthrough);
    return {
      physicalStats: forgingStats.stats,
      socialStats: {},
      combatBuffs: [],
      craftingBuffs: [],
    };
  },
};

export const ashenRebirth: Breakthrough = {
  requirements: [
    (args) => ({
      done: (args.breakthrough.bodyForging?.forging?.count ?? 0) === 2,
      preview: (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {parseTooltipLine(
                  t(
                    `Select a body part and forge it using the required <name>Primer Pill</name> and <name>Infusion Reagent</name>`,
                  ),
                )}
              </TooltipLine>
            </GameTooltipBox>
          )}
        >
          <Box sx={{ display: 'flex' }}>
            <Typography sx={{ fontSize: '120%' }}>
              {parseTooltipLine(t('Exactly <num>2</num> body parts forged'))}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
  ],
  totalRequirements: 1,
  getNumDone: (args): number => {
    let count = 0;
    if ((args.breakthrough.bodyForging?.forging?.count ?? 0) === 2) {
      count++;
    }
    return count;
  },
  name: 'Ashen Rebirth',
  description: 'Enter Meridian Opening with two reforged parts of your body.',
  physicalStats: {},
  socialStats: {
    lifespan: 75,
    charisma: getBreakthroughCharisma('bodyForging', 1.5),
  },
  dynamicStats: (args) => {
    const forgingStats = getForgingBreakthroughStats(args.breakthrough);
    return {
      physicalStats: forgingStats.stats,
      socialStats: {},
      combatBuffs: [],
      craftingBuffs: [],
    };
  },
};

export const sparklingBody: Breakthrough = {
  requirements: [
    (args) => ({
      done: (args.breakthrough.bodyForging?.forging?.count ?? 0) >= 3,
      preview: (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {parseTooltipLine(
                  t(
                    `Select a body part and forge it using the required <name>Primer Pill</name> and <name>Infusion Reagent</name>`,
                  ),
                )}
              </TooltipLine>
            </GameTooltipBox>
          )}
        >
          <Box sx={{ display: 'flex' }}>
            <Typography sx={{ fontSize: '120%' }}>
              {parseTooltipLine(t('Exactly <num>3</num> body parts forged'))}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
  ],
  totalRequirements: 1,
  getNumDone: (args): number => {
    let count = 0;
    if ((args.breakthrough.bodyForging?.forging?.count ?? 0) >= 3) {
      count++;
    }
    return count;
  },
  name: 'Sparkling Body',
  description:
    'Complete three distinct forgings to enter Meridian Opening with the finest foundation.',
  physicalStats: {},
  socialStats: {
    lifespan: 100,
    charisma: getBreakthroughCharisma('bodyForging', 2),
  },
  dynamicStats: (args) => {
    const forgingStats = getForgingBreakthroughStats(args.breakthrough);
    return {
      physicalStats: forgingStats.stats,
      socialStats: {},
      combatBuffs: [],
      craftingBuffs: [],
    };
  },
};

export const bodyForgingBreakthroughs = [mortalShedding, ashenRebirth, sparklingBody];
