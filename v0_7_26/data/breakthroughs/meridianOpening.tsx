import { MERIDIAN_NEEDLE_COUNT, getPlacedMeridianNeedleCount } from '../../util/meridianOpening';
import { hasAwakenedAllForgedStats } from '../../util/getMeridianEffects';
import { Box, Typography } from '@mui/material';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltipWithLocation } from '../../components/tooltip/ItemTooltipWithLocation';
import { Breakthrough } from '../../types/breakthrough';
import { getBreakthroughCharisma } from '../../util/getBreakthroughCharisma';
import {
  meridianCleansingNeedle,
  castellanMeridianCore,
} from '../items/breakthrough/meridianOpening';
import { mortalCondensationArt } from '../items/condensationArt/mortalCondensation';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { t } from '../../util/translation';
import { getForgingBreakthroughStats } from '../../util/getForgingBreakthroughStats';
import { yinyingMine } from '../locations/sect/yinyingMine';

export const shiningMeridians: Breakthrough = {
  allowedSlotItems: {
    minorMeridian: [meridianCleansingNeedle.name],
  },
  requirements: [
    (args) => ({
      done: getPlacedMeridianNeedleCount(args.breakthrough.meridianOpening) >= 8,
      preview: (
        <GameTooltip
          provider={() => (
            <ItemTooltipWithLocation
              item={meridianCleansingNeedle}
              location={t(`Craft from materials found in the <loc>Yinying Mine</loc>`)}
            />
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
                t('<num>8</num> minor meridians set with <itm>{itemName}s</itm>', {
                  itemName: meridianCleansingNeedle.name,
                }),
              )}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
  ],
  totalRequirements: 8,
  getNumDone: (args): number => {
    return Math.min(8, getPlacedMeridianNeedleCount(args.breakthrough.meridianOpening));
  },
  name: 'Shining Meridians',
  description:
    'Open some of your minor meridians with the cleansing needles, letting the qi trapped within shine forth.',
  physicalStats: {},
  socialStats: {
    lifespan: 60,
    charisma: getBreakthroughCharisma('qiCondensation', 0.5),
  },
  items: [{ name: mortalCondensationArt.name }],
};

export const radiantMeridians: Breakthrough = {
  allowedSlotItems: {
    minorMeridian: [meridianCleansingNeedle.name],
  },
  requirements: [
    (args) => ({
      done: getPlacedMeridianNeedleCount(args.breakthrough.meridianOpening) >= 16,
      preview: (
        <GameTooltip
          provider={() => (
            <ItemTooltipWithLocation
              item={meridianCleansingNeedle}
              location={t(`Craft from materials found in the <loc>Yinying Mine</loc>`)}
            />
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
                t('<num>16</num> minor meridians set with <itm>{itemName}s</itm>', {
                  itemName: meridianCleansingNeedle.name,
                }),
              )}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
  ],
  totalRequirements: 16,
  getNumDone: (args): number => {
    return Math.min(16, getPlacedMeridianNeedleCount(args.breakthrough.meridianOpening));
  },
  name: 'Radiant Meridians',
  description:
    'Open most of your minor meridians with the cleansing needles, letting the qi trapped within blaze forth.',
  physicalStats: {},
  socialStats: {
    lifespan: 60,
    charisma: getBreakthroughCharisma('qiCondensation', 0.75),
  },
  items: [{ name: mortalCondensationArt.name }],
};

export const incandescentMeridians: Breakthrough = {
  allowedSlotItems: {
    minorMeridian: [meridianCleansingNeedle.name],
  },
  requirements: [
    (args) => ({
      done:
        getPlacedMeridianNeedleCount(args.breakthrough.meridianOpening) === MERIDIAN_NEEDLE_COUNT,
      preview: (
        <GameTooltip
          provider={() => (
            <ItemTooltipWithLocation
              item={meridianCleansingNeedle}
              location={t(`Craft from materials found in the <loc>Yinying Mine</loc>`)}
            />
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
                t('<num>{count}</num> minor meridians set with <itm>{itemName}s</itm>', {
                  count: MERIDIAN_NEEDLE_COUNT,
                  itemName: meridianCleansingNeedle.name,
                }),
              )}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
    (args) => ({
      done: args.breakthrough.greaterMeridianOpening?.open == true,
      preview: (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {parseTooltipLine(
                  t(
                    'Slot all <num>{count}</num> <itm>{needle}s</itm> and consume <num>1</num> <itm>{core}</itm> to <gold>open</gold> your meridians. Obtain the core by defeating the Goldwalker Castellan in the <loc>{mine}</loc>.',
                    {
                      count: MERIDIAN_NEEDLE_COUNT,
                      needle: meridianCleansingNeedle.name,
                      core: castellanMeridianCore.name,
                      mine: yinyingMine.name,
                    },
                  ),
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
              {parseTooltipLine(t('<gold>Opened</gold> your meridians'))}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
    (args) => ({
      done: hasAwakenedAllForgedStats(args.breakthrough),
      preview: (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {t(
                  'After opening your meridians, choose an awakening path for each physical stat you forged during Body Forging.',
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
              {parseTooltipLine(t('<gold>Awaken</gold> every forged stat.'))}
            </Typography>
          </Box>
        </GameTooltip>
      ),
    }),
  ],
  totalRequirements: MERIDIAN_NEEDLE_COUNT + 2,
  getNumDone: (args): number => {
    const meridiansSlotted = getPlacedMeridianNeedleCount(args.breakthrough.meridianOpening);
    const opened = args.breakthrough.greaterMeridianOpening?.open ? 1 : 0;
    const channeled = hasAwakenedAllForgedStats(args.breakthrough) ? 1 : 0;
    return meridiansSlotted + opened + channeled;
  },
  name: 'Incandescent Meridians',
  description:
    'Channel your meridians into your physical aspects, further improving your immortal body with raging Qi and precise control.',
  physicalStats: {},
  socialStats: {
    lifespan: 65,
    charisma: getBreakthroughCharisma('qiCondensation', 0.9),
  },
  items: [{ name: mortalCondensationArt.name }],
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

export const meridianOpeningBreakthroughs = [
  shiningMeridians,
  radiantMeridians,
  incandescentMeridians,
];
