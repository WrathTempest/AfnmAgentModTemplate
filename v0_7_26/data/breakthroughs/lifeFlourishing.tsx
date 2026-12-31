import { Box, Typography } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { Breakthrough } from '../../types/breakthrough';
import { getBreakthroughCharisma } from '../../util/getBreakthroughCharisma';
import { t } from '../../util/translation';

export const seededReality: Breakthrough = {
  name: 'Seeded Reality',
  description: 'Make True Life, and allow it to expand your inner world.',
  requirements: [
    (args) => {
      const progress = args.breakthrough.lifeFlourishing?.firmamentProgress ?? 0;
      return {
        done: progress >= 100,
        preview: (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{parseTooltipLine(t('Fully expand your inner world.'))}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {parseTooltipLine(
                  t('World Expansion: <num>{cur}</num> / <num>100</num>', {
                    cur: Math.floor(progress),
                  }),
                )}
              </Typography>
            </Box>
          </GameTooltip>
        ),
      };
    },
  ],
  totalRequirements: 1,
  getNumDone: (args): number => {
    const lf = args.breakthrough.lifeFlourishing;

    let done = 0;
    if ((lf?.firmamentProgress ?? 0) >= 100) done++;

    return done;
  },
  physicalStats: {},
  socialStats: {
    lifespan: 300,
    charisma: getBreakthroughCharisma('lifeFlourishing', 1),
  },
};

export const lifeFlourishingBreakthroughs: Breakthrough[] = [seededReality];
