import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { choiceFlow } from '../mcp/choiceFlow';
import { useTheme } from '@mui/material/styles';
import { cssVariableStyle } from '../util/inlineStyles';
import { Virtuoso } from 'react-virtuoso';
import { Search } from '@mui/icons-material';
import { GameIconButton } from '../components/mui/GameIconButton';
import {
  Avatar,
  Badge,
  Box,
  Checkbox,
  FormControlLabel,
  Popover,
  TextField,
  Typography,
} from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { SectHistoryIcon } from '../components/game/SectHistoryIcon';
import PlayerImageComponent from '../components/game/PlayerImageComponent';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { ControllerContext } from '../components/controller/ControllerContext';
import { ControllerGlyph } from '../components/controller/ControllerGlyph';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import BackgroundImage from '../components/mui/BackgroundImage';
import { GameButton } from '../components/mui/GameButton';
import { characterMap } from '../data/characters/characters';
import { forgelordName } from '../data/characters/characterNames';
import { locationMap } from '../data/locations/locations';
import { sectDiscipleVisuals } from '../data/sect/sectDiscipleVisuals';
import type { AppDispatch, RootState } from '../store';
import { navigate } from '../store/slices/screenSlice';
import {
  catchUpSectPopulation,
  selectSectAuthoredMembers,
  selectSectDisciples,
} from '../store/slices/sectSlice';
import type { Realm, RealmProgress } from '../types/realm';
import { formatSectHistoryRealm, describeSectHistory } from '../util/sectHistoryDescription';
import { elementToName } from '../types/element';
import type { Translatable } from '../types/translatable';
import type {
  SectCalendarStamp,
  SectRank,
  SectRosterMember,
  SectTechniqueSchool,
} from '../types/sect';
import { sectElderSeats, sectPositions, sectRanks } from '../types/sect';
import { getCharacterStats } from '../util/getCharacterStats';
import type { PlayerEntity } from '../types/entity';
import {
  buildSectHistory,
  type SectHistoryEntry,
  type SectHistoryEntryKind,
} from '../util/sectHistory';
import { t, tr } from '../util/translation';

import { archivedSectEvents, RECENT_SECT_HISTORY_LIMIT } from '../util/sectHistoryArchive';

type RegistryTab = 'roster' | 'positions' | 'history';

const registryTabs: readonly (readonly [RegistryTab, string])[] = [
  ['roster', 'Roster'],
  ['positions', 'Positions'],
  ['history', 'History'],
];

interface RosterEntry {
  id: string;
  name: string;
  image?: string;
  player?: PlayerEntity;
  rank: SectRank;
  realm?: Realm;
  realmProgress?: RealmProgress;
  school?: SectTechniqueSchool;
  absent?: boolean;
  position?: string;
  elderSeat?: number;
}

const rankNames: Record<SectRank, Translatable> = {
  outerDisciple: tr('Outer Disciple', {}, 'sectRank'),
  innerDisciple: tr('Inner Disciple', {}, 'sectRank'),
  coreDisciple: tr('Core Disciple', {}, 'sectRank'),
  elder: tr('Elder', {}, 'sectRank'),
};

const historyKindLabels = {
  joined: tr('Joined the sect'),
  inducted: tr('Disciple induction'),
  rankAdvanced: tr('Rank promotion'),
  realmAdvanced: tr('Realm breakthrough'),
  altarCompressed: tr('Core compression'),
  breakthroughFailed: tr('Failed breakthrough'),
  lost: tr('Reported missing'),
  died: tr('Death'),
  absent: tr('Absence'),
  departed: tr('Departure'),
  returned: tr('Return'),
  misc: tr('Other sect events'),
} satisfies Record<SectHistoryEntryKind, Translatable>;

const historyKindOptions = Object.entries(historyKindLabels);

const dateKey = ({ year, month, day }: SectCalendarStamp) => year * 10000 + month * 100 + day;

