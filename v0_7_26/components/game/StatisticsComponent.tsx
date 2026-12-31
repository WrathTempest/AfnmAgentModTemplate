import { AwakeningPreview } from '../../screens/cultivation/meridianOpening/AwakeningPreview';
import { cssVariableStyle } from '../../util/inlineStyles';
import { FemaleOutlined, MaleOutlined, Upload } from '@mui/icons-material';
import { getArtefactSlots } from '../../util/getArtefactSlots';
import { Box, Typography, useTheme, IconButton, Avatar, Badge, Divider } from '@mui/material';
import { Fragment, ReactNode, useMemo, useState } from 'react';
import type { Buff } from '../../types/buff';
import { getPlayerEntityCacheRevision } from '../../util/playerEntityCacheRevision';
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { updatePlayerCustomImages } from '../../store/slices/playerSlice';
import { CustomImageUploadDialog } from './CustomImageUploadDialog';
import type { EntityImage } from '../../types/entityImage';
import { RealmProgress, realmProgress, realmToName, realmToTier, realms } from '../../types/realm';
import {
  PhysicalStatistic,
  combatStatToDescription,
  combatStatToName,
  combatStatistics,
  craftingStatToDescription,
  craftingStatToName,
  craftingStatistics,
  physicalStatToDescription,
  physicalStatToName,
  physicalStatistics,
  socialStatToDescription,
  socialStatToName,
  socialStatistics,
} from '../../types/stat';
import { calculateMitigation } from '../../util/calculateDamage';
import { withCombatBuffs } from '../../util/withCombatBuffs';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import {
  getEffectivePhysicalStats,
  getFirmamentBreachBuff,
  getFirmamentBreachCraftingBuff,
} from '../../util/getEffectivePhysicalStats';

import { getCharisma } from '../../util/getCharisma';
import { getCharismaDiscount } from '../../util/getCharismaDiscount';
import { getMasteryPoints } from '../../util/getMasteryPoints';
import { getBreakthroughQi } from '../../util/getMaxQi';
import { getMaxQiDroplets } from '../../util/getMaxQiDroplets';
import { getMoveSpeed, getReadableMoveSpeed } from '../../util/getMoveSpeedMultiplier';
import { getExplorationBonus } from '../../util/getExplorationBonus';
import { getQiAbsorption, getQiAbsorptionMultiplier } from '../../util/getQiAbsorptionMultiplier';
import { getQiCondenseMultiplier } from '../../util/getQiCondenseMultiplier';
import { DestinyTooltip } from '../tooltip/DestinyTooltip';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { createGoldenCrosshatchPreset } from '../../util/crosshatchPatterns';
import { EquipmentComponent } from './EquipmentComponent';
import { elementToName, techniqueElements } from '../../types/element';
import { getLifeSpan } from '../../util/getLifespan';
import { getDestinies } from '../../util/getDestinies';
import { getBackgrounds } from '../../util/getBackgrounds';
import { characterMap } from '../../data/characters/characters';
import { getCurrentRelDef } from '../../util/getRelationshipArray';
import { formatNumber } from '../../util/formatNumber';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { getBattlesenseBonus } from '../../util/getBattlesenseBonus';
import { getBonusRestoredDroplets } from '../../util/getBonusRestoredDroplets';
import { getStartingBarrier } from '../../util/getStartingBarrier';
import PlayerImageComponent from './PlayerImageComponent';
import { getAmountColor } from '../tooltip/colours';
import { usePlaySfx } from '../audio/usePlaySfx';
import { TooltipLine } from '../tooltip/TooltipLine';
import { calculateBarrierDR, calculateEffectiveBarrierDR } from '../../combat/utils';
import { getPillarCreationStats } from '../../util/getPillarCreationStats';
import { BuffIcon } from './BuffIcon';
import { CraftingBuffTooltip } from '../tooltip/CraftingBuffTooltip';
import { defaultProgressState, defaultRecipeStats } from '../tooltip/defaultCraftingState';
import { getActivePartyMembers, ignoresCompanionLimit } from '../../util/isCharacterInParty';
import {
  getNextCompanionCapacityRequirement,
  getPlayerCompanionProgression,
} from '../../util/companionProgression';
import { BackgroundTooltip } from '../tooltip/BackgroundTooltip';
import { ResponsiveTypography } from '../mui/ResponsiveTypography';
import { t, tr } from '../../util/translation';
import type { Translatable } from '../../types/translatable';
import { getToxicityDiscount } from '../../util/getResistance';
import { SectRankLabel } from './SectRankLabel';
import { getAwakenedPath, getCurrentForgedStatName } from '../../util/getMeridianEffects';
import { PhysicalStatTooltip } from './PhysicalStatTooltip';
import { getPerStatScalingRows, type CurrentStatSection } from '../../util/getStatIncrements';

const currentStatSections: { section: CurrentStatSection; label: Translatable }[] = [
  { section: 'general', label: tr('Current') },
  { section: 'combat', label: tr('Combat', undefined, 'statCategory') },
  { section: 'crafting', label: tr('Crafting', undefined, 'statCategory') },
];

const backgroundStepLabels = ['Birth', 'Childhood', 'Treasure'];

