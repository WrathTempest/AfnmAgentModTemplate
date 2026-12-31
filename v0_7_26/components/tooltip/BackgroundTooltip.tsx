import React, { ReactNode } from 'react';
import { GameTooltipBox } from './GameTooltipBox';
import { Box, Typography } from '@mui/material';
import { t } from '../../util/translation';
import {
  CombatStatistic,
  combatStatistics,
  combatStatToDescription,
  combatStatToName,
  CraftingStatistic,
  craftingStatistics,
  craftingStatToDescription,
  craftingStatToName,
  physicalStatistics,
  physicalStatToDescription,
  physicalStatToName,
  reputationDescription,
  socialStatistics,
  socialStatToDescription,
  socialStatToName,
  uncommonStatTooltips,
  uncommonCraftingStatTooltips,
} from '../../types/stat';
import { TooltipLine } from './TooltipLine';
import { ItemTooltip } from './ItemTooltip';
import { PlayerEntity } from '../../types/entity';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { DestinyTooltip } from './DestinyTooltip';
import { TechniqueTooltip } from './TechniqueTooltip';
import { techniqueMap } from '../../data/techniques/techniques';
import { CraftingTechniqueTooltip } from './CraftingTechniqueTooltip';
import { craftingTechniqueMap } from '../../data/crafting/allActions';
import { defaultProgressState, defaultRecipeStats } from './defaultCraftingState';
import { parseTooltipLine } from './tooltipUtils';
import { BreakthroughState } from '../../types/breakthrough';
import type { BackgroundTooltipProps } from '../../types/components';
import { substituteTextVariables } from '../../util/substituteTextVariables';

const samplePlayer: PlayerEntity = {
  imageIndex: 0,
  realm: 'mundane',
  realmProgress: 'Early',
  qi: 0,
  hp: 0,
  sex: 'male',
  forename: '',
  surname: '',
  physicalStats: {
    eyes: 10,
    meridians: 10,
    dantian: 10,
    muscles: 10,
    digestion: 10,
    flesh: 10,
  },
  socialStats: {
    age: 0,
    lifespan: 0,
    charisma: 0,
    battlesense: 0,
    craftskill: 0,
    artefactslots: 0,
    talismanslots: 0,
    condenseEfficiency: 0,
    pillsPerRound: 1,
    pillReplication: 0,
  },
  affinities: {
    fist: 0,
    blossom: 0,
    weapon: 0,
    cloud: 0,
    blood: 0,
    celestial: 0,
    none: 0,
  },
  reputation: {},
  stances: [],
  knownTechniques: [],
  clothing: undefined,
  talismans: [],
  artefacts: [],
  cauldron: undefined,
  flame: undefined,
  mount: undefined,
  craftingLoadout: [],
  craftingTechniques: [],
  destiny: [],
  background: [],
};

const sampleBreakthrough: BreakthroughState = {
  previous: {},
};

