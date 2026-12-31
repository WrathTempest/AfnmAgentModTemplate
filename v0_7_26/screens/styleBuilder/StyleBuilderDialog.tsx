import { Badge, Box, Tab, Typography } from '@mui/material';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { configureStore, createAction } from '@reduxjs/toolkit';
import { rootReducer, type AppDispatch, type RootState } from '../../store';
import { initCombat } from '../../store/slices/combatSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import { updateBreakthrough } from '../../store/slices/breakthroughSlice';
import { setFlags } from '../../store/slices/gameDataSlice';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';
import { GameFlagsProvider } from '../../components/contexts/gameFlags/GameFlagsContext';
import { AppVersionContext } from '../../components/contexts/appVersion/AppVersionContext';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { useToast } from '../../components/game/useToast';
import discordLogo from '../../assets/discord_logo.svg';
import { ManageStances } from '../../components/game/techniques/ManageStances';
import {
  allStyleRequests,
  progenitorRequests,
  styleRequests,
} from '../../data/styleBuilder/styleRequests';
import { techniqueMap } from '../../data/techniques/techniques';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { BackgroundContext } from '../../components/mui/BackgroundContextProps';
import { realmToName } from '../../types/realm';
import { elementToName } from '../../types/element';
import type { CombatEntity, StoredStyle } from '../../types/entity';
import { TechniqueList } from '../../components/game/techniques/TechniqueList';
import { TechniqueSearchProvider } from '../../components/game/techniques/TechniqueSearchProvider';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import type { Save } from '../../types/mod';
import { parseSaveData } from '../../util/repairMalformedSave';
import { getGlobalModFlags } from '../../util/globalModFlags';
import { getFlags, selectGameFlagsInput } from '../../util/getFlags';
import { DiscipleGuidanceEquipment } from '../discipleGuidance/DiscipleGuidanceEquipment';
import { ProgenitorMasteries } from './ProgenitorMasteries';
import { ProgenitorBalancePanel } from './ProgenitorBalancePanel';
import { progenitorEquipment } from './progenitorBalance';
import {
  guidanceBuildSchema,
  type GuidanceBuild,
} from '../../../firebase/functions/src/guidanceBuildModel';
import { makeGuidanceBreakthrough } from '../discipleGuidance/guidanceData';
import {
  createBuilderDisciple,
  makeBuilderFighter,
  createBuilderProfile,
  createBuilderCombat,
  getBuilderPuppets,
  isBuilderStyleValid,
  restoreStyleDraft,
} from './styleBuilderData';
import { fetchStyleCounts, submitStyle } from './styleBuilderApi';
import { CombatScreen } from '../combat/CombatScreen';
import { isPatreonBuild } from '../../util/patreonMode';
import { IsDebugContext } from '../../components/contexts/isDebug/IsDebugContext';
import { t } from '../../util/translation';
import { addMetric, startMetricClock } from '../../util/playerMetrics';
import { SelectField } from '../../components/mui/SelectField';
import { ScrollableTabs } from '../../components/mui/ScrollableTabs';
import { StyleVotes } from './StyleVotes';

const trialSave = createAction<RootState | undefined>('styleBuilder/trialSave');
const defaultProgenitorStats = { hp: 1, power: 1 };
const extraDraftSchema = guidanceBuildSchema
  .pick({ equipment: true, knownTechniques: true, balance: true })
  .extend({ knownTechniques: guidanceBuildSchema.shape.knownTechniques.element.array().max(600) });
function readExtraDraft(key: string) {
  try {
    return extraDraftSchema.parse(JSON.parse(localStorage.getItem(key) ?? 'null'));
  } catch {
    return undefined;
  }
}

const draftKey = 'afnm-style-builder-drafts';
const requestedTechniques = styleRequests.map(({ technique }) => ({ name: technique }));
function readDrafts(): Record<string, StoredStyle> {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(draftKey) ?? '{}');
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    const drafts: Record<string, StoredStyle> = {};
    for (const [name, value] of Object.entries(data)) {
      const parsed = guidanceBuildSchema.shape.style.safeParse(value);
      if (parsed.success) drafts[name] = parsed.data;
    }
    return drafts;
  } catch {
    return {};
  }
}

