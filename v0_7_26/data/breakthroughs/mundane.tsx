import { Box, Typography } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltipWithLocation } from '../../components/tooltip/ItemTooltipWithLocation';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { Breakthrough, RequirementArgs } from '../../types/breakthrough';
import { getBreakthroughCharisma } from '../../util/getBreakthroughCharisma';
import { t } from '../../util/translation';
import { sublimeTrueAwakeningPill, trueAwakeningPill } from '../items/pills/trueAwakeningPill';

const awakeningPills = [trueAwakeningPill.name, sublimeTrueAwakeningPill.name];
const hasAwakeningPill = (args: RequirementArgs) =>
  awakeningPills.includes(args.breakthrough.mundane?.pill ?? '');

export const trueAwakeningBreakthrough: Breakthrough = {
  allowedSlotItems: {
    awakeningPill: awakeningPills,
  },
  name: 'True Awakening',
  description:
    'The first step that any mortal must take on the path to immortality. With the use of the True Awakening Pill, reshape your body and soul to accept Qi into its very essence.',
  requirements: [
    (args) => ({
      done: hasAwakeningPill(args),
      preview: (
        <GameTooltip
          provider={() => <ItemTooltipWithLocation item={trueAwakeningPill} location={``} />}
        >
          <Box sx={{
            display: "flex"
          }}>
            <Typography sx={{
              fontSize: "120%"
            }}>
              {parseTooltipLine(
                t('<itm>{itemName}</itm> in the Pill slot', { itemName: trueAwakeningPill.name }),
              )}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
  ],
  totalRequirements: 1,
  getNumDone: (args: RequirementArgs): number => {
    return hasAwakeningPill(args) ? 1 : 0;
  },
  physicalStats: {
    flesh: 1,
  },
  socialStats: {
    lifespan: 30,
    charisma: getBreakthroughCharisma('bodyForging', 1),
  },
};

export const mundaneBreakthroughs = [trueAwakeningBreakthrough];