const parseHistoryDate = (input: string, end: boolean): number => {
  const value = input.trim();
  if (!value) return end ? Infinity : -Infinity;
  const match = /^(\d+)(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/.exec(value);
  if (!match) return NaN;
  const year = Number(match[1]);
  const month = Number(match[2] ?? (end ? 12 : 1));
  const day = Number(match[3] ?? (end ? 30 : 1));
  return month >= 1 && month <= 12 && day >= 1 && day <= 30 ? dateKey({ year, month, day }) : NaN;
};

const historyColors: Record<SectHistoryEntryKind, string> = {
  joined: '#91c7ff',
  inducted: '#91c7ff',
  returned: '#91c7ff',
  lost: '#c7a768',
  rankAdvanced: '#e8c45c',
  realmAdvanced: '#83d69a',
  altarCompressed: '#b7a1ff',
  breakthroughFailed: '#dc9d60',
  died: '#df7777',
  absent: '#aaa4a0',
  departed: '#aaa4a0',
  misc: '#c5b79b',
};

const panelSx = (theme: Theme) => ({
  border: `1px solid ${
    theme.palette.mode === 'dark' ? 'rgba(212,175,55,0.28)' : 'rgba(120,80,0,0.3)'
  }`,
  background: theme.palette.mode === 'dark' ? 'rgba(13,9,6,0.72)' : 'rgba(255,255,255,0.88)',
  boxShadow:
    theme.palette.mode === 'dark'
      ? 'inset 0 0 20px rgba(0,0,0,0.28)'
      : 'inset 0 0 12px rgba(80,55,20,0.08)',
});

const historyLightColors: Record<SectHistoryEntryKind, string> = {
  joined: '#1769aa',
  inducted: '#1769aa',
  returned: '#1769aa',
  lost: '#806000',
  rankAdvanced: '#806000',
  realmAdvanced: '#287a3d',
  altarCompressed: '#6842a6',
  breakthroughFailed: '#99520e',
  died: '#b3261e',
  absent: '#625b55',
  departed: '#625b55',
  misc: '#6d5f42',
};

const getHistoryColor = (kind: SectHistoryEntryKind, theme: Theme) =>
  theme.palette.mode === 'dark' ? historyColors[kind] : historyLightColors[kind];

const formatRank = (rank: SectRank): string => t(rankNames[rank]);

const formatRealm = formatSectHistoryRealm;

const SummaryTile: React.FC<{
  label: Translatable;
  value: string | number;
}> = ({ label, value }) => (
  <Box
    sx={(theme) => ({
      ...panelSx(theme),
      minWidth: 105,
      px: 2,
      py: 1.25,
      textAlign: 'center',
    })}
  >
    <Typography
      sx={[
        {
          fontFamily: 'fancyFont',
          fontSize: '145%',
        },
        (theme) => ({
          color: theme.palette.mode === 'dark' ? '#e8c45c' : '#806000',
        }),
      ]}
    >
      {value}
    </Typography>
    <Typography
      sx={{
        fontSize: '85%',
        opacity: 0.7,
      }}
    >
      {t(label)}
    </Typography>
  </Box>
);

const RosterCard: React.FC<{ entry: RosterEntry }> = ({ entry }) => (
  <Box
    sx={[
      {
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
      },
      (theme) => ({ ...panelSx(theme), p: 1.25, minWidth: 0 }),
    ]}
  >
    <Avatar
      src={entry.player ? undefined : entry.image}
      variant="rounded"
      sx={{
        width: 58,
        height: 58,
        flexShrink: 0,
        '&:where([data-afnm-sectregistryscreen-style-5-0="true"]) img': { filter: 'brightness(0)' },
      }}
      style={{
        backgroundColor: entry.absent ? 'rgba(212,175,55,0.35)' : 'rgba(0,0,0,0.5)',
      }}
      data-afnm-sectregistryscreen-style-5-0={entry.absent ? 'true' : 'false'}
    >
      {entry.player && (
        <PlayerImageComponent
          player={entry.player}
          size="58px"
          portraitZoom={3}
          portraitOffsetY={18}
          disableEquipmentRender
          disableBreathing
        />
      )}
    </Avatar>
    <Box
      sx={{
        minWidth: 0,
        flexGrow: 1,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'baseline',
          gap: 1,
          minWidth: 0,
        }}
      >
        <Typography
          noWrap
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '112%',
          }}
        >
          {entry.name}
        </Typography>
      </Box>
      <Typography
        noWrap
        sx={{
          fontSize: '84%',
          opacity: 0.72,
        }}
      >
        {entry.absent ? t('Absent') : entry.realm && formatRealm(entry.realm, entry.realmProgress)}
        {entry.school && ` · ${t(elementToName[entry.school], {}, 'element')}`}
      </Typography>
      {(entry.position || entry.elderSeat) && (
        <Typography
          noWrap
          sx={[
            {
              fontSize: '78%',
            },
            (theme) => ({
              color: theme.palette.mode === 'dark' ? '#d9b96b' : '#806000',
            }),
          ]}
        >
          {[
            entry.elderSeat ? t('Elder Seat {seat}', { seat: entry.elderSeat }) : undefined,
            entry.position ? t(entry.position) : undefined,
          ]
            .filter((value): value is string => value !== undefined)
            .join(' · ')}
        </Typography>
      )}
    </Box>
  </Box>
);