export const BackgroundTooltip: React.FC<BackgroundTooltipProps> = ({
  background,
  breakthrough: _breakthrough,
  player = samplePlayer,
}) => {
  const aux: ReactNode[] = [];

  const lines: ReactNode[] = [];

  if (background.physicalStats) {
    for (const stat of physicalStatistics) {
      const val = background.physicalStats[stat];
      if (val && val !== 0) {
        lines.push(
          <TooltipLine key={stat}>
            {parseTooltipLine(
              t('{name}: <num>{value}</num>', {
                name: t(physicalStatToName[stat], {}, 'physicalStat'),
                value: val > 0 ? '+' + val : val,
              }),
            )}
          </TooltipLine>,
        );

        aux.push(
          <GameTooltipBox isAux>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column"
              }}>
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t(physicalStatToName[stat])}
              </Typography>
              <Typography sx={{
                fontSize: "120%"
              }}>
                {parseTooltipLine(t(physicalStatToDescription[stat]))}
              </Typography>
            </Box>
          </GameTooltipBox>,
        );
      }
    }
  }

  if (background.spiritualRoot) {
    lines.push(
      <TooltipLine key="money">
        {parseTooltipLine(
          t('Spiritual Root: <num>+{value}</num>', { value: background.spiritualRoot }),
        )}
      </TooltipLine>,
    );

    aux.push(
      <GameTooltipBox isAux>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column"
          }}>
          <Typography
            sx={{
              fontSize: "150%",
              fontWeight: 600
            }}>
            {t('Spiritual Root')}
          </Typography>
          <Typography sx={{
            fontSize: "120%"
          }}>
            {t('Your spiritual root improves the power of your attacks.')}
          </Typography>
        </Box>
      </GameTooltipBox>,
    );
  }

  if (background.socialStats) {
    for (const stat of socialStatistics) {
      const val = background.socialStats[stat];
      if (val && val !== 0) {
        lines.push(
          <TooltipLine key={stat}>
            {parseTooltipLine(
              t('{name}: <num>{value}</num>', {
                name: t(socialStatToName[stat], {}, 'socialStat'),
                value: val > 0 ? '+' + val : val,
              }),
            )}
          </TooltipLine>,
        );

        aux.push(
          <GameTooltipBox isAux>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column"
              }}>
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t(socialStatToName[stat], {}, 'socialStat')}
              </Typography>
              <Typography sx={{
                fontSize: "120%"
              }}>
                {parseTooltipLine(t(socialStatToDescription[stat]))}
              </Typography>
            </Box>
          </GameTooltipBox>,
        );
      }
    }
  }

  if (background.charismaMultiplier) {
    lines.push(
      <TooltipLine key="charismaMultiplier">
        {parseTooltipLine(
          t('Charisma: <num>+{value}%</num>', {
            value: Math.round((background.charismaMultiplier - 1) * 100),
          }),
        )}
      </TooltipLine>,
    );
  }

  if (background.reputation) {
    for (const entry of Object.entries(background.reputation)) {
      const name = entry[0];
      const val = entry[1];
      if (val && val !== 0) {
        lines.push(
          <TooltipLine key={name}>
            {parseTooltipLine(
              t('{name} Reputation: <num>{value}</num>', {
                name: name,
                value: val > 0 ? '+' + val : val,
              }),
            )}
          </TooltipLine>,
        );
      }
    }

    aux.push(
      <GameTooltipBox isAux>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column"
          }}>
          <Typography
            sx={{
              fontSize: "150%",
              fontWeight: 600
            }}>
            {t('Reputation')}
          </Typography>
          <Typography sx={{
            fontSize: "120%"
          }}>{parseTooltipLine(t(reputationDescription))}</Typography>
        </Box>
      </GameTooltipBox>,
    );
  }

  if (background.rawStats) {
    for (const entry of Object.entries(background.rawStats)) {
      let [stat, scaling] = entry;
      if (combatStatistics.includes(stat as CombatStatistic) && stat !== 'critmultiplier') {
        const value = scaling.stat ? scaling.value * 100 : scaling.value;
        lines.push(
          <TooltipLine key={stat}>
            {parseTooltipLine(
              t('{name}: <num>{value}%</num>', {
                name: t(combatStatToName[stat], {}, 'combatStat'),
                value: value > 0 ? '+' + value : value,
              }),
            )}
          </TooltipLine>,
        );

        // critchance from a background applies to both combat and crafting
        const isBothContexts =
          stat === 'critchance' && craftingStatistics.includes(stat as CraftingStatistic);
        const description = isBothContexts
          ? t(
              'Your chance to get a critical effect on damage, healing, and barrier in combat, and on increasing perfection or completion during crafting. Crit chance over <num>100%</num> converts to bonus crit multiplier at a <num>1:1.5</num> ratio. This background bonus applies to both combat and crafting.',
            )
          : parseTooltipLine(t(combatStatToDescription[stat] || uncommonStatTooltips[stat]));

        aux.push(
          <GameTooltipBox isAux>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column"
              }}>
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t(combatStatToName[stat], {}, 'combatStat')}
              </Typography>
              <Typography sx={{
                fontSize: "120%"
              }}>{description}</Typography>
            </Box>
          </GameTooltipBox>,
        );
      } else if (craftingStatistics.includes(stat as CraftingStatistic)) {
        const value = scaling.stat ? scaling.value * 100 : scaling.value;
        lines.push(
          <TooltipLine key={stat}>
            {parseTooltipLine(
              t('{name}: <num>{value}%</num>', {
                name: t(craftingStatToName[stat], {}, 'craftingStat'),
                value: value > 0 ? '+' + value : value,
              }),
            )}
          </TooltipLine>,
        );

        aux.push(
          <GameTooltipBox isAux>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column"
              }}>
              <Typography
                sx={{
                  fontSize: "150%",
                  fontWeight: 600
                }}>
                {t(craftingStatToName[stat], {}, 'craftingStat')}
              </Typography>
              <Typography sx={{
                fontSize: "120%"
              }}>
                {parseTooltipLine(
                  t(craftingStatToDescription[stat] || uncommonCraftingStatTooltips[stat] || ''),
                )}
              </Typography>
            </Box>
          </GameTooltipBox>,
        );
      }
    }
  }

  if (background.spiritStones) {
    lines.push(
      <TooltipLine key="money">
        {parseTooltipLine(
          t('Spirit Stones: <num>+{value}</num>', { value: background.spiritStones }),
        )}
      </TooltipLine>,
    );

    aux.push(
      <GameTooltipBox isAux>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column"
          }}>
          <Typography
            sx={{
              fontSize: "150%",
              fontWeight: 600
            }}>
            {t('Spirit Stones')}
          </Typography>
          <Typography sx={{
            fontSize: "120%"
          }}>{t('Can be used to buy items in various shops.')}</Typography>
        </Box>
      </GameTooltipBox>,
    );
  }

  if (background.sectFavour) {
    lines.push(
      <TooltipLine key="favour">
        {parseTooltipLine(
          t('{name}: <num>+{value}</num>', {
            name: t('Sect Favour'),
            value: background.sectFavour,
          }),
        )}
      </TooltipLine>,
    );

    aux.push(
      <GameTooltipBox isAux>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column"
          }}>
          <Typography
            sx={{
              fontSize: "150%",
              fontWeight: 600
            }}>
            {t('Sect Favour')}
          </Typography>
          <Typography sx={{
            fontSize: "120%"
          }}>
            {t('Can be used to purchase rare items in the sect.')}
          </Typography>
        </Box>
      </GameTooltipBox>,
    );
  }

  if (background.items) {
    for (const item of background.items) {
      lines.push(
        <TooltipLine key={item.name}>
          {parseTooltipLine(
            t('{name}: <num>+{stacks}</num>', { name: t(item.name), stacks: item.stacks ?? 1 }),
          )}
        </TooltipLine>,
      );

      aux.push(
        <ItemTooltip
          item={item}
          equipped={undefined}
          entity={createPlayerCombatEntity(samplePlayer, sampleBreakthrough)}
          craftingEntity={createPlayerCraftingEntity(samplePlayer, sampleBreakthrough)}
          player={samplePlayer}
          isAux
        />,
      );
    }
  }

  if (background.destinies) {
    for (const destiny of background.destinies) {
      lines.push(
        <TooltipLine key={destiny.name}>
          {t('{destiny_name}: {destiny_description}', {
            destiny_name: destiny.name,
            destiny_description: t(destiny.description),
          })}
        </TooltipLine>,
      );

      aux.push(
        <DestinyTooltip
          destiny={destiny}
          isAux
          player={samplePlayer}
          breakthrough={sampleBreakthrough}
        />,
      );
    }
  }

  if (background.techniques) {
    for (const technique of background.techniques) {
      lines.push(<TooltipLine key={technique}>{t(technique)}</TooltipLine>);

      aux.push(
        <TechniqueTooltip
          isAux
          technique={techniqueMap[technique]}
          entity={createPlayerCombatEntity(samplePlayer, sampleBreakthrough)}
          opponent={undefined}
        />,
      );
    }
  }

  if (background.craftingActions) {
    for (const action of background.craftingActions) {
      lines.push(<TooltipLine key={action}>{t(action)}</TooltipLine>);

      aux.push(
        <CraftingTechniqueTooltip
          isAux
          technique={craftingTechniqueMap[action]}
          entity={createPlayerCraftingEntity(samplePlayer, sampleBreakthrough)}
          recipe={defaultRecipeStats}
          progressState={defaultProgressState}
        />,
      );
    }
  }

  return (
    <>
      <GameTooltipBox>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column"
          }}>
          <Typography
            sx={{
              fontSize: "200%",
              fontWeight: 600
            }}>
            {t(background.name)}
          </Typography>
          <TooltipLine sx={{ my: 1 }}>
            {substituteTextVariables(t(background.description), player, {})}
          </TooltipLine>
          {lines}
        </Box>
      </GameTooltipBox>
      {aux}
    </>
  );
};
