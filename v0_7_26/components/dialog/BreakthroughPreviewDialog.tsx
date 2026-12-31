import React from 'react';
import { Box, Divider, Typography } from '@mui/material';
import { Done } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { GameDialog } from '../game/GameDialog';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { ItemTooltip } from '../tooltip/ItemTooltip';
import { BuffTooltip } from '../tooltip/BuffTooltip';
import { CraftingBuffTooltip } from '../tooltip/CraftingBuffTooltip';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { defaultRecipeStats, defaultProgressState } from '../tooltip/defaultCraftingState';
import TutorialWrapper from '../tutorial/TutorialWrapper';
import type { RootState } from '../../store';
import { Breakthrough } from '../../types/breakthrough';
import { Realm, realmToName, realmToTier, realms } from '../../types/realm';
import {
  combatStatistics,
  combatStatToDescription,
  combatStatToName,
  craftingStatistics,
  craftingStatToDescription,
  craftingStatToName,
  percentageCombatStats,
  percentageCraftingStats,
  physicalStatistics,
  physicalStatToDescription,
  physicalStatToName,
  socialStatistics,
  socialStatToDescription,
  socialStatToName,
  uncommonCraftingStatTooltips,
  uncommonStatTooltips,
  unsignedCraftingStats,
} from '../../types/stat';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { getFullItem } from '../../util/getFullItem';
import { getBreakthroughQi } from '../../util/getMaxQi';
import { getBreakthroughNumDone } from '../../util/getBreakthroughNumDone';
import { breakthroughRequirements, breakthroughStats } from '../../data/tutorial/tutorialIds';
import { ArrowRightAlt } from '@mui/icons-material';
import { RequirementArgs } from '../../types/breakthrough';
import { t, translateEachCombatBuffGain, translateEachCraftBuffGain } from '../../util/translation';

// Helper function to resolve totalRequirements (either static number or dynamic function)
const getTotalRequirements = (breakthrough: Breakthrough, args: RequirementArgs): number => {
  return typeof breakthrough.totalRequirements === 'function'
    ? breakthrough.totalRequirements(args)
    : breakthrough.totalRequirements;
};

interface BreakthroughPreviewDialogProps {
  onClose: () => void;
  breakthrough: Breakthrough;
  actualBreakthrough: Breakthrough;
  // Override the realm used for the dialog header/requirements (defaults to player.realm)
  realmOverride?: Realm;
  // Custom content (usually the button)
  children: React.ReactNode;
  // When true, skip the requirements section and only show effects (used for viewing previous breakthroughs)
  viewOnly?: boolean;
}