const OfficeCard: React.FC<{
  title: string;
  occupant?: RosterEntry;
}> = ({ title, occupant }) => (
  <Box
    sx={[
      {
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
      },
      (theme) => ({ ...panelSx(theme), p: 1.5 }),
    ]}
  >
    <Avatar
      src={occupant?.player ? undefined : occupant?.image}
      variant="rounded"
      sx={{
        width: 52,
        height: 52,
        '&:where([data-afnm-sectregistryscreen-style-13-0="true"]) img': {
          filter: 'brightness(0)',
        },
      }}
      style={{
        backgroundColor: occupant?.absent ? 'rgba(212,175,55,0.35)' : 'rgba(0,0,0,0.5)',
      }}
      data-afnm-sectregistryscreen-style-13-0={occupant?.absent ? 'true' : 'false'}
    >
      {occupant?.player && (
        <PlayerImageComponent
          player={occupant.player}
          size="52px"
          portraitZoom={3}
          portraitOffsetY={18}
          disableEquipmentRender
          disableBreathing
        />
      )}
    </Avatar>
    <Box
      sx={{
        minWidth: 0,
      }}
    >
      <Typography
        sx={[
          {
            fontFamily: 'fancyFont',
          },
          (theme) => ({
            color: theme.palette.mode === 'dark' ? '#d9b96b' : '#806000',
          }),
        ]}
      >
        {t(title)}
      </Typography>
      <Typography
        noWrap
        style={{
          opacity: occupant ? 1 : 0.48,
        }}
      >
        {occupant?.name ?? t('Vacant')}
      </Typography>
      {occupant && (
        <Typography
          sx={{
            fontSize: '78%',
            opacity: 0.62,
          }}
        >
          {occupant.absent ? t('Absent') : formatRank(occupant.rank)}
        </Typography>
      )}
    </Box>
  </Box>
);

const HistoryRow: React.FC<{
  entry: SectHistoryEntry;
  player: PlayerEntity;
  flags: Record<string, number>;
}> = ({ entry, player, flags }) => {
  const dynamicStyleTheme = useTheme();

  return (
    <Box
      sx={[
        {
          display: 'flex',
          gap: 2,
        },
        (theme) => ({ ...panelSx(theme), pr: 2 }),
      ]}
    >
      <Box
        aria-hidden="true"
        sx={(_theme) => ({
          width: 52,
          flexShrink: 0,
          alignSelf: 'stretch',
          position: 'relative',
          borderRight: '1px solid currentColor',
        })}
        style={{
          color: getHistoryColor(entry.kind, dynamicStyleTheme),
        }}
      >
        <SectHistoryIcon
          kind={entry.kind}
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            p: 0.75,
            boxSizing: 'border-box',
          }}
        />
      </Box>
      <Box
        sx={{
          width: 130,
          flexShrink: 0,
          py: 1.15,
        }}
      >
        <Typography
          style={{
            color: getHistoryColor(entry.kind, dynamicStyleTheme),
          }}
          sx={[
            {
              fontSize: '78%',
            },
            (_theme) => ({}),
          ]}
        >
          {t('Year {year}', { year: String(entry.at.year) })}
        </Typography>
        <Typography
          sx={{
            fontSize: '70%',
            opacity: 0.55,
          }}
        >
          {t('Month {month}, Day {day}', {
            month: String(entry.at.month),
            day: String(entry.at.day),
          })}
        </Typography>
      </Box>
      <Typography
        sx={{
          fontSize: '92%',
          py: 1.15,
        }}
      >
        {describeSectHistory(entry, player, flags)}
      </Typography>
    </Box>
  );
};

