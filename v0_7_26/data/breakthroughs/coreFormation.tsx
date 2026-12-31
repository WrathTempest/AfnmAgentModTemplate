import { Box, Typography } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { Breakthrough } from '../../types/breakthrough';
import { getBreakthroughCharisma } from '../../util/getBreakthroughCharisma';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { t } from '../../util/translation';
import { getCoreFormationAltarStats } from '../../util/getCoreFormationAltarStats';

export const gemCore: Breakthrough = {
  requirements: [
    (args) => ({
      done: (args.breakthrough.coreFormation?.compressions ?? 0) >= 3,
      preview: (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {parseTooltipLine(
                  t(`Compress your core <num>3</num> times at <name>Compression Altars</name>`),
                )}
              </TooltipLine>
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
              {parseTooltipLine(t('<num>3</num> core compressions'))}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
  ],
  totalRequirements: 3,
  getNumDone: (args): number => {
    return Math.min(3, args.breakthrough.coreFormation?.compressions ?? 0);
  },
  name: 'Gem Core',
  description: 'Slightly compress the qi within your core until it shines like a gem.',
  physicalStats: {},
  socialStats: {
    lifespan: 100,
    charisma: getBreakthroughCharisma('coreFormation', 0.75),
  },
  dynamicStats: (args) => ({
    physicalStats: {},
    socialStats: {},
    combatStats: getCoreFormationAltarStats(args.breakthrough).combatStats,
    craftingStats: getCoreFormationAltarStats(args.breakthrough).craftingStats,
  }),
};

export const flaringPearlCore: Breakthrough = {
  requirements: [
    (args) => ({
      done: (args.breakthrough.coreFormation?.compressions ?? 0) >= 9,
      preview: (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {parseTooltipLine(
                  t(`Compress your core <num>9</num> times at <name>Compression Altars</name>`),
                )}
              </TooltipLine>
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
              {parseTooltipLine(t('<num>9</num> core compressions'))}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
  ],
  totalRequirements: 9,
  getNumDone: (args): number => {
    return Math.min(9, args.breakthrough.coreFormation?.compressions ?? 0);
  },
  name: 'Flaring Pearl Core',
  description:
    'Heavily compress the qi within your core until it flares out in great surges that can be utilised by external artefacts.',
  physicalStats: {},
  socialStats: {
    lifespan: 100,
    charisma: getBreakthroughCharisma('coreFormation', 1),
    artefactslots: 1,
  },
  dynamicStats: (args) => ({
    physicalStats: {},
    socialStats: {},
    combatStats: getCoreFormationAltarStats(args.breakthrough).combatStats,
    craftingStats: getCoreFormationAltarStats(args.breakthrough).craftingStats,
  }),
};

export const bolsteringPearlCore: Breakthrough = {
  requirements: [
    (args) => ({
      done: (args.breakthrough.coreFormation?.compressions ?? 0) >= 9,
      preview: (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {parseTooltipLine(
                  t(`Compress your core <num>9</num> times at <name>Compression Altars</name>`),
                )}
              </TooltipLine>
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
              {parseTooltipLine(t('<num>9</num> core compressions'))}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
  ],
  totalRequirements: 9,
  getNumDone: (args): number => {
    return Math.min(9, args.breakthrough.coreFormation?.compressions ?? 0);
  },
  name: 'Bolstering Pearl Core',
  description:
    'Heavily compress the qi within your core until it fills you with a strength that can shrug off anything that might do you harm.',
  physicalStats: {},
  socialStats: {
    lifespan: 100,
    charisma: getBreakthroughCharisma('coreFormation', 1),
    pillsPerRound: 2,
  },
  dynamicStats: (args) => ({
    physicalStats: {},
    socialStats: {},
    combatStats: getCoreFormationAltarStats(args.breakthrough).combatStats,
    craftingStats: getCoreFormationAltarStats(args.breakthrough).craftingStats,
  }),
};

export const energisedPearlCore: Breakthrough = {
  requirements: [
    (args) => ({
      done: (args.breakthrough.coreFormation?.compressions ?? 0) >= 9,
      preview: (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {parseTooltipLine(
                  t(`Compress your core <num>9</num> times at <name>Compression Altars</name>`),
                )}
              </TooltipLine>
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
              {parseTooltipLine(t('<num>9</num> core compressions'))}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
  ],
  totalRequirements: 9,
  getNumDone: (args): number => {
    return Math.min(9, args.breakthrough.coreFormation?.compressions ?? 0);
  },
  name: 'Energised Pearl Core',
  description:
    'Heavily compress the qi within your core until the qi that leaks out is filled with a glittering energy that can empower all forms of arrays and talismans.',
  physicalStats: {},
  socialStats: {
    lifespan: 100,
    charisma: getBreakthroughCharisma('coreFormation', 1),
    talismanslots: 1,
  },
  dynamicStats: (args) => ({
    physicalStats: {},
    socialStats: {},
    combatStats: getCoreFormationAltarStats(args.breakthrough).combatStats,
    craftingStats: getCoreFormationAltarStats(args.breakthrough).craftingStats,
  }),
};

export const coreFormationBreakthroughs = [
  gemCore,
  bolsteringPearlCore,
  flaringPearlCore,
  energisedPearlCore,
];
