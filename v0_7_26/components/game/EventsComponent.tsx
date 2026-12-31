import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography, styled, useTheme } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { useCalendarEvents } from '../hooks/useCalendarEvents';
import { useGameFlags } from '../hooks/useGameFlags';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { usePlaySfx } from '../audio/usePlaySfx';
import { createGoldenCrosshatchPreset } from '../../util/crosshatchPatterns';
import { t, tr } from '../../util/translation';
import { useUnlockedLocations } from '../hooks/useUnlockedLocations';
import { locationMap } from '../../data/locations/locations';
import { getCharacterLocation } from '../../util/getCharacterLocation';
import { isCharacterInParty } from '../../util/isCharacterInParty';
import { characterMap } from '../../data/characters/characters';
import { evalExp } from '../../util/evalExpNoFloor';
import { getActiveMapEvents } from '../../util/mapEventUtils';
import { fallenStarMap } from '../../data/fallenStar/fallenStar';
import { fallenStarsUnlocked } from '../../data/flags/unlockFlags';
import { realms } from '../../types/realm';
import { CalendarEvent } from '../../types/calendar';
import { TooltipLine } from '../tooltip/TooltipLine';
import { BuffTooltip } from '../tooltip/BuffTooltip';
import {
  Buff,
  CombatStatistic,
  CraftingStatistic,
  rarities,
  rarityToColour,
  Scaling,
} from '../../types';
import { getAltarRewardText } from '../../screens/compressionAltar/getAltarRewardText';
import { createCompressionAltarEnemy } from '../../screens/compressionAltar/createCompressionAltarEnemy';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import type { SoulShardDelveBuilding } from '../../types/location';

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

interface EventEntry {
  key: string;
  locationName: string;
  /** Underlying (untranslated) location identifier, used to pan the world map
   * when the entry is clicked. */
  locationKey: string;
  eventName: string;
  /** Remaining threat percentage (0-100) for a Fallen Star entry. */
  threatPercent?: number;
  /** Difficulty tier of the Fallen Star's current reward pool. */
  threatTier?: (typeof rarities)[number];
}

type EventCategory =
  'beastWaves' | 'specialEvents' | 'fallenStars' | 'characters' | 'wanderingTraders' | 'mapEvents';

export interface EventsComponentProps {
  /**
   * Optional click handler fired with the underlying (untranslated) location
   * key when a world-event entry is clicked. When supplied, entries become
   * clickable (cursor + hover affordance) and the host typically closes the
   * journal after panning the world map.
   */
  onSelect?: (locationKey: string) => void;
}

const categoryLabels: Record<EventCategory, string> = {
  beastWaves: 'Beast Waves',
  specialEvents: 'Events',
  fallenStars: 'Fallen Stars',
  characters: 'Characters',
  wanderingTraders: 'Wandering Traders',
  mapEvents: 'World Events',
};

const categoryOrder: EventCategory[] = [
  'beastWaves',
  'specialEvents',
  'fallenStars',
  'characters',
  'wanderingTraders',
  'mapEvents',
];

function categorizeCalendarEvent(event: CalendarEvent): EventCategory {
  if (event.name === 'Beast Wave') {
    return 'beastWaves';
  }
  return 'specialEvents';
}