export const SectRegistryScreen: React.FC = () => {
  const controllerActive = useContext(ControllerContext).active;
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const [tab, setTab] = useState<RegistryTab>('roster');
  const sect = useSelector((state: RootState) => state.sect);
  const disciples = useSelector(selectSectDisciples);
  const authoredMembers = useSelector(selectSectAuthoredMembers);
  const player = useSelector((state: RootState) => state.player.player);
  const characters = useSelector((state: RootState) => state.characters);
  const locationName = useSelector((state: RootState) => state.location.current);
  const calendar = useSelector((state: RootState) => state.calendar);
  const location = locationMap[locationName];
  const { flags, flagsJSON } = useGameFlags();
  const playerName = `${player.forename} ${player.surname}`;

  useDiscordPresence(t('Reviewing the sect registry'));

  const hasRegistry = location?.buildings?.some((building) => building.kind === 'sectRegistry');
  useEffect(() => {
    if (!hasRegistry) {
      dispatch(navigate('location'));
    }
  }, [dispatch, hasRegistry]);

  useEffect(() => {
    dispatch(catchUpSectPopulation({ year: calendar.year, month: calendar.month }));
  }, [calendar.month, calendar.year, dispatch]);

  const roster = useMemo<RosterEntry[]>(() => {
    const generated: RosterEntry[] = disciples.map((disciple) => ({
      id: disciple.id,
      name: `${disciple.surname} ${disciple.forename}`,
      image: sectDiscipleVisuals[disciple.visualId].portrait,
      rank: disciple.rank,
      realm: disciple.realm,
      realmProgress: disciple.realmProgress,
      school: disciple.school,
    }));
    const missingGenerated: RosterEntry[] = (sect.missingDisciples ?? []).map(({ disciple }) => ({
      id: disciple.id,
      name: `${disciple.surname} ${disciple.forename}`,
      image: sectDiscipleVisuals[disciple.visualId].portrait,
      rank: disciple.rank,
      realm: disciple.realm,
      realmProgress: disciple.realmProgress,
      school: disciple.school,
      absent: true,
    }));
    const authored = authoredMembers.flatMap<RosterEntry>((member) => {
      if (
        member.status !== 'active' &&
        !(
          member.memberType === 'character' &&
          member.characterName === forgelordName &&
          member.status === 'absent'
        )
      ) {
        return [];
      }
      if (member.memberType === 'player') {
        return [
          {
            id: member.id,
            name: playerName,
            player,
            rank: sect.rank,
            realm: player.realm,
            realmProgress: player.realmProgress,
            position: member.position,
            elderSeat: member.elderSeat,
          },
        ];
      }
      if (!member.rank) {
        return [];
      }
      const character = characterMap[member.characterName];
      if (!character || character.definitions.length === 0) {
        return [
          {
            id: member.id,
            name: t(character?.displayName ?? character?.name ?? member.characterName),
            image: member.status === 'absent' ? character?.portrait : undefined,
            absent: member.status === 'absent',
            rank: member.rank,
            position: member.position,
            elderSeat: member.elderSeat,
          },
        ];
      }
      const characterDefIndex = characters.characterData[character.name]?.defIndex ?? 0;
      if (!character.definitions[characterDefIndex]) {
        return [
          {
            id: member.id,
            name: t(character.displayName ?? character.name),
            image: character.portrait,
            rank: member.rank,
            position: member.position,
            elderSeat: member.elderSeat,
          },
        ];
      }
      const stats = getCharacterStats(character, characters, flags);
      return [
        {
          id: member.id,
          name: t(character.displayName ?? character.name),
          image: character.portrait ?? stats.image,
          rank: member.rank,
          realm: stats.realm,
          realmProgress: stats.realmProgress,
          position: member.position,
          elderSeat: member.elderSeat,
        },
      ];
    });
    return [...authored, ...generated, ...missingGenerated].sort((left, right) => {
      const rankDifference = sectRanks.indexOf(left.rank) - sectRanks.indexOf(right.rank);
      if (rankDifference !== 0) {
        return rankDifference;
      }
      if (left.rank === 'elder') {
        const seatDifference = (left.elderSeat ?? Infinity) - (right.elderSeat ?? Infinity);
        if (seatDifference !== 0) {
          return seatDifference;
        }
      }
      return left.name.localeCompare(right.name);
    });
  }, [sect, disciples, authoredMembers, player, characters, flags, flagsJSON]);

  const counts = useMemo(
    () => ({
      total: roster.filter((entry) => !entry.absent).length,
      outerDisciple: roster.filter((entry) => entry.rank === 'outerDisciple' && !entry.absent)
        .length,
      innerDisciple: roster.filter((entry) => entry.rank === 'innerDisciple' && !entry.absent)
        .length,
      coreDisciple: roster.filter((entry) => entry.rank === 'coreDisciple' && !entry.absent).length,
      elder: roster.filter((entry) => entry.rank === 'elder' && !entry.absent).length,
    }),
    [roster],
  );

  const [searchAnchor, setSearchAnchor] = useState<HTMLButtonElement | null>(null);
  const [selectedKinds, setSelectedKinds] = useState<string[]>([]);
  const [discipleName, setDiscipleName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const from = parseHistoryDate(startDate, false);
  const through = parseHistoryDate(endDate, true);
  const nameQuery = discipleName.trim().toLocaleLowerCase();
  const hasFilters = Boolean(selectedKinds.length || nameQuery || startDate || endDate);
  const searchArchive = tab === 'history' && hasFilters;
  const archive = sect.populationEventArchive;
  const overlap = sect.populationEventArchiveOverlap ?? 0;
  const archivedEvents = useMemo(
    () => (searchArchive && archive ? archivedSectEvents(archive, overlap) : undefined),
    [archive, overlap, searchArchive],
  );
  const history = useMemo(
    () =>
      tab === 'history'
        ? buildSectHistory(
            {
              ...sect,
              disciples,
              authoredMembers,
              populationEvents: archivedEvents
                ? [...archivedEvents, ...sect.populationEvents]
                : sect.populationEvents,
            },
            playerName,
          )
        : [],
    [tab, sect, disciples, authoredMembers, archivedEvents, playerName],
  );
  const filteredHistory = useMemo(() => {
    if (!hasFilters) return history.slice(0, RECENT_SECT_HISTORY_LIMIT);
    const kinds = new Set(selectedKinds);
    return history.filter((entry) => {
      const date = dateKey(entry.at);
      return (
        date >= from &&
        date <= through &&
        (!kinds.size || kinds.has(entry.kind)) &&
        (!nameQuery || t(entry.memberName).toLocaleLowerCase().includes(nameQuery))
      );
    });
  }, [history, hasFilters, selectedKinds, from, through, nameQuery]);

  const seatedAuthored = useMemo(
    () =>
      authoredMembers.filter(
        (member) =>
          member.status === 'active' ||
          (member.memberType === 'character' &&
            member.characterName === forgelordName &&
            member.status === 'absent'),
      ),
    [authoredMembers],
  );

  const findRosterMember = (member: SectRosterMember | undefined): RosterEntry | undefined =>
    member ? roster.find((entry) => entry.id === member.id) : undefined;

  if (!hasRegistry) {
    return null;
  }

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={location.image} screenEffect="dust" />
      <GameDialog
        id="sect-registry"
        title={t('Sect Registry', {}, 'screenLabel')}
        width="xl"
        removePad
        closeSfx="BuildingLeave"
        onClose={() => dispatch(navigate('location'))}
      >
        <GameFlowBinding
          flow={() =>
            choiceFlow(
              'registry_section',
              tab,
              registryTabs.map(([id, label]) => ({ id, label, select: () => setTab(id) })),
            )
          }
        />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            minHeight: 0,
            px: 3,
            pt: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              flexWrap: 'wrap',
              justifyContent: 'center',
              mb: 1.5,
            }}
          >
            <SummaryTile label={tr('Active Members')} value={counts.total} />
            <SummaryTile label={tr('Outer Disciples')} value={counts.outerDisciple} />
            <SummaryTile label={tr('Inner Disciples')} value={counts.innerDisciple} />
            <SummaryTile label={tr('Core Disciples')} value={counts.coreDisciple} />
            <SummaryTile label={tr('Elders')} value={counts.elder} />
            <SummaryTile label={tr('Your Rank')} value={formatRank(sect.rank)} />
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'center',
              mb: 1.5,
            }}
          >
            {tab === 'history' && (
              <Box sx={{ width: 52, display: 'flex', justifyContent: 'center' }}>
                <GameIconButton
                  aria-label={t('Search sect history')}
                  tooltip={t('Search sect history')}
                  aria-haspopup="dialog"
                  aria-expanded={Boolean(searchAnchor)}
                  onClick={(event) => setSearchAnchor(event.currentTarget)}
                >
                  <Badge color="secondary" variant="dot" invisible={!hasFilters}>
                    <Search />
                  </Badge>
                </GameIconButton>
              </Box>
            )}
            <Box
              role="tablist"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                gridColumn: 2,
              }}
            >
              {controllerActive && <ControllerGlyph button="previous" />}
              {registryTabs.map(([key, label]) => (
                <GameButton
                  key={key}
                  role="tab"
                  aria-selected={tab === key}
                  tabIndex={controllerActive ? -1 : 0}
                  onClick={() => {
                    setTab(key);
                    playSfx('ChangeTab');
                  }}
                  sx={{
                    minWidth: { xs: 0, sm: 145 },
                    opacity: 'var(--afnm-sectregistryscreen-37-0)',
                  }}
                  style={cssVariableStyle({
                    '--afnm-sectregistryscreen-37-0': tab === key ? 1 : 0.62,
                  })}
                >
                  {t(label)}
                </GameButton>
              ))}
              {controllerActive && <ControllerGlyph button="next" />}
            </Box>
          </Box>

          <Box
            sx={{
              flexGrow: 1,
              minHeight: 0,
              overflow: 'auto',
              pr: 1,
              pb: 3,
            }}
          >
            {tab === 'roster' && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                {[...sectRanks].reverse().map((rank) => {
                  const members = roster.filter((entry) => entry.rank === rank);
                  return (
                    <Box key={rank}>
                      <Typography
                        sx={[
                          {
                            fontFamily: 'fancyFont',
                            fontSize: '135%',
                            mb: 0.75,
                          },
                          (theme) => ({
                            color: theme.palette.mode === 'dark' ? '#e8c45c' : '#806000',
                          }),
                        ]}
                      >
                        {t('{rank} ({count})', {
                          rank: rankNames[rank],
                          count: members.length,
                        })}
                      </Typography>
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                          gap: 1,
                        }}
                      >
                        {members.map((entry) => (
                          <RosterCard key={entry.id} entry={entry} />
                        ))}
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            )}

            {tab === 'positions' && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2.5,
                }}
              >
                <Box>
                  <Typography
                    sx={[
                      {
                        fontFamily: 'fancyFont',
                        fontSize: '145%',
                        mb: 1,
                      },
                      (theme) => ({
                        color: theme.palette.mode === 'dark' ? '#e8c45c' : '#806000',
                      }),
                    ]}
                  >
                    {t('Elder Council')}
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
                      gap: 1,
                    }}
                  >
                    {sectElderSeats.map((seat) => {
                      const member = seatedAuthored.find((entry) => entry.elderSeat === seat);
                      return (
                        <OfficeCard
                          key={seat}
                          title={t('Elder Seat {seat}', { seat })}
                          occupant={findRosterMember(member)}
                        />
                      );
                    })}
                  </Box>
                </Box>

                <Box>
                  <Typography
                    sx={[
                      {
                        fontFamily: 'fancyFont',
                        fontSize: '145%',
                        mb: 1,
                      },
                      (theme) => ({
                        color: theme.palette.mode === 'dark' ? '#e8c45c' : '#806000',
                      }),
                    ]}
                  >
                    {t('Sect Responsibilities')}
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
                      gap: 1,
                    }}
                  >
                    {sectPositions.map((position) => {
                      const member = seatedAuthored.find((entry) => entry.position === position);
                      return (
                        <OfficeCard
                          key={position}
                          title={position}
                          occupant={findRosterMember(member)}
                        />
                      );
                    })}
                  </Box>
                </Box>
              </Box>
            )}

            {tab === 'history' && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                }}
              >
                <Popover
                  open={Boolean(searchAnchor)}
                  anchorEl={searchAnchor}
                  onClose={() => setSearchAnchor(null)}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                  slotProps={{
                    paper: {
                      role: 'dialog',
                      'aria-label': t('Search sect history'),
                      sx: {
                        width: '26rem',
                        maxWidth: 'calc(100% - 32px)',
                        p: 2,
                        boxSizing: 'border-box',
                      },
                    },
                  }}
                >
                  <Box sx={{ display: 'grid', gap: 1.5 }}>
                    <Box component="fieldset" sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}>
                      <Typography component="legend">{t('Event types')}</Typography>
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 10rem), 1fr))',
                        }}
                      >
                        {historyKindOptions.map(([kind, label]) => (
                          <FormControlLabel
                            key={kind}
                            sx={{ m: 0 }}
                            control={
                              <Checkbox
                                size="small"
                                checked={selectedKinds.includes(kind)}
                                onChange={(_, checked) =>
                                  setSelectedKinds((kinds) =>
                                    checked
                                      ? [...kinds, kind]
                                      : kinds.filter((value) => value !== kind),
                                  )
                                }
                              />
                            }
                            label={t(label)}
                          />
                        ))}
                      </Box>
                    </Box>
                    <TextField
                      size="small"
                      label={t('Disciple name')}
                      value={discipleName}
                      onChange={(event) => setDiscipleName(event.target.value)}
                    />
                    <Box
                      sx={{
                        display: 'grid',
                        gap: 1.5,
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 9rem), 1fr))',
                      }}
                    >
                      <TextField
                        size="small"
                        label={t('From date')}
                        value={startDate}
                        onChange={(event) => setStartDate(event.target.value)}
                        error={Number.isNaN(from)}
                      />
                      <TextField
                        size="small"
                        label={t('Through date')}
                        value={endDate}
                        onChange={(event) => setEndDate(event.target.value)}
                        error={Number.isNaN(through) || from > through}
                      />
                    </Box>
                    <Typography
                      variant="caption"
                      color={from > through ? 'error' : 'text.secondary'}
                    >
                      {from > through
                        ? t('End date must be on or after the start date.')
                        : t('Year, year-month, or year-month-day')}
                    </Typography>
                    <Box
                      sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1 }}
                    >
                      <GameButton
                        disabled={!hasFilters}
                        onClick={() => {
                          setSelectedKinds([]);
                          setDiscipleName('');
                          setStartDate('');
                          setEndDate('');
                        }}
                      >
                        {t('Clear filters')}
                      </GameButton>
                      <GameButton onClick={() => setSearchAnchor(null)}>{t('Done')}</GameButton>
                    </Box>
                  </Box>
                </Popover>
                {filteredHistory.length === 0 ? (
                  <Typography
                    sx={{
                      textAlign: 'center',
                      opacity: 0.55,
                      py: 6,
                    }}
                  >
                    {history.length
                      ? t('No events match these filters.')
                      : t('No sect history has been recorded yet.')}
                  </Typography>
                ) : (
                  <Virtuoso
                    data={filteredHistory}
                    computeItemKey={(_, entry) => entry.id}
                    itemContent={(_, entry) => (
                      <Box sx={{ pb: 0.75 }}>
                        <HistoryRow entry={entry} player={player} flags={flags} />
                      </Box>
                    )}
                  />
                )}
              </Box>
            )}
          </Box>
        </Box>
      </GameDialog>

      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent />
        </Box>
      </Box>
    </Box>
  );
};