export const BreakthroughPreviewDialog: React.FC<BreakthroughPreviewDialogProps> = ({
  onClose,
  breakthrough,
  actualBreakthrough,
  realmOverride,
  children,
  viewOnly = false,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthroughState = useSelector((state: RootState) => state.breakthrough);
  const realm = realmOverride ?? player.realm;

  const combatEntity = getPlayerCombatEntity();
  const craftingEntity = getPlayerCraftingEntity();
  const hasRequiredQi = player.qi >= getBreakthroughQi(realm, 'Late');

  // Helper function to stack buffs with the same name
  const stackBuffs = <T extends { name: string }>(
    buffs: { buff: T; buffStacks: { value: number } }[],
  ) => {
    const stackedBuffs = new Map<string, { buff: T; totalStacks: number }>();

    buffs.forEach(({ buff, buffStacks }) => {
      if (stackedBuffs.has(buff.name)) {
        stackedBuffs.get(buff.name)!.totalStacks += buffStacks.value;
      } else {
        stackedBuffs.set(buff.name, { buff, totalStacks: buffStacks.value });
      }
    });

    return Array.from(stackedBuffs.values());
  };

  // Get title/subtitle from breakthrough data
  const dialogTitle = t(breakthrough.name);
  const nextRealm = realms[realms.indexOf(realm) + 1];
  const dialogSubtitle = (
    <Typography
      sx={{
        textAlign: 'center',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <Typography
        sx={{
          fontWeight: 600,
          fontSize: '120%',
          color: 'rgba(255, 174, 0, 1)',
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
        }}
      >
        {t(`${realmToName[realm]} (${realmToTier[realm]})`)}
      </Typography>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          mx: 1,
        }}
      >
        <ArrowRightAlt />
      </Box>
      <Typography
        sx={{
          fontWeight: 600,
          fontSize: '120%',
          color: 'rgba(255, 230, 0, 1)',
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
        }}
      >
        {t(`${realmToName[nextRealm]} (${realmToTier[nextRealm]})`)}
      </Typography>
    </Typography>
  );
  const dialogDescription = breakthrough.description;

  const renderBreakthroughEffects = () => {
    const physicalEffects: React.ReactNode[] = [];
    const socialEffects: React.ReactNode[] = [];
    const combatEffects: React.ReactNode[] = [];
    const craftingEffects: React.ReactNode[] = [];

    // Physical Stats
    physicalStatistics.forEach((e) => {
      const val = actualBreakthrough.physicalStats[e];
      if (!val) {
        return;
      }

      if (val > 0) {
        physicalEffects.push(
          <li key={e}>
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {parseTooltipLine(t(physicalStatToDescription[e]))}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t(physicalStatToName[e])}: {parseTooltipLine(`<num>+${val}</num>`)}
              </Typography>
            </GameTooltip>
          </li>,
        );
      } else {
        physicalEffects.push(
          <li key={e}>
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {parseTooltipLine(t(physicalStatToDescription[e]))}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t(physicalStatToName[e])}: {parseTooltipLine(`<num>${val}</num>`)}
              </Typography>
            </GameTooltip>
          </li>,
        );
      }
    });

    // Social Stats
    socialStatistics.forEach((e) => {
      const val = actualBreakthrough.socialStats[e];
      if (!val) {
        return;
      }

      if (val > 0) {
        socialEffects.push(
          <li key={e}>
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {parseTooltipLine(t(socialStatToDescription[e]))}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t(socialStatToName[e], {}, 'socialStat')}: {parseTooltipLine(`<num>+${val}</num>`)}
              </Typography>
            </GameTooltip>
          </li>,
        );
      } else {
        socialEffects.push(
          <li key={e}>
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {parseTooltipLine(t(socialStatToDescription[e]))}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t(socialStatToName[e], {}, 'socialStat')}: {parseTooltipLine(`<num>${val}</num>`)}
              </Typography>
            </GameTooltip>
          </li>,
        );
      }
    });

    // Combat Stats. Scaling-shaped. Multipliers (scaling.stat set) render as
    // the percentage of the referenced stat. Flat values render directly with
    // the stat's inherent % suffix where appropriate.
    combatStatistics.forEach((e) => {
      const scaling = actualBreakthrough.combatStats?.[e];
      if (!scaling || !scaling.value) return;
      let display: string;
      if (scaling.stat) {
        const sign = scaling.value > 0 ? '+' : '';
        display = `${sign}${Math.round(scaling.value * 100)}%`;
      } else {
        const suffix = percentageCombatStats.has(e) ? '%' : '';
        const sign = scaling.value > 0 ? '+' : '';
        display = `${sign}${scaling.value}${suffix}`;
      }
      combatEffects.push(
        <li key={`combatStat-${e}`}>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(t(combatStatToDescription[e] || uncommonStatTooltips[e] || ''))}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {t(combatStatToName[e], {}, 'combatStat')}:{' '}
              {parseTooltipLine(`<num>${display}</num>`)}
            </Typography>
          </GameTooltip>
        </li>,
      );
    });

    // Crafting Stats. Same Scaling aware rendering as combat stats.
    craftingStatistics.forEach((e) => {
      const scaling = actualBreakthrough.craftingStats?.[e];
      if (!scaling || !scaling.value) return;
      const isUnsigned = unsignedCraftingStats.has(e);
      let display: string;
      if (scaling.stat) {
        const sign = isUnsigned ? '' : scaling.value > 0 ? '+' : '';
        display = `${sign}${Math.round(scaling.value * 100)}%`;
      } else {
        const suffix = percentageCraftingStats.has(e) ? '%' : '';
        const sign = isUnsigned ? '' : scaling.value > 0 ? '+' : '';
        display = `${sign}${scaling.value}${suffix}`;
      }
      craftingEffects.push(
        <li key={`craftingStat-${e}`}>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(
                    t(craftingStatToDescription[e] || uncommonCraftingStatTooltips[e] || ''),
                  )}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {t(craftingStatToName[e], {}, 'craftingStat')}:{' '}
              {parseTooltipLine(`<num>${display}</num>`)}
            </Typography>
          </GameTooltip>
        </li>,
      );
    });

    // Droplet Regen
    if (actualBreakthrough.dropletRegen && actualBreakthrough.dropletRegen > 0) {
      socialEffects.push(
        <li key="dropletRegen">
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(
                    t(
                      `The bonus number of <b>Qi Droplets</b> regenerated after combat. This is in addition to the base of half the droplets spent, and cannot exceed the droplets spent.`,
                    ),
                  )}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {parseTooltipLine(
                t('Qi Droplet Regeneration: <num>+{value}</num>', {
                  value: actualBreakthrough.dropletRegen,
                }),
              )}
            </Typography>
          </GameTooltip>
        </li>,
      );
    }

    // Max Droplets
    if (actualBreakthrough.maxDroplets && actualBreakthrough.maxDroplets > 0) {
      socialEffects.push(
        <li key="maxDroplets">
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(t(`The maximum number of <b>Qi Droplets</b> you can hold.`))}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {parseTooltipLine(
                t('Max Qi Droplet: <num>+{value}</num>', { value: actualBreakthrough.maxDroplets }),
              )}
            </Typography>
          </GameTooltip>
        </li>,
      );
    }

    // Combat Buffs
    if (actualBreakthrough.combatBuffs) {
      stackBuffs(actualBreakthrough.combatBuffs).forEach(({ buff, totalStacks }) => {
        combatEffects.push(
          <li key={`combat-${buff.name}`}>
            <GameTooltip provider={() => <BuffTooltip buff={buff} entity={combatEntity} />}>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {parseTooltipLine(
                  translateEachCombatBuffGain(totalStacks, buff.displayName ?? buff.name),
                )}
              </Typography>
            </GameTooltip>
          </li>,
        );
      });
    }

    // Crafting Buffs
    if (actualBreakthrough.craftingBuffs) {
      stackBuffs(actualBreakthrough.craftingBuffs).forEach(({ buff, totalStacks }) => {
        craftingEffects.push(
          <li key={`crafting-${buff.name}`}>
            <GameTooltip
              provider={() => (
                <CraftingBuffTooltip
                  buff={buff}
                  entity={craftingEntity}
                  recipe={defaultRecipeStats}
                  progressState={defaultProgressState}
                />
              )}
            >
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {parseTooltipLine(
                  translateEachCraftBuffGain(totalStacks, buff.displayName ?? buff.name),
                )}
              </Typography>
            </GameTooltip>
          </li>,
        );
      });
    }

    // Items
    if (actualBreakthrough.items) {
      actualBreakthrough.items.map(getFullItem).forEach((e) => {
        socialEffects.push(
          <li key={e.name}>
            <GameTooltip
              provider={() => (
                <ItemTooltip
                  item={e}
                  equipped={undefined}
                  entity={combatEntity}
                  craftingEntity={craftingEntity}
                  player={player}
                />
              )}
            >
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {parseTooltipLine(t(`Gain <name>{name}</name>`, { name: t(e.name) }))}
              </Typography>
            </GameTooltip>
          </li>,
        );
      });
    }

    // Extra Effects
    if (actualBreakthrough.extraEffects) {
      actualBreakthrough.extraEffects.forEach((e, index) => {
        socialEffects.push(
          <li key={index}>
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {parseTooltipLine(t(e))}
            </Typography>
          </li>,
        );
      });
    }

    // Return results
    if (
      !physicalEffects.length &&
      !socialEffects.length &&
      !combatEffects.length &&
      !craftingEffects.length
    ) {
      return (
        <Typography
          sx={{
            fontSize: '120%',
            color: 'text.secondary',
            fontStyle: 'italic',
            ml: 3,
            mt: 2,
          }}
        >
          {t('None')}
        </Typography>
      );
    }

    const output: React.ReactNode[] = [];
    if (physicalEffects.length) {
      output.push(
        <Typography
          sx={{
            fontSize: '100%',
            fontWeight: 600,
            mt: 2,
            mb: '-20px',
          }}
        >
          {t('Physical')}
        </Typography>,
      );
      output.push(<ul>{physicalEffects}</ul>);
    }

    if (socialEffects.length) {
      output.push(
        <Typography
          sx={{
            fontSize: '100%',
            fontWeight: 600,
            mt: 2,
            mb: '-20px',
          }}
        >
          {t('General')}
        </Typography>,
      );
      output.push(<ul>{socialEffects}</ul>);
    }

    if (combatEffects.length) {
      output.push(
        <Typography
          sx={{
            fontSize: '100%',
            fontWeight: 600,
            mt: 2,
            mb: '-20px',
          }}
        >
          {t('Combat', {}, 'statCategory')}
        </Typography>,
      );
      output.push(<ul>{combatEffects}</ul>);
    }

    if (craftingEffects.length) {
      output.push(
        <Typography
          sx={{
            fontSize: '100%',
            fontWeight: 600,
            mt: 2,
            mb: '-20px',
          }}
        >
          {t('Crafting', {}, 'statCategory')}
        </Typography>,
      );
      output.push(<ul>{craftingEffects}</ul>);
    }

    return <>{output}</>;
  };

  const renderScrollableContent = () => {
    const requirementArgs = {
      player,
      combatEntity,
      craftingEntity,
      breakthrough: breakthroughState,
    };
    const totalRequirements = getTotalRequirements(breakthrough, requirementArgs);

    return (
      <>
        {!viewOnly && (
          <>
            <Typography
              sx={{
                fontSize: '120%',
                fontWeight: 600,
                lineHeight: '0px',
                mt: 2,
              }}
            >
              {t('Requirements')}{' '}
              {getBreakthroughNumDone(breakthrough, requirementArgs) +
                (hasRequiredQi ? 1 : 0) +
                (player.realmProgress === 'Late' ? 1 : 0)}
              /{totalRequirements + 2}:
            </Typography>
            <TutorialWrapper elementId={breakthroughRequirements}>
              <Box sx={{ fontSize: '1.2rem', '& .MuiTypography-root': { fontSize: 'inherit' } }}>
                <ul>
                  <li
                    key={'bottleneck'}
                    style={{
                      textDecoration: player.realmProgress === 'Late' ? 'underline' : undefined,
                      textDecorationSkipInk: 'none',
                      textUnderlineOffset: '-5px',
                    }}
                  >
                    <GameTooltip
                      provider={() => (
                        <GameTooltipBox>
                          <Typography
                            sx={{
                              fontSize: '120%',
                              fontWeight: 600,
                            }}
                          >
                            {t(
                              'Use qi and Bottleneck Pills to pass the Early and Middle bottlenecks',
                            )}
                          </Typography>
                        </GameTooltipBox>
                      )}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                        }}
                      >
                        <Typography>
                          {t('Reach', undefined, 'breakthrough')}{' '}
                          {parseTooltipLine(
                            `<rlm>${t(`${realmToName[realm]} (${realmToTier[realm]}) Late`)}</rlm>`,
                          )}
                        </Typography>
                        {player.realmProgress === 'Late' && <Done sx={{ color: 'green', ml: 1 }} />}
                      </Box>
                    </GameTooltip>
                  </li>
                  <li
                    key={'qi'}
                    style={{
                      textDecoration: hasRequiredQi ? 'underline' : undefined,
                      textDecorationSkipInk: 'none',
                      textUnderlineOffset: '-5px',
                    }}
                  >
                    <GameTooltip
                      provider={() => (
                        <GameTooltipBox>
                          <Typography
                            sx={{
                              fontSize: '120%',
                              fontWeight: 600,
                            }}
                          >
                            {t('Acquire Qi from combat, natural resources, or elixirs')}
                          </Typography>
                        </GameTooltipBox>
                      )}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                        }}
                      >
                        <Typography>
                          {parseTooltipLine(`<num>${getBreakthroughQi(realm, 'Late')}</num>`)}{' '}
                          {t('Qi', undefined, 'qi')}
                        </Typography>
                        {hasRequiredQi && <Done sx={{ color: 'green', ml: 1 }} />}
                      </Box>
                    </GameTooltip>
                  </li>
                  {breakthrough.requirements.map((e, i) => {
                    const result = e({
                      player,
                      combatEntity,
                      craftingEntity,
                      breakthrough: breakthroughState,
                    });
                    return (
                      <li
                        key={i}
                        style={{
                          textDecoration: result.done ? 'underline' : undefined,
                          textDecorationSkipInk: 'none',
                          textUnderlineOffset: '-5px',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                          }}
                        >
                          {result.preview}
                          {result.done && <Done sx={{ color: 'green', ml: 1 }} />}
                        </Box>
                      </li>
                    );
                  })}
                </ul>
              </Box>
            </TutorialWrapper>
          </>
        )}
        <Box
          sx={{
            display: 'flex',
            justifyItems: 'center',
            alignItems: 'center',
            mt: 1,
          }}
        >
          <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
          <Typography
            sx={{
              fontSize: '150%',
              fontWeight: 600,
              alignSelf: 'center',
              mx: 1,
            }}
          >
            {t('Effects')}
          </Typography>
          <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
        </Box>
        <TutorialWrapper elementId={breakthroughStats}>
          <Box>{renderBreakthroughEffects()}</Box>
        </TutorialWrapper>
      </>
    );
  };

  return (
    <GameDialog
      id="breakthrough-preview"
      onClose={onClose}
      showBackdrop
      width="sm"
      height="90vh"
      removePad
      title={dialogTitle}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          pt: 1,
          mt: 3,
        }}
      >
        <Typography
          sx={{
            textAlign: 'center',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {dialogSubtitle}
        </Typography>
        <Typography
          sx={{
            fontSize: '120%',
            my: 5,
            mx: 5,
          }}
        >
          {t(dialogDescription)}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
            position: 'relative',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              px: 3,
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
            }}
          >
            {renderScrollableContent()}
          </Box>
        </Box>
        {children}
      </Box>
    </GameDialog>
  );
};