export const StatisticsComponent: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const effectivePhysicalStats = getEffectivePhysicalStats(player.physicalStats, breakthrough);
  const baseCombatState = getPlayerCombatEntity();
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const forgingBT = breakthrough.bodyForging?.forging?.forgedStats;

  const variables = getVariablesFromEntity(baseCombatState).asRecord();
  const combatToxicityDiscount = getToxicityDiscount(variables.resistance);

  const characters = useSelector((state: RootState) => state.characters);
  const companionProgression = getPlayerCompanionProgression(player, breakthrough);
  const activePartySize = getActivePartyMembers(characters, companionProgression.capacity).filter(
    (member) => !ignoresCompanionLimit(member.character),
  ).length;

  const entityRevision = getPlayerEntityCacheRevision();
  const companionBuffs = useMemo(() => {
    const buffs: Buff[] = [];
    for (const member of getActivePartyMembers(characters, companionProgression.capacity)) {
      const char = characterMap[member.character];
      const charData = characters.characterData[member.character];
      if (char && charData) {
        const memberRelDef = getCurrentRelDef(char, charData)?.followCharacter;
        if (memberRelDef) {
          buffs.push({ ...memberRelDef.buff, name: '', icon: '' });
        }
      }
    }
    return Object.freeze(buffs);
  }, [characters, companionProgression.capacity, entityRevision]);
  const combatState = useMemo(
    () => withCombatBuffs(baseCombatState, companionBuffs),
    [baseCombatState, companionBuffs],
  );

  const craftState = createPlayerCraftingEntity(player, breakthrough, characters);
  const craftingToxicityDiscount = getToxicityDiscount(craftState.stats.resistance);

  const qiPool = getBreakthroughQi(player.realm, player.realmProgress);

  const pillarStats =
    realms.indexOf(player.realm) > realms.indexOf('pillarCreation')
      ? getPillarCreationStats(breakthrough)
      : undefined;

  const handleOpenImageDialog = () => {
    setImageDialogOpen(true);
    playSfx('Select');
  };

  const handleSaveCustomImages = (customImages: EntityImage | undefined) => {
    // The reducer handles saving/restoring the original image index automatically
    dispatch(updatePlayerCustomImages(customImages));
  };

  const getSexIcon = () => {
    if (player.sex === 'male') {
      return (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Male')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <MaleOutlined />
        </GameTooltip>
      );
    } else if (player.sex === 'female') {
      return (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Female')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <FemaleOutlined />
        </GameTooltip>
      );
    }
  };

  const createStatRow = (
    tooltip: ReactNode,
    name: ReactNode,
    value: ReactNode,
    stat?: PhysicalStatistic,
  ) => {
    return (
      <GameTooltip
        provider={() => (
          <>
            <GameTooltipBox>
              <Typography sx={{ fontSize: '120%' }}>{tooltip}</Typography>
            </GameTooltipBox>
            {stat && (
              <PhysicalStatTooltip stat={stat} breakthrough={breakthrough} player={player} />
            )}
          </>
        )}
      >
        <Box sx={{ display: 'flex', width: '100%', pointerEvents: 'all' }}>
          <Box sx={{ width: '50%', position: 'relative' }}>
            <ResponsiveTypography
              fontSize="110%"
              noWrap
              sizeToContent
              sx={{ textAlign: 'right', color: stat && forgingBT && forgingBT[stat] ? 'gold' : '' }}
            >
              {stat && forgingBT && forgingBT[stat]
                ? parseTooltipLine(
                    t('{stat}<rlm>:</rlm>', {
                      stat: getCurrentForgedStatName(
                        breakthrough,
                        stat,
                        effectivePhysicalStats[stat],
                      ),
                    }),
                  )
                : name}
            </ResponsiveTypography>
          </Box>
          <Box sx={{ width: '40%', position: 'relative' }}>
            <ResponsiveTypography
              fontSize="120%"
              noWrap
              sizeToContent
              sx={{
                fontWeight: 600,
                color: getAmountColor(theme),
              }}
            >
              {value}
            </ResponsiveTypography>
          </Box>
        </Box>
      </GameTooltip>
    );
  };

  const getQiBarWidth = (tier: RealmProgress): string => {
    switch (tier) {
      case 'Early':
        return '200px';
      case 'Middle':
        return '250px';
      case 'Late':
        return '300px';
    }
  };

  const getQiBarBg = (tier: RealmProgress): string => {
    if (tier === player.realmProgress) {
      return 'rgb(50,50,50)';
    }

    const index = realmProgress.indexOf(tier);
    const playerIndex = realmProgress.indexOf(player.realmProgress);

    if (index < playerIndex) {
      return 'linear-gradient(gold, goldenrod)';
    }

    return 'rgb(35,35,35)';
  };

  const renderQiBar = (tier: RealmProgress) => {
    return (
      <Box
        sx={{
          display: 'flex',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            height: '20px',
            position: 'relative',
            mb: '-10px',
          }}
          style={{
            width: getQiBarWidth(tier),
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              borderRadius: '15px',
            }}
            style={{
              background: getQiBarBg(tier),
            }}
          />

          {(() => {
            const index = realmProgress.indexOf(tier);
            const playerIndex = realmProgress.indexOf(player.realmProgress);

            // Show qi bar for current tier or completed tiers
            if (tier === player.realmProgress || index < playerIndex) {
              const width =
                tier === player.realmProgress
                  ? Math.min(100, (player.qi / qiPool) * 100) + '%'
                  : '100%'; // Completed tiers are full

              return (
                <Box
                  sx={{
                    position: 'absolute',
                    right: 0,
                    height: '100%',
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%), linear-gradient(45deg, #FFD700, #FFA500, #FFD700, #FFFF99)',
                    backgroundSize: '200% 100%, 100% 100%',
                    backgroundPosition: '-200% 0, 0 0',
                    borderRadius: '15px',
                    transition: 'width 5s',
                  }}
                  style={{
                    width: width,
                  }}
                />
              );
            }
            return null;
          })()}
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              border: '3px outset darkgrey',
              borderRadius: '15px',
            }}
          />
        </Box>
      </Box>
    );
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        position: 'relative',
        minWidth: '900px',
        userSelect: 'none',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          position: 'absolute',
          overflowY: 'auto',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            mt: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: '200%',
              }}
            >
              {player.forename} {player.surname}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                ml: 1,
              }}
            >
              {getSexIcon()}
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              my: 0.3,
            }}
          >
            {(() => {
              const backgrounds = getBackgrounds(player);
              return [
                {
                  label: backgroundStepLabels[0],
                  background: backgrounds[0],
                },
                {
                  label: backgroundStepLabels[1],
                  background: backgrounds[1],
                },
                {
                  label: backgroundStepLabels[2],
                  background: backgrounds[2],
                },
              ].map(
                (entry) =>
                  entry.background && (
                    <GameTooltip
                      key={entry.label}
                      provider={() => (
                        <BackgroundTooltip
                          background={entry.background!}
                          breakthrough={breakthrough}
                          player={player}
                        />
                      )}
                    >
                      <Box
                        sx={{
                          px: 1,
                          py: 0.1,
                          ml: 0.5,
                          mt: 0.5,
                          background: 'rgba(139, 90, 43, 0.85)',
                          borderRadius: '4px',
                          border: '2px outset rgba(212, 175, 55, 0.9)',
                        }}
                      >
                        <Typography
                          sx={{
                            color: 'white',
                            fontSize: '120%',

                            textShadow:
                              '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                          }}
                        >
                          {t('{category}: {name}', {
                            category: t(entry.label),
                            name: t(entry.background.name),
                          })}
                        </Typography>
                      </Box>
                    </GameTooltip>
                  ),
              );
            })()}
            <Box sx={{ display: 'flex', alignItems: 'center', ml: 0.5, mt: 0.5 }}>
              <SectRankLabel />
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            {getDestinies(player).map((e) => (
              <GameTooltip
                provider={() => (
                  <DestinyTooltip destiny={e} player={player} breakthrough={breakthrough} />
                )}
              >
                <Box
                  sx={{
                    px: 1,
                    py: 0.1,
                    ml: 0.5,
                    mt: 0.5,
                    background: 'goldenrod',
                    borderRadius: '4px',
                    border: '2px outset gold',
                  }}
                >
                  <Typography
                    sx={{
                      color: 'white',
                      fontSize: '120%',

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    }}
                  >
                    {t(e.name)}
                  </Typography>
                </Box>
              </GameTooltip>
            ))}
            {player.realmOverride && (
              <Box
                sx={{
                  px: 1,
                  py: 0.1,
                  ml: 0.5,
                  mt: 0.5,
                  background: 'goldenrod',
                  borderRadius: '4px',
                  border: '2px outset gold',
                }}
              >
                <Typography
                  sx={{
                    color: 'white',
                    fontSize: '120%',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t(`Promotion: ${realmToName[player.realmOverride]}`)}
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mt: '-25px',
            pointerEvents: 'none',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexGrow: 1,
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
                flexBasis: 0,
              }}
            />
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                flexGrow: 1,
                justifyContent: 'center',
                ml: 3,
                flexBasis: 0,
              }}
            >
              {physicalStatistics.map((e) => {
                return createStatRow(
                  <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Typography>
                      {parseTooltipLine(
                        t(`{desc}`, {
                          desc: physicalStatToDescription[e],
                        }),
                      )}
                    </Typography>
                    {currentStatSections.map(({ section, label }) => {
                      const rows = getPerStatScalingRows(e, {
                        baseStats: player.physicalStats,
                        effectiveStats: effectivePhysicalStats,
                        forgedStats: breakthrough.bodyForging?.forging?.forgedStats,
                        breakthrough,
                        section,
                      });
                      return (
                        <Fragment key={section}>
                          {section === 'general' ? (
                            <Box sx={{ display: 'flex', mt: 2 }}>
                              <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
                              <Typography sx={{ mx: 2 }}>{t(label)}</Typography>
                              <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
                            </Box>
                          ) : (
                            <Box sx={{ mt: 1, mb: 0.25 }}>
                              <Typography component="h3" sx={{ fontWeight: 600 }}>
                                {t(label)}
                              </Typography>
                            </Box>
                          )}
                          <Typography>
                            {parseTooltipLine(t('{stats}', { stats: rows.join('<br>') }))}
                          </Typography>
                          {section !== 'general' &&
                            breakthrough.bodyForging?.forging?.forgedStats[e] && (
                              <AwakeningPreview
                                stat={e}
                                value={effectivePhysicalStats[e]}
                                pathName={getAwakenedPath(breakthrough, e)}
                                activeOnly
                                effectMode={section}
                              />
                            )}
                        </Fragment>
                      );
                    })}
                  </Box>,
                  parseTooltipLine(t(physicalStatToName[e], {}, 'physicalStat') + '<rlm>:</rlm>'),
                  effectivePhysicalStats[e],
                  e,
                );
              })}
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                pointerEvents: 'none',
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  width: '400px',
                  height: '300px',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    width: '300px',
                    height: '300px',
                    left: 50,
                    top: 50,

                    background:
                      'radial-gradient(circle, rgba(0,0,0,255) 0%, rgba(0,0,10,255) 40%, rgba(0,0,10,0) 69%)',

                    border: '6px double darkgrey',
                    borderRadius: '200px',
                  }}
                />
                <PlayerImageComponent player={player} size="400px" />
                <Box
                  sx={{
                    position: 'absolute',
                    width: '50px',
                    height: '50px',
                    bottom: 10,
                    left: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    background: 'rgb(50,50,50)',
                    borderRadius: '25px',
                    border: '2px outset darkgrey',
                    pointerEvents: 'all',
                  }}
                >
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <TooltipLine>
                          {player.customImagePath || player.customImages?.idle
                            ? t('Manage Custom Images')
                            : t('Upload Custom Images')}
                        </TooltipLine>
                      </GameTooltipBox>
                    )}
                  >
                    <IconButton
                      onClick={handleOpenImageDialog}
                      onMouseEnter={() => playSfx('Hover')}
                      sx={{
                        color: 'gold',
                      }}
                    >
                      <Upload />
                    </IconButton>
                  </GameTooltip>
                </Box>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '-10px',
                    mt: '-20px',
                  }}
                >
                  {renderQiBar('Late')}
                  {renderQiBar('Middle')}
                  {renderQiBar('Early')}
                </Box>
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <Typography
                        sx={{
                          fontSize: '120%',
                        }}
                      >
                        {t(
                          `${realmToName[player.realm]} (${realmToTier[player.realm]}) ${player.realmProgress}`,
                        )}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <Box
                    style={cssVariableStyle({
                      '--afnm-statisticscomponent-59-0': createGoldenCrosshatchPreset('iconButton'),
                    })}
                    sx={{
                      position: 'absolute',
                      width: '75px',
                      height: '75px',
                      bottom: -10,
                      right: 25,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',

                      background: `
                        radial-gradient(
                          ellipse at center,
                          rgb(40, 35, 30) 0%,
                          rgb(50, 42, 35) 30%,
                          rgb(60, 50, 40) 50%,
                          rgb(70, 58, 45) 70%,
                          rgb(80, 65, 50) 100%
                        )
                      `,

                      borderRadius: '50%',
                      border: '3px solid #d4af37',

                      boxShadow: `
                        inset 0 2px 4px rgba(0, 0, 0, 0.3),
                        inset 0 -2px 4px rgba(0, 0, 0, 0.5),
                        0 2px 4px rgba(0, 0, 0, 0.3),
                        0 0 12px rgba(212, 175, 55, 0.3)
                      `,

                      pointerEvents: 'all',
                      zIndex: 10,

                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: '0',
                        left: '0',
                        right: '0',
                        bottom: '0',
                        background: 'var(--afnm-statisticscomponent-59-0)',
                        mask: `
                          radial-gradient(
                            ellipse at center,
                            transparent 0%,
                            transparent 30%,
                            black 70%,
                            black 100%
                          )
                        `,
                        WebkitMask: `
                          radial-gradient(
                            ellipse at center,
                            transparent 0%,
                            transparent 30%,
                            black 70%,
                            black 100%
                          )
                        `,
                        borderRadius: '50%',
                        pointerEvents: 'none',
                      },

                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        top: '3px',
                        left: '3px',
                        right: '3px',
                        bottom: '3px',
                        border: '1px solid rgba(212, 175, 55, 0.4)',
                        borderRadius: '50%',
                        pointerEvents: 'none',
                      },

                      '& > *': {
                        position: 'relative',
                        zIndex: 1,
                      },
                    }}
                  >
                    <Typography
                      sx={{
                        color: 'gold',
                        textAlign: 'center',
                        fontWeight: 600,

                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                      }}
                    >
                      {t('Realm')}
                    </Typography>
                    <Typography
                      sx={{
                        color: 'gold',
                        textAlign: 'center',
                        fontWeight: 600,
                        lineHeight: '10px',

                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                      }}
                    >
                      {t(realmToTier[player.realm])}
                    </Typography>
                    <Typography
                      sx={{
                        color: 'gold',
                        textAlign: 'center',
                        fontWeight: 600,
                        lineHeight: '20px',

                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                      }}
                    >
                      {t(player.realmProgress)}
                    </Typography>
                  </Box>
                </GameTooltip>
              </Box>
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                ml: 3,
                flexGrow: 1,
                flexBasis: 0,
              }}
            >
              {socialStatistics
                .filter(
                  (e) =>
                    e !== 'condenseEfficiency' &&
                    e !== 'pillsPerRound' &&
                    e !== 'artefactslots' &&
                    e !== 'talismanslots' &&
                    e !== 'pillReplication',
                )
                .map((e) => {
                  if (e === 'charisma') {
                    const fullCha = getCharisma(player, breakthrough);
                    const discountMult = (getCharismaDiscount(fullCha, player.realm) - 1) * -1;
                    const toDisplay = Math.floor(discountMult * 100);
                    const aidStrength = Math.round(companionProgression.aidMultiplier * 100);
                    const nextPartySize = getNextCompanionCapacityRequirement(fullCha);
                    return (
                      <Fragment key={e}>
                        {createStatRow(
                          <>
                            {parseTooltipLine(t(socialStatToDescription[e]))}
                            <br />
                            {parseTooltipLine(
                              t('Current discount: <num>{discount}%</num>', {
                                discount: toDisplay,
                              }),
                            )}
                            <br />
                            {parseTooltipLine(
                              t(
                                'Companion aid and dual cultivation satisfaction: <num>{strength}%</num>',
                                {
                                  strength: aidStrength,
                                },
                              ),
                            )}
                          </>,
                          t(socialStatToName[e], {}, 'socialStat') + ':',
                          formatNumber(fullCha) + ` (${toDisplay}%)`,
                        )}
                        {createStatRow(
                          <>
                            {parseTooltipLine(
                              t(
                                '<num>{active}</num> of your <num>{capacity}</num> companion slots are occupied. Only active companions provide aid and join expeditions.',
                                {
                                  active: activePartySize,
                                  capacity: companionProgression.capacity,
                                },
                              ),
                            )}
                            <br />
                            {nextPartySize
                              ? parseTooltipLine(
                                  t(
                                    'Reach <num>{charisma}</num> Charisma to unlock <num>{capacity}</num> companion slots.',
                                    {
                                      charisma: nextPartySize.charisma,
                                      capacity: nextPartySize.capacity,
                                    },
                                  ),
                                )
                              : t('All companion slots are unlocked.')}
                          </>,
                          t('Party Size') + ':',
                          `${activePartySize} / ${companionProgression.capacity}`,
                        )}
                      </Fragment>
                    );
                  } else if (e === 'age') {
                    const lifespan = getLifeSpan(player, breakthrough);
                    const age = player.socialStats[e];
                    if (age > lifespan - 10) {
                      return createStatRow(
                        parseTooltipLine(
                          t(socialStatToDescription[e]) +
                            t(' Currently dying of old age. Stat penalty: <num>30%</num>'),
                        ),
                        t(socialStatToName[e], {}, 'socialStat') + ':',
                        <>{t('{age} (Dying)', { age })}</>,
                      );
                    } else if (age > lifespan - 20) {
                      return createStatRow(
                        parseTooltipLine(
                          t(socialStatToDescription[e]) +
                            t(' Currently growing old. Stat penalty: <num>10%</num>'),
                        ),
                        t(socialStatToName[e], {}, 'socialStat') + ':',
                        <>{t('{age} (Ancient)', { age })}</>,
                      );
                    }

                    return createStatRow(
                      parseTooltipLine(t(socialStatToDescription[e])),
                      t(socialStatToName[e], {}, 'socialStat') + ':',
                      age,
                    );
                  } else if (e === 'lifespan') {
                    const lifespan = getLifeSpan(player, breakthrough);
                    return createStatRow(
                      parseTooltipLine(t(socialStatToDescription[e])),
                      t(socialStatToName[e], {}, 'socialStat') + ':',
                      lifespan,
                    );
                  } else if (e === 'craftskill') {
                    const bonusSlots = Math.floor(player.socialStats.craftskill / 200);
                    return createStatRow(
                      parseTooltipLine(
                        t(socialStatToDescription['craftskill']) +
                          ` ${t('Current bonus:')} <num>${craftState.skillBonus}%</num> ${t('and')} <num>+${bonusSlots}</num> ${t('slots')}.`,
                      ),
                      t(socialStatToName['craftskill'], {}, 'socialStat') + ':',
                      player.socialStats['craftskill'] + ` (+${craftState.skillBonus}%)`,
                    );
                  } else if (e === 'battlesense') {
                    return createStatRow(
                      parseTooltipLine(
                        t(socialStatToDescription['battlesense']) +
                          ` ${t('Current bonus:')} <num>${getBattlesenseBonus(player.socialStats.battlesense)}%</num>.`,
                      ),
                      t(socialStatToName['battlesense'], {}, 'socialStat') + ':',
                      player.socialStats['battlesense'] +
                        ` (+${getBattlesenseBonus(player.socialStats.battlesense)}%)`,
                    );
                  } else {
                    return createStatRow(
                      parseTooltipLine(t(socialStatToDescription[e])),
                      t(socialStatToName[e], {}, 'socialStat') + ':',
                      formatNumber(player.socialStats[e]),
                    );
                  }
                })}
            </Box>
            <Box
              sx={{
                flexGrow: 1,
                flexBasis: 0,
              }}
            />
          </Box>
        </Box>
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            mb: 1,
          }}
        >
          <EquipmentComponent />
        </Box>
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            mt: '-18px',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: '200%',
                textAlign: 'center',
              }}
            >
              {t('Combat', {}, 'screen')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {combatStatistics.map((e) => {
                let desc = combatStatToDescription[e];
                if (!desc) {
                  return null;
                }
                desc = t(desc);

                if (
                  (e === 'formationPartRecovery' ||
                    e === 'pillReplication' ||
                    e === 'artefactCritChance') &&
                  variables[e] === 0
                ) {
                  return null;
                }

                if (e === 'defense') {
                  const reduction =
                    100 -
                    Math.floor(
                      calculateMitigation(variables.defense, player.realm, player.realmProgress) *
                        100,
                    );
                  return createStatRow(
                    parseTooltipLine(
                      `${desc} <br>${t('Current reduction:')} <num>${reduction}%</num>`,
                    ),
                    t(combatStatToName[e], {}, 'combatStat') + ':',
                    formatNumber(variables[e]) + ` (${reduction}%)`,
                  );
                } else if (e === 'critchance') {
                  return createStatRow(
                    parseTooltipLine(
                      `${desc} <br>${t('Current bonus multiplier:')} <num>${variables.critmultiplier}%</num>`,
                    ),
                    t(combatStatToName[e], {}, 'combatStat') + ':',
                    formatNumber(variables[e], { maximumFractionDigits: 1 }) +
                      `% (${variables.critmultiplier}%)`,
                  );
                } else if (e === 'critmultiplier') {
                  return createStatRow(
                    desc,
                    t(combatStatToName[e], {}, 'combatStat') + ':',
                    variables[e] + '%',
                  );
                } else if (e === 'barrierMitigation') {
                  const barrierDR = Math.round(calculateBarrierDR(variables[e]));
                  const effectiveBarrierDR = calculateEffectiveBarrierDR(
                    variables[e],
                    variables.barrierDR,
                  );
                  return createStatRow(
                    parseTooltipLine(
                      `${desc} ${t(`Raw value: <num>{rawValue}%</num><br>Barrier Resistance: <num>{actualBarrierDR}%</num><br>Effective reduction: <num>{barrierDR}%</num>`, { rawValue: formatNumber(variables[e]), actualBarrierDR: variables.barrierDR, barrierDR: effectiveBarrierDR })}`,
                    ),
                    t(combatStatToName[e], {}, 'combatStat') + ':',
                    formatNumber(barrierDR) + `% (${formatNumber(variables.barrierDR)}%)`,
                  );
                } else if (e === 'barrierDR') {
                  return createStatRow(
                    desc,
                    t(combatStatToName[e], {}, 'combatStat') + ':',
                    variables[e] + '%',
                  );
                } else if (e === 'maxbarrier') {
                  const barrierDegeneration = Math.max(0, 30 - variables.barrierDegenReduction);
                  const formattedBarrierDegeneration = formatNumber(barrierDegeneration, {
                    maximumFractionDigits: 1,
                  });
                  const startingBarrier = getStartingBarrier(
                    combatState.startingBarrierPercent ?? 0,
                    variables[e],
                  );
                  return createStatRow(
                    parseTooltipLine(
                      `${desc} ${t('Your <b>Meridians</b> fill <num>{startingBarrier}</num> of it when combat begins.', { startingBarrier: formatNumber(startingBarrier) })} <br>${t('Your current <b>Barrier Degeneration</b> is <num>{degeneration}%</num>.', { degeneration: formattedBarrierDegeneration })}`,
                    ),
                    t(combatStatToName[e], {}, 'combatStat') + ':',
                    formatNumber(variables[e]) + ` (${formattedBarrierDegeneration}%)`,
                  );
                } else if (e === 'maxtoxicity') {
                  return createStatRow(
                    parseTooltipLine(
                      `${t('Your ability to handle the effects of alchemical creations. Your maximum toxicity is')} <num>${variables[e]}</num>, ${t('and your current resistance to toxicity is')} <num>${combatToxicityDiscount}%</num>.`,
                    ),
                    t(combatStatToName[e], {}, 'combatStat') + ':',
                    `${variables[e]} (${combatToxicityDiscount}%)`,
                  );
                } else if (e === 'resistance') {
                  return null;
                } else if (e === 'itemEffectiveness' || e === 'overcrit') {
                  return createStatRow(
                    desc,
                    t(combatStatToName[e], {}, 'combatStat') + ':',
                    formatNumber(variables[e]) + '%',
                  );
                } else if (e === 'power') {
                  return createStatRow(
                    desc,
                    t(combatStatToName[e], {}, 'combatStat') + ':',
                    formatNumber(variables.base_power),
                  );
                }

                return createStatRow(
                  parseTooltipLine(desc),
                  t(combatStatToName[e], {}, 'combatStat') + ':',
                  formatNumber(variables[e]),
                );
              })}
              {createStatRow(
                parseTooltipLine(
                  t(
                    'The multiplier to your vitality you get from your realm. This applies to <b>Max Health</b>, <b>Max Barrier</b>, <b>Healing</b>, <b>Barrier</b>, <b>Temp Health</b>, and <b>Guardian Health</b>.',
                    {
                      multiplier: formatNumber(combatState.vitalityMultiplier ?? 1),
                    },
                  ),
                ),
                t('Vitality Multiplier', {}, 'combatStat') + ':',
                formatNumber(combatState.vitalityMultiplier ?? 1) + 'x',
              )}
            </Box>
            {(() => {
              const firmamentBreachBuff = getFirmamentBreachBuff(breakthrough);
              const pillarBuffs = pillarStats?.combatBuffs ?? [];
              if (!firmamentBreachBuff && pillarBuffs.length === 0) return null;
              return (
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 0.5,
                    justifyContent: 'center',
                  }}
                >
                  {firmamentBreachBuff && (
                    <BuffIcon
                      key="combat-buff-firmament-breach"
                      buff={firmamentBreachBuff}
                      entity={combatState}
                      size={35}
                      avatarSx={{ border: '2px outset #b35454' }}
                    />
                  )}
                  {pillarBuffs.map((buffData, index) => (
                    <BuffIcon
                      key={`combat-buff-${index}`}
                      buff={buffData.buff}
                      entity={combatState}
                      size={35}
                      avatarSx={{ border: '2px outset gold' }}
                    />
                  ))}
                </Box>
              );
            })()}
          </Box>
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: '200%',
                textAlign: 'center',
              }}
            >
              {t('General')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {createStatRow(
                parseTooltipLine(
                  `${t('The speed at which you can travel around the world. Current:')} <num>${getReadableMoveSpeed(player, breakthrough)}%</num>`,
                ),
                t('Travel Speed:'),
                formatNumber(getMoveSpeed(player, breakthrough)) +
                  ` (${getReadableMoveSpeed(player, breakthrough)}%)`,
              )}
              {getExplorationBonus(player) > 0 &&
                createStatRow(
                  parseTooltipLine(
                    t(
                      'The speed at which you explore new areas within a location. Higher exploration speed also increases the rate at which rare events are encountered.',
                    ),
                  ),
                  t('Exploration Speed:'),
                  `+${Math.floor(getExplorationBonus(player) * 100)}%`,
                )}
              {createStatRow(
                t('The mastery points you have available when mastering techniques.'),
                t('Mastery Points:'),
                getMasteryPoints(player, breakthrough),
              )}
              {createStatRow(
                parseTooltipLine(
                  `${t('The bonus to <b>Qi</b> absorbed when cultivating. Current:')} <num>${Math.floor(getQiAbsorptionMultiplier(player, breakthrough) * 100)}%</num>`,
                ),
                t('Qi Absorption:'),
                `${formatNumber(getQiAbsorption(player, breakthrough))} (${Math.floor(getQiAbsorptionMultiplier(player, breakthrough) * 100)}%)`,
              )}
              {getMaxQiDroplets(player, breakthrough) > 0 &&
                createStatRow(
                  parseTooltipLine(t(socialStatToDescription['condenseEfficiency'])),
                  t(socialStatToName['condenseEfficiency'], {}, 'socialStat') + ':',
                  Math.floor(getQiCondenseMultiplier(player, breakthrough) * 100) + '%',
                )}
              {getMaxQiDroplets(player, breakthrough) > 0 &&
                createStatRow(
                  parseTooltipLine(t('The maximum number of <b>Qi Droplets</b> you can hold.')),
                  t('Max Qi Droplets:'),
                  getMaxQiDroplets(player, breakthrough),
                )}
              {getMaxQiDroplets(player, breakthrough) > 0 &&
                createStatRow(
                  parseTooltipLine(
                    t(
                      'The bonus number of <b>Qi Droplets</b> regenerated after combat. This is in addition to the base of half the droplets spent, and cannot exceed the droplets spent.',
                    ),
                  ),
                  t('Qi Droplet Regeneration:'),
                  '+' + getBonusRestoredDroplets(player, breakthrough),
                )}
              {['artefactslots', 'talismanslots'].map((e) =>
                createStatRow(
                  parseTooltipLine(t(socialStatToDescription[e])),
                  t(socialStatToName[e], {}, 'socialStat') + ':',
                  e === 'artefactslots' ? getArtefactSlots(player) : (player.socialStats[e] ?? 1),
                ),
              )}
              {createStatRow(
                parseTooltipLine(t(socialStatToDescription['pillsPerRound'])),
                t(socialStatToName['pillsPerRound'], {}, 'socialStat') + ':',
                variables.pillsPerRound,
              )}
            </Box>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: '200%',
                textAlign: 'center',
              }}
            >
              {t('Spiritual Root')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {techniqueElements
                .filter((e) => e !== 'none')
                .map((e) => {
                  const affinity = combatState.stats[`${e}Affinity`];
                  const boost = combatState.stats[`${e}Boost`];
                  return createStatRow(
                    parseTooltipLine(
                      t(
                        `Your affinity for ${elementToName[e]} techniques. Current bonus: <num>{bonus}%</num>.`,
                        {
                          bonus: affinity,
                        },
                      ) +
                        (boost > 0
                          ? ` <num>+${Math.floor(boost)}%</num> ${t('boost', {}, 'combatStat')} (${t('total')}: <num>${Math.floor(((100 + affinity) * (100 + boost)) / 100) - 100}%</num>)`
                          : ''),
                    ),
                    ` ${t(elementToName[e], {}, 'element')}:`,
                    player.affinities[e] +
                      ` (+${Math.floor(affinity)}%${boost > 0 ? `/+${Math.floor(boost)}%` : ''})`,
                  );
                })}
              {createStatRow(
                parseTooltipLine(
                  t(
                    `Your affinity for neutral techniques, based on your realm. Current bonus: <num>{bonus}%</num>.`,
                    {
                      bonus: Math.floor(combatState.stats.noneAffinity),
                    },
                  ),
                ),
                ` ${t(elementToName['none'], {}, 'element')}:`,
                `--- (+${Math.floor(combatState.stats.noneAffinity)}%)`,
              )}
            </Box>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: '200%',
                textAlign: 'center',
              }}
            >
              {t('Crafting', {}, 'screen')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {craftingStatistics.map((e) => {
                let desc = craftingStatToDescription[e];
                if (!desc) {
                  return null;
                }

                desc = t(desc);

                if (
                  (e === 'pillReplication' ||
                    e === 'production' ||
                    e === 'refinementCritChance' ||
                    e === 'cauldronBoost' ||
                    e === 'flameBoost' ||
                    e === 'extraFlameSlots') &&
                  craftState.stats[e] === 0
                ) {
                  return null;
                }

                if (e === 'critmultiplier') {
                  return null;
                } else if (e === 'critchance') {
                  return createStatRow(
                    parseTooltipLine(
                      desc +
                        ` ${t('Current bonus multiplier:')} <num>${craftState.stats.critmultiplier}%</num>.`,
                    ),
                    t(craftingStatToName[e], {}, 'craftingStat') + ':',
                    `${formatNumber(craftState.stats[e], { maximumFractionDigits: 1 })}% (${formatNumber(craftState.stats.critmultiplier)}%)`,
                  );
                } else if (e === 'maxtoxicity') {
                  return createStatRow(
                    parseTooltipLine(
                      t(
                        `Your ability to handle the effects of alchemical creations. Your maximum toxicity is <num>{maxToxicity}</num>, and your current resistance to toxicity is <num>{resistance}%</num>.`,
                        {
                          maxToxicity: craftState.stats[e],
                          resistance: craftingToxicityDiscount,
                        },
                      ),
                    ),
                    t(craftingStatToName[e], {}, 'craftingStat') + ':',
                    `${craftState.stats[e]} (${craftingToxicityDiscount}%)`,
                  );
                } else if (e === 'resistance') {
                  return null;
                } else if (e === 'itemEffectiveness') {
                  return createStatRow(
                    desc,
                    t(craftingStatToName[e], {}, 'craftingStat') + ':',
                    formatNumber(craftState.stats[e]) + '%',
                  );
                }

                return createStatRow(
                  parseTooltipLine(desc),
                  t(craftingStatToName[e], {}, 'craftingStat') + ':',
                  formatNumber(craftState.stats[e]),
                );
              })}
            </Box>
            {(() => {
              const breachCraftingBuff = getFirmamentBreachCraftingBuff(breakthrough);
              const pillarCraftingBuffs = pillarStats?.craftingBuffs ?? [];
              if (!breachCraftingBuff && pillarCraftingBuffs.length === 0) return null;
              const renderBuff = (
                buff: (typeof pillarCraftingBuffs)[number]['buff'],
                key: string,
                borderColour: string,
              ) => (
                <GameTooltip
                  key={key}
                  provider={() => (
                    <CraftingBuffTooltip
                      buff={buff}
                      entity={craftState}
                      recipe={defaultRecipeStats}
                      progressState={defaultProgressState}
                    />
                  )}
                >
                  <Badge
                    badgeContent={
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          width: '14px',
                          height: '14px',
                          background: 'black',
                          color: 'white',
                          borderRadius: '50%',
                          p: 0.2,
                          marginTop: '-10px',
                          marginRight: '17px',
                        }}
                      >
                        <Typography
                          sx={{
                            textAlign: 'center',
                            fontSize: '80%',
                          }}
                        >
                          {buff.stacks}
                        </Typography>
                      </Box>
                    }
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  >
                    <Avatar
                      src={buff.icon}
                      sx={{
                        width: '35px',
                        height: '35px',
                      }}
                      style={{
                        border: `2px outset ${borderColour}`,
                      }}
                    />
                  </Badge>
                </GameTooltip>
              );
              return (
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 0.5,
                    justifyContent: 'center',
                  }}
                >
                  {breachCraftingBuff &&
                    renderBuff(breachCraftingBuff, 'crafting-buff-firmament-breach', '#b35454')}
                  {pillarCraftingBuffs.map((buffData, index) =>
                    renderBuff(buffData.buff, `crafting-buff-${index}`, 'gold'),
                  )}
                </Box>
              );
            })()}
          </Box>
        </Box>
      </Box>
      <CustomImageUploadDialog
        open={imageDialogOpen}
        onClose={() => setImageDialogOpen(false)}
        onSave={handleSaveCustomImages}
        initialImages={player.customImages}
      />
    </Box>
  );
};
