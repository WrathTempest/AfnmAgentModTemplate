import { Box, Typography } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { Breakthrough } from '../../types';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { getBreakthroughCharisma } from '../../util/getBreakthroughCharisma';
import { getPillarCreationStats } from '../../util/getPillarCreationStats';
import { t } from '../../util/translation';

export const worldShapingBreakthrough: Breakthrough = {
  requirements: [
    (args) => {
      const pillarStats = getPillarCreationStats(args.breakthrough);
      const positiveStability = pillarStats.positiveStability;
      const negativeStability = pillarStats.negativeStability;
      const actualRequirement = 100 + Math.abs(negativeStability);

      return {
        done: positiveStability >= actualRequirement,
        preview: (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>
                  {parseTooltipLine(
                    t(
                      `Increase your pillar stability to <num>{amount}</num> by placing <name>Pillar Shards</name>`,
                      {
                        amount: actualRequirement,
                      },
                    ),
                  )}
                </TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Box sx={{
              display: "flex"
            }}>
              <Typography sx={{
                fontSize: "120%"
              }}>
                {parseTooltipLine(
                  t('<num>{amount}</num> pillar stability', { amount: actualRequirement }),
                )}
              </Typography>
            </Box>
          </GameTooltip>
        ),
      };
    },
    (args) => {
      const pillarStats = getPillarCreationStats(args.breakthrough);
      const negativeMagnitude = Math.abs(pillarStats.negativeStability);
      const requiredNegative = 150;

      return {
        done: negativeMagnitude >= requiredNegative,
        preview: (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>
                  {parseTooltipLine(
                    t(
                      `Place <name>Qither Absorbers</name> that consume at least <num>{amount}</num> stability`,
                      {
                        amount: requiredNegative,
                      },
                    ),
                  )}
                </TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Box sx={{
              display: "flex"
            }}>
              <Typography sx={{
                fontSize: "120%"
              }}>
                {parseTooltipLine(
                  t('<num>{amount}</num> stability consumed by <name>Qither Absorbers</name>', {
                    amount: requiredNegative,
                  }),
                )}
              </Typography>
            </Box>
          </GameTooltip>
        ),
      };
    },
  ],
  totalRequirements: (args) => {
    const pillarStats = getPillarCreationStats(args.breakthrough);
    const negativeStability = pillarStats.negativeStability;
    return 100 + Math.abs(negativeStability) + 150;
  },
  getNumDone: (args): number => {
    const pillarStats = getPillarCreationStats(args.breakthrough);
    const positiveStability = pillarStats.positiveStability;
    const negativeStability = pillarStats.negativeStability;
    const maxRequired = 100 + Math.abs(negativeStability);
    // Return positive stability for progress tracking, capped at the max requirement
    return Math.min(positiveStability, maxRequired) + Math.min(Math.abs(negativeStability), 150);
  },
  name: 'World Formation',
  description: 'Build a stable pillar out of your core that can support a new reality.',
  physicalStats: {},
  socialStats: {
    lifespan: 150,
    charisma: getBreakthroughCharisma('pillarCreation', 1),
  },
  dynamicStats: (args) => {
    const pillarStats = getPillarCreationStats(args.breakthrough);
    return {
      physicalStats: pillarStats.stats,
      socialStats: pillarStats.socialStats,
      dropletRegen: pillarStats.dropletRegen,
      maxDroplets: pillarStats.maxDroplets,
      combatBuffs: pillarStats.combatBuffs,
      craftingBuffs: pillarStats.craftingBuffs,
    };
  },
};

export const pillarCreationBreakthroughs = [worldShapingBreakthrough];
