import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography, styled } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { locationMap } from '../../data/locations/locations';
import { characterMap } from '../../data/characters/characters';
import { getCharacterRelationship } from '../../util/getCharacterRelationship';
import { getCurrentRelDef, hasRelationshipProgression } from '../../util/getRelationshipArray';
import {
  reputationTierToReputation,
  reputationPerTier,
  reputationTierToName,
  reputationTierToNameOnly,
} from '../../types';
import { getReputationTierName } from '../../util/getReputationTierName';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import {
  Autorenew,
  BrightnessHigh,
  BrightnessLow,
  Favorite,
  Group,
  ThumbUpAlt,
} from '@mui/icons-material';
import { guildMap } from '../../data/guilds/guilds';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { createGoldenCrosshatchPreset } from '../../util/crosshatchPatterns';
import { getReputationDiscount } from '../../util/getReputationDiscount';
import { evalExp } from '../../util/evalExpNoFloor';
import { useGameFlags } from '../hooks/useGameFlags';
import { getCharacterLocation } from '../../util/getCharacterLocation';
import { getApprovalTooltip } from './characterList/approvalUtils';
import { isCharacterInParty } from '../../util/isCharacterInParty';
import { useUnlockedLocations } from '../hooks/useUnlockedLocations';
import { getCustomInteractionCooldowns } from './characterList/getCustomInteractionCooldowns';
import { getCompanionInteractionCooldowns } from './characterList/getCompanionInteractionCooldowns';
import { t } from '../../util/translation';
import { ASPECT_COLOUR } from '../../data/life/manifestationAspects';
import { calculateFilledIcons } from './reputationIcons';
import { usePlaySfx } from '../audio/usePlaySfx';
import {
  celadonFlameBrewersName,
  fallingStarObservatoryName,
  immortalFangSocietyName,
  shenHendaCityName,
  starObserversName,
} from '../../data/locations/locationNames';

const guildMapLocations: Record<string, string> = {
  [celadonFlameBrewersName]: shenHendaCityName,
  [immortalFangSocietyName]: shenHendaCityName,
  [starObserversName]: fallingStarObservatoryName,
};
import { ResponsiveTypography } from '../mui/ResponsiveTypography';

const PremiumEntryBox = styled(Box)({
  background: 'rgb(10,10,10)',
  borderRadius: '5px',
  border: '2px solid gold',
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: '0',
    right: '0',
    bottom: '0',
    width: '50%',
    background: createGoldenCrosshatchPreset('smallBox'),
    mask: `
      linear-gradient(90deg,
        transparent 0%,
        transparent 40%,
        black 100%
      )
    `,
    WebkitMask: `
      linear-gradient(90deg,
        transparent 0%,
        transparent 40%,
        black 100%
      )
    `,
    pointerEvents: 'none',
  },
  '& > *': {
    position: 'relative',
    zIndex: 1,
  },
});

export interface ReputationComponentProps {
  onSelect?: (locationKey: string) => void;
}