export const EventsComponent: React.FC<EventsComponentProps> = ({ onSelect }) => {
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const isDarkMode = theme.palette.mode === 'dark';
  const calendar = useSelector((state: RootState) => state.calendar);
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const location = useSelector((state: RootState) => state.location);
  const charactersData = useSelector((state: RootState) => state.characters);
  const fallenStar = useSelector((state: RootState) => state.fallenStar);
  const soulShardProgression = useSelector((state: RootState) => state.soulShardDelve.progression);
  const breakthroughState = useSelector((state: RootState) => state.breakthrough);
  const numCompressions = breakthrough.coreFormation?.compressions ?? 0;
  const { flags } = useGameFlags();
  const { getEventsForYear } = useCalendarEvents();
  const { get: getUnlockedLocations } = useUnlockedLocations();

  const collectEvents = (): Record<EventCategory, EventEntry[]> => {
    const grouped: Record<EventCategory, EventEntry[]> = {
      beastWaves: [],
      specialEvents: [],
      fallenStars: [],
      characters: [],
      wanderingTraders: [],
      mapEvents: [],
    };

    // Calendar events
    const events = getEventsForYear(calendar.year);
    const monthEvents = events.filter((e) => e.month === calendar.month);

    for (const e of monthEvents) {
      const category = categorizeCalendarEvent(e);
      const loc = e.event?.location ?? e.location!;
      grouped[category].push({
        key: e.name + '_' + loc,
        locationName: t(loc),
        locationKey: loc,
        eventName: t(e.name),
      });
    }

    // Map events
    const { locations: unlockedLocations, names: unlockedSet } = getUnlockedLocations();

    for (const { unlocked, currentMapEvent } of unlockedLocations.flatMap((unlocked) =>
      getActiveMapEvents(unlocked.name, location.locations[unlocked.name], true, flags)
        .filter((event) => event.realm === player.realm)
        .map((currentMapEvent) => ({ unlocked, currentMapEvent })),
    )) {
      grouped.mapEvents.push({
        key: 'map_' + currentMapEvent.name,
        locationName: t(unlocked.displayName ?? unlocked.name),
        locationKey: unlocked.name,
        eventName: t(currentMapEvent.name),
      });
    }

    // Character notifications
    for (const character of Object.values(characterMap).filter(
      (e) => evalExp(e.condition, flags) && charactersData.characterNotifications.includes(e.name),
    )) {
      const state = charactersData.characterData[character.name];
      if (!state) {
        continue;
      }

      const characterLocation = getCharacterLocation(
        character,
        state,
        flags,
        isCharacterInParty(character.name, charactersData),
        location.current,
        fallenStar,
      );

      if (!unlockedSet.has(characterLocation)) {
        continue;
      }

      const actualLocation = locationMap[characterLocation];

      grouped.characters.push({
        key: 'char_' + character.name,
        locationName: t(actualLocation.displayName ?? actualLocation.name),
        locationKey: actualLocation.name,
        eventName: t(character.name),
      });
    }

    // Wandering traders. These characters cycle through a route and are
    // invisible on the world map while in transit (their route entries with
    // an empty-string location resolve to '' and get bucketed off-map). To
    // stop players losing track of them, always list any currently-at-an-
    // unlocked-location wandering character here. Including in-transit
    // entries is fine too: the entry just won't render, and once the trader
    // arrives it will appear without the player needing to do anything.
    for (const character of Object.values(characterMap)) {
      if (!evalExp(character.condition, flags)) {
        continue;
      }

      // A trader wanders if any of its definitions exposes a 'wander' route.
      // Definitions with only 'static', 'star', or 'random' locations are
      // NOT wandering (the star shard trader is the canonical example).
      const hasWanderRoute = character.definitions.some((def) =>
        def.locations?.some((loc) => loc.kind === 'wander'),
      );
      if (!hasWanderRoute) {
        continue;
      }

      const hasShop = character.definitions.some(
        (def) => def.kind === 'neutral' && def.shopInteraction?.length,
      );
      if (!hasShop) {
        continue;
      }

      const state = charactersData.characterData[character.name];
      if (!state) {
        continue;
      }

      const characterLocation = getCharacterLocation(
        character,
        state,
        flags,
        isCharacterInParty(character.name, charactersData),
        location.current,
        fallenStar,
      );

      // Empty string means in transit. Surface the entry anyway; the
      // location label just reads as "in transit" so the player knows the
      // trader exists and roughly when it will show up.
      const isInTransit = characterLocation === '';
      const resolvedLocationName = isInTransit ? '' : characterLocation;

      if (isInTransit || !unlockedSet.has(characterLocation)) {
        continue;
      }

      grouped.wanderingTraders.push({
        key: 'wanderer_' + character.name,
        locationName: isInTransit
          ? t('????')
          : t(locationMap[resolvedLocationName].displayName ?? resolvedLocationName),
        locationKey: resolvedLocationName,
        eventName: t(character.displayName ?? character.name),
      });
    }

    // Fallen star events
    if (
      realms.indexOf(player.realm) >= realms.indexOf('pillarCreation') ||
      flags[fallenStarsUnlocked]
    ) {
      Object.entries(fallenStar.activeSites).forEach(([key, value]) => {
        if (!unlockedSet.has(key)) {
          return;
        }
        const fallenStarData = fallenStarMap[value.chosenStar];
        const actualLocation = locationMap[key];
        if (fallenStarData && actualLocation) {
          const threatTierIndex = Math.min(
            rarities.length - 1,
            Math.max(
              0,
              Math.floor((value.remainingThreatPercentage / 100) * (rarities.length - 1)),
            ),
          );
          grouped.fallenStars.push({
            key: 'star_' + value.chosenStar + key,
            locationName: t(actualLocation.displayName ?? actualLocation.name),
            locationKey: actualLocation.name,
            eventName: t(fallenStarData.displayName ?? fallenStarData.name),
            threatPercent: value.remainingThreatPercentage,
            threatTier: rarities[threatTierIndex],
          });
        }
      });
    }

    return grouped;
  };

  const createAltarList = () => {
    if (player.realm !== 'coreFormation') {
      return null;
    }

    const { locations: unlockedLocations } = getUnlockedLocations();

    const beatenAltars = breakthroughState.coreFormation?.beatenAltars ?? [];

    const altars: Array<{
      locationName: string;
      locationDisplayName: string;
      isBeaten: boolean;
      buff: Buff;
      reward?: {
        combatStats?: Partial<{ [key in CombatStatistic]: Scaling }>;
        craftingStats?: Partial<{ [key in CraftingStatistic]: Scaling }>;
      };
    }> = [];

    for (const loc of unlockedLocations) {
      const hasAltar = loc.buildings?.some(
        (b) => b.kind === 'altar' && (!b.condition || evalExp(b.condition, flags)),
      );
      const altar = loc.buildings?.find((e) => e.kind === 'altar');
      if (!hasAltar || !altar) {
        continue;
      }

      altars.push({
        locationName: loc.name,
        locationDisplayName: t(loc.displayName ?? loc.name),
        isBeaten: beatenAltars.includes(loc.name),
        buff: altar.buff,
        reward: altar.breakthroughReward,
      });
    }

    if (altars.length === 0) {
      return null;
    }

    // Unbeaten altars (a new bonus is still available) come first.
    altars.sort((a, b) => {
      if (a.isBeaten !== b.isBeaten) return a.isBeaten ? 1 : -1;
      return 0;
    });

    return altars;
  };

  const createSoulShardList = () => {
    if (realms.indexOf(player.realm) < realms.indexOf('lifeFlourishing')) {
      return [];
    }

    const { locations: unlockedLocations } = getUnlockedLocations();
    const shards: EventEntry[] = [];

    for (const loc of unlockedLocations) {
      const building = loc.buildings?.find(
        (entry): entry is SoulShardDelveBuilding =>
          entry.kind === 'soulShardDelve' &&
          (!entry.condition || Boolean(evalExp(entry.condition, flags))),
      );
      if (!building || !soulShardProgression[building.delveKey]?.hasEnteredRun) {
        continue;
      }

      shards.push({
        key: 'soulShard_' + building.delveKey,
        locationName: t(loc.displayName ?? loc.name),
        locationKey: loc.name,
        eventName: t('Soul Shard', {}, 'building'),
      });
    }

    return shards;
  };

  const renderEventEntry = (entry: EventEntry) => {
    // In-transit wandering traders have no real location to pan to, so they
    // are rendered as a non-interactive card even when onSelect is supplied.
    const clickable = Boolean(onSelect) && entry.locationKey !== '';
    return (
      <PremiumEntryBox
        key={entry.key}
        role={clickable ? 'button' : undefined}
        tabIndex={clickable ? 0 : undefined}
        onClick={clickable ? () => onSelect!(entry.locationKey) : undefined}
        onMouseEnter={clickable ? () => playSfx('Hover') : undefined}
        sx={[
          {
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
          },
          clickable
            ? {
                cursor: 'pointer',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                '&:hover': {
                  transform: 'scale(1.02)',
                  boxShadow: '0 0 12px rgba(255,215,0,0.4)',
                },
              }
            : false,
        ]}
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
          {entry.locationName}
        </Typography>
        <Typography
          sx={{
            px: 2,
            fontSize: '150%',
            color: 'white',
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          }}
        >
          {entry.eventName}
        </Typography>
        {entry.threatPercent !== undefined && entry.threatTier !== undefined && (
          <Typography
            style={{
              color: rarityToColour[entry.threatTier],
            }}
            sx={{
              px: 2,
              fontSize: '110%',
              fontWeight: 600,
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t('{percent}% Threat', { percent: entry.threatPercent })}
          </Typography>
        )}
      </PremiumEntryBox>
    );
  };

  const renderSection = (label: string, children: React.ReactNode) => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
      }}
    >
      <Typography
        style={{
          color: isDarkMode ? '#c4b088' : '#7a6a4a',
          borderColor: isDarkMode ? 'rgba(212, 175, 55, 0.3)' : 'rgba(122, 106, 74, 0.3)',
        }}
        sx={{
          fontSize: '130%',
          fontWeight: 600,
          borderBottom: '1px solid',
          pb: 0.5,
        }}
      >
        {t(label)}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 1,
        }}
      >
        {children}
      </Box>
    </Box>
  );

  const grouped = collectEvents();
  const altarList = createAltarList();
  const soulShardList = createSoulShardList();

  const hasAnyEvents = categoryOrder.some((cat) => grouped[cat].length > 0);
  const hasAnything = hasAnyEvents || Boolean(altarList) || soulShardList.length > 0;

  return (
    <Box
      sx={{
        flexGrow: 1,
        position: 'relative',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          px: 4,
          pb: 2,
          gap: 3,
          overflowY: 'auto',
        }}
      >
        {!hasAnything && (
          <Typography
            style={{
              color: isDarkMode ? '#999' : '#666',
            }}
            sx={{
              textAlign: 'center',
              fontSize: '110%',
              fontStyle: 'italic',
            }}
          >
            {t('No events this month')}
          </Typography>
        )}

        {categoryOrder.map((category) => {
          const entries = grouped[category];
          if (entries.length === 0) return null;
          return (
            <React.Fragment key={category}>
              {renderSection(categoryLabels[category], entries.map(renderEventEntry))}
            </React.Fragment>
          );
        })}

        {altarList && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            <Typography
              style={{
                color: isDarkMode ? '#c4b088' : '#7a6a4a',
                borderColor: isDarkMode ? 'rgba(212, 175, 55, 0.3)' : 'rgba(122, 106, 74, 0.3)',
              }}
              sx={{
                fontSize: '130%',
                fontWeight: 600,
                borderBottom: '1px solid',
                pb: 0.5,
              }}
            >
              {t('Compression Altars')}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 1,
              }}
            >
              {altarList.map((altar) => {
                const statusColor = altar.isBeaten ? 'lightgreen' : 'gold';
                const statusLabel = altar.isBeaten ? t('Conquered') : t('Available');
                return (
                  <GameTooltip
                    key={altar.locationName}
                    provider={() => (
                      <GameTooltipBox>
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                          }}
                        >
                          <>
                            <Typography
                              sx={{
                                fontSize: '120%',
                              }}
                            >
                              {parseTooltipLine(
                                altar.isBeaten
                                  ? t('This altar has already bestowed its power to your core.')
                                  : t(
                                      'This altar has yet to be <gold>conquered</gold>. Compressing here will grant new strength to your core.',
                                    ),
                              )}
                            </Typography>
                            {altar.isBeaten ? (
                              <></>
                            ) : (
                              <>
                                <Typography
                                  sx={{
                                    fontSize: '200%',
                                    fontWeight: 600,
                                  }}
                                >
                                  {t('Compression Altar', {}, 'building')}
                                </Typography>
                                <TooltipLine>
                                  {parseTooltipLine(
                                    t('The altar has: <name>{buff}</name>', {
                                      buff: altar.buff.displayName ?? altar.buff.name,
                                    }),
                                  )}
                                </TooltipLine>
                                <TooltipLine>
                                  {parseTooltipLine(
                                    t('The altar grants: <name>{buff}</name>', {
                                      buff: getAltarRewardText(altar.reward),
                                    }),
                                  )}
                                </TooltipLine>
                                <BuffTooltip
                                  buff={{
                                    ...altar.buff,
                                    stacks: numCompressions + 1,
                                  }}
                                  additionalTooltip={tr(
                                    'This is a buff carried by the <name>Unformed Core</name> when you compress your core at this altar',
                                  )}
                                  entity={createEnemyCombatEntity(
                                    createCompressionAltarEnemy(altar.buff, numCompressions),
                                    flags,
                                  )}
                                />
                              </>
                            )}
                          </>
                        </Box>
                      </GameTooltipBox>
                    )}
                  >
                    <PremiumEntryBox
                      role={onSelect ? 'button' : undefined}
                      tabIndex={onSelect ? 0 : undefined}
                      onClick={onSelect ? () => onSelect(altar.locationName) : undefined}
                      onMouseEnter={onSelect ? () => playSfx('Hover') : undefined}
                      data-hover-enabled={onSelect ? 'true' : 'false'}
                      style={cssVariableStyle({
                        cursor: onSelect ? 'pointer' : undefined,
                        transition: onSelect
                          ? 'transform 0.15s ease, box-shadow 0.15s ease'
                          : undefined,
                      })}
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        width: '100%',

                        '&:where([data-hover-enabled="true"]):hover': {
                          transform: 'scale(1.02)',
                          boxShadow: '0 0 12px rgba(255,215,0,0.4)',
                        },

                        ...(altar.isBeaten
                          ? {}
                          : {
                              borderColor: 'gold',
                              boxShadow: '0 0 10px rgba(255,215,0,0.5)',
                            }),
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
                        {t(altar.locationDisplayName)}
                      </Typography>
                      <Box
                        sx={{
                          display: 'flex',
                          flexGrow: 1,
                          alignItems: 'center',
                        }}
                      >
                        <Typography
                          style={{
                            color: statusColor,
                          }}
                          sx={{
                            px: 2,
                            fontSize: '150%',

                            textShadow:
                              '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                          }}
                        >
                          {statusLabel}
                        </Typography>
                        <Box
                          sx={{
                            flexGrow: 1,
                          }}
                        />
                      </Box>
                    </PremiumEntryBox>
                  </GameTooltip>
                );
              })}
            </Box>
          </Box>
        )}

        {soulShardList.length > 0 &&
          renderSection('Soul Shards', soulShardList.map(renderEventEntry))}
      </Box>
    </Box>
  );
};