function Builder({ onClose, saves }: { onClose: () => void; saves: Save[] }) {
  const { showToast } = useToast();
  const { version } = useContext(AppVersionContext);
  const dispatch = useDispatch<AppDispatch>();
  const inCombat = useSelector((state: RootState) => Boolean(state.combat.playerState));
  const usingSave = useRef(false);
  // Trials with a loaded character challenge an echo. The other trials use a
  // puppet in this menu's private store, outside the normal game router.
  useEffect(() => {
    if (inCombat && !usingSave.current) {
      return startMetricClock((ms, at) => addMetric('puppetCombatMs', ms, at));
    }
  }, [inCombat]);
  useEffect(() => {
    if (!inCombat && usingSave.current) {
      usingSave.current = false;
      dispatch(trialSave(undefined));
    }
  }, [inCombat, dispatch]);
  const previewEntities = useMemo(() => new Map<string, CombatEntity>(), []);
  const [selected, setSelected] = useState<string>();
  const [catalogue, setCatalogue] = useState<'manuals' | 'progenitors'>('manuals');
  const [echoRealm, setEchoRealm] = useState<'pillarCreation' | 'lifeFlourishing'>(
    'pillarCreation',
  );
  const [tab, setTab] = useState<'create' | 'vote'>('create');
  const [drafts, setDrafts] = useState(readDrafts);
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [countsError, setCountsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmEmptySlots, setConfirmEmptySlots] = useState(false);
  const [discordUsername, setDiscordUsername] = useState<string>();
  const [discordConnecting, setDiscordConnecting] = useState(false);
  const [draftError, setDraftError] = useState(false);
  const request =
    allStyleRequests.find((entry) => entry.technique === selected) ?? allStyleRequests[0];
  const disciple = useMemo(() => createBuilderDisciple(request), [request]);
  const extraKey = draftKey + '-' + request.technique;
  const [loadouts, setLoadouts] = useState<Record<string, ReturnType<typeof readExtraDraft>>>({});
  const loadout = useMemo(
    () => (request.echo ? (loadouts[extraKey] ?? readExtraDraft(extraKey)) : undefined),
    [request, loadouts, extraKey],
  );
  const [editor, setEditor] = useState<'gear' | 'mastery'>();
  const [saveId, setSaveId] = useState('');
  const [saved, setSaved] = useState<{ id: string; state: RootState }>();
  const [saveError, setSaveError] = useState(false);
  useEffect(() => {
    let active = true;
    setSaved(undefined);
    setSaveError(false);
    if (saveId && request.echo)
      void (async () => {
        try {
          const raw = await window.myFS?.readSave(saveId);
          if (!raw) throw new Error();
          const state = parseSaveData(raw).state;
          if (!state.newGame.characterCreated) throw new Error();
          if (active) setSaved({ id: saveId, state });
        } catch {
          if (active) setSaveError(true);
        }
      })();
    return () => {
      active = false;
    };
  }, [saveId, request]);
  const profile = useMemo(() => {
    const base = createBuilderProfile(request);
    const known = new Map(loadout?.knownTechniques.map((entry) => [entry.name, entry]));
    return {
      ...base,
      equipment: request.echo
        ? progenitorEquipment(loadout?.equipment ?? base.equipment)
        : base.equipment,
      knownTechniques: base.knownTechniques.map((entry) => known.get(entry.name) ?? entry),
      style: restoreStyleDraft(drafts, request) ?? base.style,
    };
  }, [request, drafts, loadout]);
  const player = useMemo(() => makeBuilderFighter(disciple, profile), [disciple, profile]);
  const breakthrough = useMemo(
    () => makeGuidanceBreakthrough(disciple, profile),
    [disciple, profile],
  );
  const puppets = useMemo(() => getBuilderPuppets(request.realm), [request.realm]);
  const [puppetId, setPuppetId] = useState('');
  const puppet = puppets.find((entry) => entry.id === puppetId) ?? puppets[0];
  const valid = isBuilderStyleValid(request, profile.style);

  const balance = request.echo ? (loadout?.balance ?? defaultProgenitorStats) : undefined;
  const build = useMemo(
    (): GuidanceBuild => ({
      realm: request.realm,
      school: request.school,
      style: profile.style,
      knownTechniques: profile.knownTechniques,
      equipment: profile.equipment,
      balance,
    }),
    [request, profile, balance],
  );
  const saveReady = !request.echo || !saveId || saved?.id === saveId;
  const changeLoadout = (next: ReturnType<typeof createBuilderProfile>, stats = balance) => {
    const value = {
      equipment: progenitorEquipment(next.equipment),
      balance: stats,
      knownTechniques: next.knownTechniques.filter((entry) => entry.mastery?.length),
    };
    setLoadouts((previous) => ({ ...previous, [extraKey]: value }));
    try {
      localStorage.setItem(extraKey, JSON.stringify(value));
      setDraftError(false);
    } catch {
      setDraftError(true);
    }
  };
  const refresh = async () => {
    setCountsError(false);
    try {
      setCounts(await fetchStyleCounts());
    } catch {
      setCountsError(true);
    }
  };
  useEffect(() => {
    void refresh();
    void window.discordAPI
      ?.checkAuth()
      .then((status) => {
        setDiscordUsername(status.username);
      })
      .catch(() => {});
  }, []);
  const connectDiscord = async () => {
    if (discordConnecting || submitting) return;
    setDiscordConnecting(true);
    try {
      const status = await window.discordAPI?.startAuth();
      if (!status?.username)
        throw new Error(status?.error ?? 'Discord connection failed. Please try again.');
      setDiscordUsername(status.username);
      showToast(t('Connected as {name}.', { name: status.username }), 4000, 'success');
    } catch (error) {
      showToast(
        error instanceof Error
          ? t(error.message)
          : t('Discord connection failed. Please try again.'),
        4000,
        'error',
      );
    } finally {
      setDiscordConnecting(false);
    }
  };
  const changeStyle = (style: StoredStyle) => {
    const next = { ...drafts, [request.technique]: style };
    setDrafts(next);
    try {
      localStorage.setItem(draftKey, JSON.stringify(next));
      setDraftError(false);
    } catch {
      setDraftError(true);
    }
  };
  const emptyStanceSlots = profile.style.stances.reduce(
    (emptyCount, stance) => emptyCount + stance.techniques.filter((technique) => !technique).length,
    0,
  );

  const submitConfirmed = async () => {
    if (!valid || submitting || discordConnecting) return;
    setConfirmEmptySlots(false);
    setSubmitting(true);
    try {
      const result = await submitStyle(request, profile, version, balance);
      if (request.historicalNames?.length) await refresh();
      else setCounts((previous) => ({ ...previous, [request.technique]: result.count }));
      showToast(
        result.duplicate
          ? t('This style has already been submitted.')
          : t('Style submitted. Thank you!'),
        4000,
        result.duplicate ? 'info' : 'success',
      );
      void window.discordAPI
        ?.checkAuth()
        .then((status) => {
          setDiscordUsername(status.username);
        })
        .catch(() => {});
    } catch (error) {
      showToast(
        error instanceof Error ? t(error.message) : t('Submission failed. Please try again.'),
        5000,
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const submit = () => {
    if (!valid || submitting || discordConnecting) return;
    if (emptyStanceSlots > 0) {
      setConfirmEmptySlots(true);
      return;
    }
    void submitConfirmed();
  };

  const startTrial = (trial: GuidanceBuild) => {
    if (!isBuilderStyleValid(request, trial.style) || !saveReady) return;
    const trialProfile = {
      ...profile,
      style: trial.style,
      ...(request.echo && { knownTechniques: trial.knownTechniques, equipment: trial.equipment }),
    };
    const state = request.echo && saveId ? saved?.state : undefined;
    const challenger = state && {
      player: state.player.player,
      breakthrough: state.breakthrough,
      flags: getFlags(
        selectGameFlagsInput(rootReducer(state, { type: 'init' })),
        getGlobalModFlags(),
      ),
    };
    const combat = createBuilderCombat(request, trialProfile, puppet, trial.balance, challenger);
    usingSave.current = !!state;
    dispatch(trialSave(state));
    dispatch(updatePlayer(combat.player));
    dispatch(updateBreakthrough(combat.breakthrough));
    dispatch(initCombat(combat));
  };

  if (inCombat) {
    return (
      <Box sx={{ position: 'fixed', inset: 0, display: 'flex', zIndex: 1200 }}>
        <CombatScreen />
      </Box>
    );
  }

  return (
    <GameDialog
      id="style-builder"
      title={t('Style Builder')}
      onClose={() => (selected ? setSelected(undefined) : onClose())}
      width="xl"
      height="95vh"
      showBackdrop
    >
      {!selected ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, gap: 3 }}>
          <Box sx={{ textAlign: 'center', pt: 2 }}>
            <Typography component="h1" sx={{ fontFamily: 'fancyFont', fontSize: '220%', mb: 1 }}>
              {t('Community Style Builder')}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 1,
              flexWrap: 'wrap',
            }}
          >
            <ScrollableTabs
              aria-label={t('Submission type')}
              value={catalogue}
              onChange={(_, value) => {
                if (value === 'manuals' || value === 'progenitors') setCatalogue(value);
              }}
              textColor="secondary"
              indicatorColor="secondary"
            >
              <Tab value="manuals" label={t('Manual Styles')} />
              <Tab value="progenitors" label={t('Progenitor Builds')} />
            </ScrollableTabs>
            <GameButton onClick={() => void refresh()}>{t('Refresh Counts')}</GameButton>
          </Box>
          {countsError && (
            <Typography role="alert">
              {t('Submission counts could not be loaded. Try refreshing.')}
            </Typography>
          )}
          {catalogue === 'progenitors' ? (
            <>
              <ScrollableTabs
                aria-label={t('Realm')}
                controllerButtons="triggers"
                value={echoRealm}
                onChange={(_, value) => {
                  if (value === 'pillarCreation' || value === 'lifeFlourishing')
                    setEchoRealm(value);
                }}
                textColor="secondary"
                indicatorColor="secondary"
              >
                <Tab value="pillarCreation" label={t(realmToName.pillarCreation)} />
                <Tab value="lifeFlourishing" label={t(realmToName.lifeFlourishing)} />
              </ScrollableTabs>
              <Box
                sx={{
                  overflowY: 'auto',
                  minHeight: 0,
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(2, minmax(0,1fr))',
                    md: 'repeat(3, minmax(0,1fr))',
                  },
                  gap: 1.5,
                  pb: 1,
                }}
              >
                {progenitorRequests
                  .filter((target) => target.realm === echoRealm)
                  .map((target) => (
                    <GameButton
                      key={target.technique}
                      onClick={() => {
                        setSelected(target.technique);
                        setTab('create');
                      }}
                      sx={{ flexDirection: 'column', gap: 0.5, py: 1.5, textTransform: 'none' }}
                    >
                      <Box
                        component="img"
                        src={target.echo!.image}
                        alt=""
                        sx={{
                          width: '100%',
                          height: 'clamp(68px, 12vh, 132px)',
                          objectFit: 'contain',
                        }}
                      />
                      <Box component="span">{t(target.echo!.name)}</Box>
                      <Typography component="span" variant="body2" sx={{ color: '#cbb989' }}>
                        {t(elementToName[target.school])}
                        {counts?.[target.technique] !== undefined && (
                          <>
                            {' '}
                            / {t('{count} styles submitted', { count: counts[target.technique] })}
                          </>
                        )}
                      </Typography>
                    </GameButton>
                  ))}
              </Box>
            </>
          ) : (
            <TechniqueList
              selection={{
                techniques: requestedTechniques,
                onSelect: (technique) => {
                  setSelected(technique.name);
                  setTab('create');
                },
                getEntity: (technique) => {
                  const target = styleRequests.find((entry) => entry.technique === technique.name)!;
                  const key = `${target.school}:${target.realm}`;
                  const cached = previewEntities.get(key);
                  if (cached) return cached;
                  const pupil = createBuilderDisciple(target);
                  const preview = createBuilderProfile(target);
                  const entity = createPlayerCombatEntity(
                    makeBuilderFighter(pupil, preview),
                    makeGuidanceBreakthrough(pupil, preview),
                  );
                  previewEntities.set(key, entity);
                  return entity;
                },
                renderBadge: (technique) => (
                  <Badge
                    badgeContent={counts?.[technique.name] ?? '?'}
                    showZero
                    max={999}
                    aria-label={
                      counts?.[technique.name] === undefined
                        ? t('Count unavailable')
                        : t('{count} styles submitted', { count: counts[technique.name] })
                    }
                    sx={{
                      position: 'absolute',
                      bottom: 14,
                      right: 14,
                      pointerEvents: 'none',
                      '& .MuiBadge-badge': {
                        backgroundColor: counts?.[technique.name] ? '#3d6538' : '#453820',
                        color: '#f4e4bc',
                        border: '1px solid #c7a75f',
                      },
                    }}
                  />
                ),
              }}
            />
          )}
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minHeight: 0,
            minWidth: 0,
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Box
              component="img"
              src={request.echo?.image ?? techniqueMap[request.technique].icon}
              alt=""
              sx={{ width: 56, height: 56 }}
            />
            <Box>
              <Typography component="h1" variant="h5">
                {t(request.echo?.name ?? request.technique)}
              </Typography>
              <Typography sx={{ color: '#cbb989' }}>
                {t(realmToName[request.realm])} {' / '} {t(elementToName[request.school])}
              </Typography>
            </Box>
          </Box>
          <ScrollableTabs
            value={tab}
            onChange={(_, value) => {
              if (value === 'create' || value === 'vote') setTab(value);
            }}
            textColor="secondary"
            indicatorColor="secondary"
          >
            <Tab value="create" label={t('Create')} disabled={submitting} />
            <Tab value="vote" label={t('Vote')} disabled={submitting} />
          </ScrollableTabs>
          {tab === 'create' && !request.echo && (
            <Typography>
              {t(
                'Build a style around this technique using normal techniques from its school at this realm and below. Test it, then submit your design.',
              )}
            </Typography>
          )}
          {!request.echo && (
            <Typography variant="body2">
              {t('Trials use a Late-stage cultivator with no equipment, enhancements or mastery.')}
            </Typography>
          )}
          {request.echo && (
            <>
              <SelectField
                id="progenitor-trial-fighter"
                label={t('Trial fighter')}
                currentValue={saveId ? 'save:' + saveId : 'echo'}
                onSelectionChanged={(value) => setSaveId(value === 'echo' ? '' : value.slice(5))}
                values={{
                  echo: { name: t('Play as the progenitor') },
                  ...Object.fromEntries(
                    saves.map((save) => [
                      'save:' + save.dbName,
                      { name: `${save.playerName || save.dbName} / ${t(realmToName[save.realm])}` },
                    ]),
                  ),
                }}
                dontSort
                virtualised
                size="small"
                sx={{ width: 360, maxWidth: '100%' }}
              />
              {saveError && (
                <Typography role="alert">{t('Could not load this character.')}</Typography>
              )}
              {tab === 'create' && (
                <>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <GameButton onClick={() => setEditor('gear')}>{t('Equipment')}</GameButton>
                    <GameButton onClick={() => setEditor('mastery')}>
                      {t('Technique Mastery')}
                    </GameButton>
                  </Box>
                  {editor && (
                    <GameDialog
                      id="progenitor-loadout"
                      title={editor === 'gear' ? t('Equipment') : t('Technique Mastery')}
                      onClose={() => setEditor(undefined)}
                      width="lg"
                      height="80vh"
                      showBackdrop
                    >
                      {editor === 'gear' ? (
                        <DiscipleGuidanceEquipment
                          disciple={disciple}
                          guidance={profile}
                          onChange={changeLoadout}
                        />
                      ) : (
                        <ProgenitorMasteries
                          profile={profile}
                          entity={createPlayerCombatEntity(player, breakthrough)}
                          onChange={changeLoadout}
                        />
                      )}
                    </GameDialog>
                  )}
                  {valid && (
                    <ProgenitorBalancePanel
                      echo={request.echo}
                      build={build}
                      onAdjust={(stats) => changeLoadout(profile, stats)}
                    />
                  )}
                </>
              )}
            </>
          )}
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            {(!request.echo || !saveId) && (
              <Box sx={{ flex: 1, minWidth: 240 }}>
                <Typography sx={{ mb: 1 }}>
                  {t('Test Opponent')}: {t(puppet.name)}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {puppets.map((entry) => (
                    <GameIconButton
                      key={entry.id}
                      aria-label={t(entry.name)}
                      aria-pressed={puppet.id === entry.id}
                      tooltip={t(entry.name)}
                      onClick={() => setPuppetId(entry.id)}
                      sx={{
                        width: 64,
                        height: 64,
                        p: 0.5,
                        border:
                          puppet.id === entry.id ? '2px solid #edcf6d' : '2px solid transparent',
                        backgroundColor: puppet.id === entry.id ? '#47381e' : undefined,
                      }}
                    >
                      <Box
                        component="img"
                        src={entry.image}
                        alt=""
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          filter: entry.isBeast
                            ? 'grayscale(1) sepia(0.8) saturate(0.7) contrast(1.35) brightness(0.9)'
                            : undefined,
                        }}
                      />
                    </GameIconButton>
                  ))}
                </Box>
              </Box>
            )}
            {tab === 'create' && (
              <>
                <GameButton
                  disabled={!valid || !saveReady || submitting}
                  onClick={() => startTrial({ ...build, balance })}
                >
                  {t('Test Style')}
                </GameButton>
                <GameButton
                  fancyBorder
                  disabled={!valid || submitting || discordConnecting}
                  onClick={submit}
                >
                  {submitting ? t('Submitting...') : t('Submit Style')}
                </GameButton>
              </>
            )}
          </Box>
          {tab === 'vote' && (
            <StyleVotes
              key={request.technique}
              request={request}
              entity={createPlayerCombatEntity(player, breakthrough)}
              canTest={saveReady}
              onTest={startTrial}
            />
          )}
          {tab === 'create' && (
            <>
              {!valid && (
                <Typography color="warning.main">
                  {t(
                    request.echo
                      ? 'Add a school technique and use legal stance slots before testing or submitting.'
                      : 'Include the featured technique and use legal stance slots before testing or submitting.',
                  )}
                </Typography>
              )}
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <Box
                  component="img"
                  src={discordLogo}
                  sx={{ width: 24, height: 24, mt: 0.25, flexShrink: 0 }}
                  alt=""
                />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flexGrow: 1 }}>
                  <Typography sx={{ fontSize: '120%', fontWeight: 600 }}>
                    {t('Get Credited')}
                  </Typography>
                  {discordUsername ? (
                    <Typography sx={{ fontSize: '90%', opacity: 0.75 }}>
                      {t(
                        'Connected as {name}. Your submissions will be credited for Build Design.',
                        { name: discordUsername },
                      )}
                    </Typography>
                  ) : (
                    <>
                      <Typography sx={{ fontSize: '90%', opacity: 0.75 }}>
                        {t(
                          'Connect Discord to receive Build Design credit for your submissions. This is optional.',
                        )}
                      </Typography>
                      <Box>
                        <GameButton
                          onClick={() => void connectDiscord()}
                          disabled={discordConnecting || submitting}
                        >
                          {discordConnecting ? t('Connecting…') : t('Connect Discord')}
                        </GameButton>
                      </Box>
                    </>
                  )}
                </Box>
              </Box>
              {draftError && (
                <Typography role="alert">
                  {t(
                    'Your draft could not be saved on this device. Keep this window open until you submit.',
                  )}
                </Typography>
              )}
              <Box
                sx={{
                  display: 'flex',
                  flex: 1,
                  minHeight: 0,
                  pointerEvents: submitting ? 'none' : undefined,
                }}
              >
                <ManageStances
                  key={selected}
                  editor={{
                    player,
                    breakthrough,
                    onChangeStyle: changeStyle,
                    styleManager: {
                      storedStyles: [profile.style],
                      onChangeStyle: () => {},
                      onAddNewStyle: changeStyle,
                      onDeleteStoredStyle: () => changeStyle(createBuilderProfile(request).style),
                      onReorderStyle: () => {},
                    },
                  }}
                />
              </Box>
            </>
          )}
        </Box>
      )}
      {confirmEmptySlots && (
        <GameDialog
          id="style-builder-empty-slots-confirm"
          title={t('Empty Stance Slots')}
          width="sm"
          height="35vh"
          showBackdrop
          onClose={() => setConfirmEmptySlots(false)}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 2,
              flex: 1,
            }}
          >
            <Typography sx={{ textAlign: 'center' }}>
              {t('Empty stance slots: {count}. Submit this style anyway?', {
                count: emptyStanceSlots,
              })}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
              <GameButton onClick={() => setConfirmEmptySlots(false)}>
                {t('Review Style')}
              </GameButton>
              <GameButton
                disabled={submitting || discordConnecting}
                onClick={() => void submitConfirmed()}
              >
                {t('Submit Style')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </GameDialog>
  );
}

export function StyleBuilderDialog({
  onClose,
  saves = [],
}: {
  onClose: () => void;
  saves?: Save[];
}) {
  const { isDebug } = useContext(IsDebugContext);
  const currentBackground = useRef('');
  const backgroundContext = useMemo(() => ({ currentBackground }), []);
  // Main menu has no save provider. This store is private and never persisted.
  const [sandbox] = useState(() => {
    const store = configureStore({
      reducer: (state: RootState | undefined, action) =>
        trialSave.match(action)
          ? rootReducer(action.payload, setFlags(action.payload?.gameData.flags ?? {}))
          : rootReducer(state, action),
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
    });
    store.dispatch(setFlags({}));
    return store;
  });
  if (!isPatreonBuild && !isDebug) return null;
  return (
    <Provider store={sandbox}>
      <PlayerEntitiesProvider>
        <GameFlagsProvider>
          <BackgroundContext.Provider value={backgroundContext}>
            <TechniqueSearchProvider>
              <Builder onClose={onClose} saves={saves} />
            </TechniqueSearchProvider>
          </BackgroundContext.Provider>
        </GameFlagsProvider>
      </PlayerEntitiesProvider>
    </Provider>
  );
}