export const ReputationComponent: React.FC<ReputationComponentProps> = ({ onSelect }) => {
  const player = useSelector((state: RootState) => state.player.player);
  const guild = useSelector((state: RootState) => state.guild);
  const characters = useSelector((state: RootState) => state.characters);
  const location = useSelector((state: RootState) => state.location);
  const _gameData = useSelector((state: RootState) => state.gameData);
  const fallenStar = useSelector((state: RootState) => state.fallenStar);
  const manifestation = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.manifestation,
  );
  const { flags } = useGameFlags();
  const { get: getUnlockedLocations } = useUnlockedLocations();
  const playSfx = usePlaySfx();

  const entryInteractiveProps = (locationKey: string | undefined) => {
    if (!onSelect || !locationKey) {
      return undefined;
    }
    return {
      onClick: () => onSelect(locationKey),
      onMouseEnter: () => playSfx('Hover'),
      sx: {
        cursor: 'pointer',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        '&:hover': {
          transform: 'scale(1.02)',
          boxShadow: '0 0 12px rgba(255,215,0,0.4)',
        },
      },
    };
  };

  const createLocation = () => {
    return Object.entries(player.reputation)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, reputation]) => {
        const location = locationMap[key];
        if (!location) {
          return null;
        }

        return (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {parseTooltipLine(
                      reputation < reputationTierToReputation.exalted
                        ? t(`<num>{num}</num> more to <name>{name}</name>`, {
                            num: reputationPerTier - (reputation % reputationPerTier),
                            name: t(
                              reputationTierToName[
                                getReputationTierName(reputation + reputationPerTier)
                              ],
                              {},
                              'reputationTier',
                            ),
                          })
                        : t('Max'),
                    )}
                    {parseTooltipLine(
                      t(` (Discount <num>{discount}%</num>)`, {
                        discount: Math.floor(getReputationDiscount(reputation) * 100),
                      }),
                    )}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <PremiumEntryBox
              {...entryInteractiveProps(key)}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                width: '250px',
                alignSelf: 'center',
              }}
            >
              <Typography
                sx={{
                  pr: 2,
                  lineHeight: '5px',
                  fontSize: '110%',
                  color: 'gold',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t(key)}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexGrow: 1,
                  minWidth: 0,
                  minHeight: '36px',
                  alignItems: 'center',
                }}
              >
                <Box
                  sx={{
                    flex: '1 1 auto',
                    minWidth: 0,
                    position: 'relative',
                    alignSelf: 'stretch',
                  }}
                >
                  <ResponsiveTypography
                    fontSize="150%"
                    aria-label={t('Reputation: {tier}', {
                      tier: t(
                        reputationTierToName[getReputationTierName(reputation)],
                        {},
                        'reputationTier',
                      ),
                    })}
                    sx={{
                      px: 2,
                      color: 'white',
                      whiteSpace: 'nowrap',

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    }}
                  >
                    {t(
                      reputationTierToNameOnly[getReputationTierName(reputation)],
                      {},
                      'reputationTier',
                    )}
                  </ResponsiveTypography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    alignSelf: 'center',
                    flexShrink: 0,
                    mb: '-10px',
                    mr: 1,
                    gap: '2px',
                  }}
                >
                  {Array(5)
                    .fill(1)
                    .map((e, i) => (
                      <Box
                        sx={{
                          position: 'relative',
                          alignSelf: 'center',
                        }}
                      >
                        <ThumbUpAlt
                          sx={{
                            color: 'black',
                            filter: 'blur(2.5px)',
                            width: '18px',
                            height: '18px',
                          }}
                        />
                        <ThumbUpAlt
                          sx={{
                            color: 'var(--afnm-selector-reputationcomponent-12-0)',
                            position: 'absolute',
                            left: 0,
                            width: '18px',
                            height: '18px',
                          }}
                          style={cssVariableStyle({
                            '--afnm-selector-reputationcomponent-12-0':
                              i < reputation % 5 || reputation === 25 ? 'gold' : 'grey',
                          })}
                        />
                      </Box>
                    ))}
                </Box>
              </Box>
            </PremiumEntryBox>
          </GameTooltip>
        );
      });
  };

  const createGuild = () => {
    if (!guild.guildRanks) {
      return null;
    }

    return Object.entries(guild.guildRanks)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, rank]) => {
        const guildDef = guildMap[key];
        if (!guildDef) {
          return null;
        }

        const currentApproval = guild.guildApproval?.[key] ?? 0;
        const approvalToPromote =
          guildDef.reputationToPromote[rank] ?? Math.max(currentApproval, 1);

        const [filledStars, filledHalfStars, emptyStars] = calculateFilledIcons(
          currentApproval,
          approvalToPromote,
        );

        return (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {parseTooltipLine(
                      currentApproval < approvalToPromote
                        ? t(
                            `<num>{currentApproval}</num> approval. <num>{approvalToPromote}</num> more to promote.`,
                            {
                              currentApproval,
                              approvalToPromote: approvalToPromote - currentApproval,
                            },
                          )
                        : guildDef.promotionQuests[rank]
                          ? t('Ready to promote')
                          : t('Not available in this version.'),
                    )}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <PremiumEntryBox
              {...entryInteractiveProps(guildMapLocations[key])}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                width: '350px',
                alignSelf: 'center',
              }}
            >
              <Typography
                sx={{
                  pr: 2,
                  lineHeight: '5px',
                  fontSize: '110%',
                  color: 'gold',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t(key)}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexGrow: 1,
                  minWidth: 0,
                  minHeight: '36px',
                  alignItems: 'center',
                }}
              >
                <Box
                  sx={{
                    flex: '1 1 auto',
                    minWidth: 0,
                    position: 'relative',
                    alignSelf: 'stretch',
                  }}
                >
                  <ResponsiveTypography
                    fontSize="150%"
                    aria-label={t(`Rank: {rank}`, { rank: guildDef.ranks[rank] })}
                    sx={{
                      px: 2,
                      color: 'white',
                      whiteSpace: 'nowrap',

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    }}
                  >
                    {t(guildDef.ranks[rank])}
                  </ResponsiveTypography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    alignSelf: 'center',
                    flexShrink: 0,
                    mb: '-10px',
                    mr: 1,
                    gap: '2px',
                  }}
                >
                  {Array(filledStars)
                    .fill(1)
                    .map((_e, _i) => (
                      <Box
                        sx={{
                          position: 'relative',
                          alignSelf: 'center',
                        }}
                      >
                        <BrightnessHigh
                          sx={{
                            color: 'black',
                            filter: 'blur(2.5px)',
                            width: '18px',
                            height: '18px',
                          }}
                        />
                        <BrightnessHigh
                          sx={{
                            color: 'gold',
                            position: 'absolute',
                            left: 0,
                            width: '18px',
                            height: '18px',
                          }}
                        />
                      </Box>
                    ))}
                  {filledHalfStars === 0.5 && (
                    <Box
                      sx={{
                        position: 'relative',
                        alignSelf: 'center',
                      }}
                    >
                      <BrightnessLow
                        sx={{
                          color: 'black',
                          filter: 'blur(2.5px)',
                          width: '18px',
                          height: '18px',
                        }}
                      />
                      <BrightnessLow
                        sx={{
                          color: 'grey',
                          position: 'absolute',
                          left: 0,
                          width: '18px',
                          height: '18px',
                        }}
                      />
                      <BrightnessLow
                        sx={{
                          color: 'gold',
                          position: 'absolute',
                          left: 0,
                          width: '18px',
                          height: '18px',
                          overflow: 'hidden',
                          clipPath: 'inset(0 50% 0 0)',
                        }}
                      />
                    </Box>
                  )}
                  {Array(emptyStars)
                    .fill(1)
                    .map((_e, _i) => (
                      <Box
                        sx={{
                          position: 'relative',
                          alignSelf: 'center',
                        }}
                      >
                        <BrightnessLow
                          sx={{
                            color: 'black',
                            filter: 'blur(2.5px)',
                            width: '18px',
                            height: '18px',
                          }}
                        />
                        <BrightnessLow
                          sx={{
                            color: 'grey',
                            position: 'absolute',
                            left: 0,
                            width: '18px',
                            height: '18px',
                          }}
                        />
                      </Box>
                    ))}
                </Box>
              </Box>
            </PremiumEntryBox>
          </GameTooltip>
        );
      });
  };

  const createCharacter = () => {
    const { names: discoveredLocations } = getUnlockedLocations();

    return Object.entries(characters.characterData)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, value]) => {
        const character = characterMap[key];
        if (
          !character ||
          character.definitions.length === 0 ||
          !evalExp(character.condition, flags)
        ) {
          return null;
        }

        const state = characters.characterData[character.name];
        if (!state) {
          return null;
        }

        const def = character.definitions[value.defIndex];
        const relDef = getCurrentRelDef(character, value);
        if (!relDef || !def) {
          return null;
        }

        const relationship = getCharacterRelationship(def, relDef);

        if (!relationship || relationship === 'Neutral' || relationship === 'Hostile') {
          return null;
        }

        const canProgressRelationship = hasRelationshipProgression(character, value, relDef);

        const characterLocation = getCharacterLocation(
          character,
          state,
          flags,
          isCharacterInParty(character.name, characters),
          location.current,
          fallenStar,
        );

        const interactionCooldowns = new Map<string, [number | undefined, React.ElementType]>();
        if (def.kind === 'companion') {
          // Spar/Seek Danger/Patrol use the same condition + locations gate
          // as `addSparInteraction`/`addChallengeInteraction`/
          // `addPatrolInteraction` in the dialog, so the journal tooltip and
          // the buttons stay in lockstep (see #8981).
          const companionEntries = getCompanionInteractionCooldowns(def, flags, location.current, {
            sparCooldown: state.sparCooldown,
            challengeCooldown: state.challengeCooldown,
            patrolCooldown: state.patrolCooldown,
          });
          for (const entry of companionEntries) {
            interactionCooldowns.set(t(entry.name), [entry.cooldown, entry.icon]);
          }
          if (def.tradeInteraction) {
            interactionCooldowns.set(t('Trade'), [state.tradeCooldown, Autorenew]);
          }
          if (relDef.dualCultivation) {
            interactionCooldowns.set(t('Dual Cultivate'), [
              state.dualCultivationCooldown,
              Favorite,
            ]);
          }
          if (relDef.followCharacter && !isCharacterInParty(character.name, characters)) {
            interactionCooldowns.set(t('Follow'), [state.followCooldown, Group]);
          }
          if (def.customInteractions) {
            const customEntries = getCustomInteractionCooldowns(
              def.customInteractions,
              state.customCooldowns,
              flags,
            );
            for (const entry of customEntries) {
              interactionCooldowns.set(entry.name, [entry.cooldown, entry.icon]);
            }
          }
        }

        const actualLocation = locationMap[characterLocation];

        const locationName = discoveredLocations.has(actualLocation?.name ?? '')
          ? (actualLocation?.displayName ?? actualLocation?.name)
          : '???';

        const currentApproval = value.approval ?? 0;

        const [filledStars, filledHalfStars, emptyStars] = calculateFilledIcons(
          currentApproval,
          relDef.requiredApproval,
        );

        return (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {canProgressRelationship && (
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {parseTooltipLine(getApprovalTooltip(character, relDef, value))}
                    </Typography>
                  )}
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {parseTooltipLine(
                      t(`Current location: <name>{locationName}</name>`, {
                        locationName: t(locationName),
                      }),
                    )}
                  </Typography>
                  {interactionCooldowns.size > 0 && (
                    <Box
                      sx={{
                        mt: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '120%',
                        }}
                      >
                        {parseTooltipLine(t('Available interactions:'))}
                      </Typography>
                      {Array.from(interactionCooldowns.entries()).map(
                        ([name, [cooldown, Icon]], _idx) => {
                          const InteractionIcon = Icon as React.ElementType;
                          return (
                            <Box
                              key={name}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                mt: 0.5,
                              }}
                            >
                              {InteractionIcon ? (
                                <InteractionIcon sx={{ width: '18px', height: '18px' }} />
                              ) : null}
                              <Typography
                                sx={{
                                  fontSize: '100%',
                                }}
                              >
                                {parseTooltipLine(t(`<name>{name}</name>`, { name }))}
                              </Typography>
                              <Box
                                sx={{
                                  flexGrow: 1,
                                }}
                              />
                              <Typography
                                sx={{
                                  fontSize: '100%',
                                }}
                              >
                                {parseTooltipLine(
                                  !cooldown || cooldown === 0
                                    ? t('Available')
                                    : cooldown > 1
                                      ? t('<num>{cooldown}</num> months left', {
                                          cooldown,
                                        })
                                      : !cooldown
                                        ? t('Available')
                                        : t('<num>{cooldown}</num> month left', { cooldown }),
                                )}
                              </Typography>
                            </Box>
                          );
                        },
                      )}
                    </Box>
                  )}
                </Box>
              </GameTooltipBox>
            )}
          >
            <PremiumEntryBox
              {...entryInteractiveProps(
                discoveredLocations.has(actualLocation?.name ?? '')
                  ? actualLocation?.name
                  : undefined,
              )}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                width: '300px',
                alignSelf: 'center',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                }}
              >
                <Typography
                  sx={{
                    pr: 2,
                    lineHeight: '5px',
                    fontSize: '110%',
                    color: 'gold',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t(key)}
                </Typography>
                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                />
                <Typography
                  sx={{
                    pr: 2,
                    lineHeight: '5px',
                    fontSize: '90%',
                    color: 'white',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t(locationName)}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexGrow: 1,
                  minWidth: 0,
                  minHeight: '36px',
                  alignItems: 'center',
                }}
              >
                <Box
                  sx={{
                    flex: '1 1 auto',
                    minWidth: 0,
                    position: 'relative',
                    alignSelf: 'stretch',
                  }}
                >
                  <ResponsiveTypography
                    fontSize="150%"
                    aria-label={`Relationship: ${t(relDef.name, {}, 'relationship')}`}
                    sx={{
                      px: 2,
                      color: 'white',
                      whiteSpace: 'nowrap',

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    }}
                  >
                    {t(relDef.name, {}, 'relationship')}
                  </ResponsiveTypography>
                </Box>
                <Box
                  sx={{
                    display: canProgressRelationship ? 'flex' : 'none',
                    alignSelf: 'center',
                    flexShrink: 0,
                    mb: '-10px',
                    mr: 1,
                    gap: '2px',
                  }}
                >
                  {Array(filledStars)
                    .fill(1)
                    .map((_e, _i) => (
                      <Box
                        sx={{
                          position: 'relative',
                          alignSelf: 'center',
                        }}
                      >
                        <Favorite
                          sx={{
                            color: 'black',
                            filter: 'blur(2.5px)',
                            width: '18px',
                            height: '18px',
                          }}
                        />
                        <Favorite
                          sx={{
                            color: 'gold',
                            position: 'absolute',
                            left: 0,
                            width: '18px',
                            height: '18px',
                          }}
                        />
                      </Box>
                    ))}
                  {filledHalfStars === 0.5 && (
                    <Box
                      sx={{
                        position: 'relative',
                        alignSelf: 'center',
                      }}
                    >
                      <Favorite
                        sx={{
                          color: 'black',
                          filter: 'blur(2.5px)',
                          width: '18px',
                          height: '18px',
                        }}
                      />
                      <Favorite
                        sx={{
                          color: 'grey',
                          position: 'absolute',
                          left: 0,
                          width: '18px',
                          height: '18px',
                        }}
                      />
                      <Favorite
                        sx={{
                          color: 'gold',
                          position: 'absolute',
                          left: 0,
                          width: '18px',
                          height: '18px',
                          overflow: 'hidden',
                          clipPath: 'inset(0 50% 0 0)',
                        }}
                      />
                    </Box>
                  )}
                  {Array(emptyStars)
                    .fill(1)
                    .map((_e, _i) => (
                      <Box
                        sx={{
                          position: 'relative',
                          alignSelf: 'center',
                        }}
                      >
                        <Favorite
                          sx={{
                            color: 'black',
                            filter: 'blur(2.5px)',
                            width: '18px',
                            height: '18px',
                          }}
                        />
                        <Favorite
                          sx={{
                            color: 'grey',
                            position: 'absolute',
                            left: 0,
                            width: '18px',
                            height: '18px',
                          }}
                        />
                      </Box>
                    ))}
                </Box>
              </Box>
            </PremiumEntryBox>
          </GameTooltip>
        );
      });
  };

  const createManifestation = () => {
    if (!manifestation) {
      return null;
    }

    const actualLocation = locationMap[manifestation.locationName];
    const locationName = actualLocation?.displayName ?? actualLocation?.name ?? '???';

    const aspectTextShadow = '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000';

    return (
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 0.5,
              }}
            >
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                <Box
                  component="span"
                  sx={{ fontWeight: 700 }}
                  style={{
                    color: ASPECT_COLOUR.creativity,
                  }}
                >
                  {t('Creativity')}
                </Box>
                {`: ${manifestation.creativity} / 100`}
              </Typography>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                <Box
                  component="span"
                  sx={{ fontWeight: 700 }}
                  style={{
                    color: ASPECT_COLOUR.empathy,
                  }}
                >
                  {t('Empathy')}
                </Box>
                {`: ${manifestation.empathy} / 100`}
              </Typography>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                <Box
                  component="span"
                  sx={{ fontWeight: 700 }}
                  style={{
                    color: ASPECT_COLOUR.agency,
                  }}
                >
                  {t('Agency')}
                </Box>
                {`: ${manifestation.agency} / 100`}
              </Typography>
              <Typography
                sx={{
                  fontSize: '120%',
                  mt: 1,
                }}
              >
                {parseTooltipLine(
                  t(`Current location: <name>{locationName}</name>`, {
                    locationName: t(locationName),
                  }),
                )}
              </Typography>
            </Box>
          </GameTooltipBox>
        )}
      >
        <PremiumEntryBox
          {...entryInteractiveProps(actualLocation?.name)}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '300px',
            alignSelf: 'center',
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography
              style={{
                textShadow: aspectTextShadow,
              }}
              sx={{
                pr: 2,
                lineHeight: '5px',
                fontSize: '110%',
                color: 'gold',
              }}
            >
              {t(manifestation.name)}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              style={{
                textShadow: aspectTextShadow,
              }}
              sx={{
                pr: 2,
                lineHeight: '5px',
                fontSize: '90%',
                color: 'white',
              }}
            >
              {t(locationName)}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexGrow: 1,
            }}
          >
            <Typography
              aria-label={t('---')}
              style={{
                textShadow: aspectTextShadow,
              }}
              sx={{
                px: 2,
                fontSize: '150%',
                color: 'white',
                whiteSpace: 'nowrap',
              }}
            >
              {t('---')}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Box
              aria-label={t(
                'Creativity {creativity}, Empathy {empathy}, Agency {agency} out of 100',
                {
                  creativity: String(manifestation.creativity),
                  empathy: String(manifestation.empathy),
                  agency: String(manifestation.agency),
                },
              )}
              sx={{
                display: 'flex',
                alignSelf: 'center',
                mb: '-10px',
                mr: 1,
              }}
            >
              <Typography
                style={{
                  color: ASPECT_COLOUR.creativity,
                  textShadow: aspectTextShadow,
                }}
                sx={{
                  fontSize: '120%',
                  fontWeight: 700,
                }}
              >
                {manifestation.creativity}
              </Typography>
              <Typography
                style={{
                  textShadow: aspectTextShadow,
                }}
                sx={{
                  fontSize: '120%',
                  fontWeight: 700,
                  color: 'white',
                }}
              >
                /
              </Typography>
              <Typography
                style={{
                  color: ASPECT_COLOUR.empathy,
                  textShadow: aspectTextShadow,
                }}
                sx={{
                  fontSize: '120%',
                  fontWeight: 700,
                }}
              >
                {manifestation.empathy}
              </Typography>
              <Typography
                style={{
                  textShadow: aspectTextShadow,
                }}
                sx={{
                  fontSize: '120%',
                  fontWeight: 700,
                  color: 'white',
                }}
              >
                /
              </Typography>
              <Typography
                style={{
                  color: ASPECT_COLOUR.agency,
                  textShadow: aspectTextShadow,
                }}
                sx={{
                  fontSize: '120%',
                  fontWeight: 700,
                }}
              >
                {manifestation.agency}
              </Typography>
            </Box>
          </Box>
        </PremiumEntryBox>
      </GameTooltip>
    );
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexGrow: 1,
        mt: 2,
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
          flexBasis: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
        }}
      >
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '150%',
            fontWeight: 600,
          }}
        >
          {t('Locations')}
        </Typography>
        {createLocation()}
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          flexBasis: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
        }}
      >
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '150%',
            fontWeight: 600,
          }}
        >
          {t('Organisations')}
        </Typography>
        {createGuild()}
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          flexBasis: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
        }}
      >
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '150%',
            fontWeight: 600,
          }}
        >
          {t('Characters')}
        </Typography>
        {createManifestation()}
        {createCharacter()}
      </Box>
    </Box>
  );
};
