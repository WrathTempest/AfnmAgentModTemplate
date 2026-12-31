import { Box, Typography } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { ItemTooltipWithLocation } from '../../components/tooltip/ItemTooltipWithLocation';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { Breakthrough } from '../../types/breakthrough';
import { CondensationArtItem } from '../../types/item';
import { evalExp } from '../../util/evalExpNoFloor';
import { itemFlag } from '../../util/flag';
import { getBreakthroughCharisma } from '../../util/getBreakthroughCharisma';
import { t, tr } from '../../util/translation';
import { qiVessel } from '../items/breakthrough/qiCondensation';
import { condensationArts } from '../items/condensationArt/condensationArts';
import { spiritCoreMap } from '../items/material/spiritCore';

export function createCondensationBreakthrough(art: CondensationArtItem): Breakthrough {
  return {
    showCondition: art.showCondition,
    allowedSlotItems: {
      vessel: [qiVessel.name],
    },
    requirements: [
      (args) => ({
        done: args.breakthrough.qiCondensation?.vessel === qiVessel.name,
        preview: (
          <GameTooltip
            provider={() => (
              <ItemTooltipWithLocation
                item={qiVessel}
                location={t(
                  `Create by sacrificing a <itm>{item}</itm> on a <loc>Core Pedestal</loc> in a <loc>Mystical Region</loc>`,
                  {
                    item: spiritCoreMap.qiCondensation.name,
                  },
                )}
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
                  t('<itm>{itemName}</itm> in the Vessel slot', { itemName: qiVessel.name }),
                )}
              </Typography>
            </Box>
          </GameTooltip>
        ),
      }),
      (args) => ({
        done: args.breakthrough.qiCondensation?.art?.name === art.name,
        preview: (
          <GameTooltip
            provider={() => (
              <ItemTooltip
                item={art}
                equipped={undefined}
                entity={args.combatEntity}
                craftingEntity={args.craftingEntity}
                player={args.player}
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
                  t('<itm>{itemName}</itm> in the Condensation Art slot', { itemName: art.name }),
                )}
              </Typography>
            </Box>
          </GameTooltip>
        ),
      }),
      (args) => ({
        done: (args.player.qiDroplets ?? 0) >= 9,
        preview: (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>
                  {t('Condense from Qi by following the patterns in the art')}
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
                {parseTooltipLine(t('<num>9</num> Qi Droplets condensed'))}
              </Typography>
            </Box>
          </GameTooltip>
        ),
      }),
    ],
    unlocked: (flags, args) =>
      args.breakthrough.qiCondensation?.art?.name === art.name ||
      Boolean(evalExp(`${itemFlag(art.name)} > 0`, flags)),
    hint: () => <TooltipLine>{t('Acquire this Condensation Art to unlock.')}</TooltipLine>,
    totalRequirements: 11,
    getNumDone: (args): number => {
      return (
        Math.min(9, args.player.qiDroplets ?? 0) +
        (args.breakthrough.qiCondensation?.vessel === qiVessel.name ? 1 : 0) +
        (args.breakthrough.qiCondensation?.art?.name === art.name ? 1 : 0)
      );
    },
    name: art.artName,
    description: tr(
      'Condense your Qi into controllable droplets using the patterns set out by the {artName}, and commit yourself to its style for the rest of your life as a cultivator.',
      { artName: art.name },
    ),
    physicalStats: art.statChange,
    socialStats: {
      lifespan: Math.floor(80 * (art.lifespanMult ?? 1)),
      charisma: getBreakthroughCharisma('coreFormation', art.charismaMult ?? 1),
      ...(art.socialStatsChange ?? {}),
    },
    combatBuffs: art.combatBuffs,
    craftingBuffs: art.craftingBuffs,
    extraEffects: [tr('Condensation art: <name>{artName}</name>', { artName: tr(art.artName) })],
  };
}

export const qiCondensationBreakthroughs: Breakthrough[] = condensationArts.map(
  (art): Breakthrough => createCondensationBreakthrough(art),
);
