import { addMetric } from '../../util/playerMetrics';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { choiceFlow } from '../../mcp/choiceFlow';
import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { navigate } from '../../store/slices/screenSlice';
import { initCombat, clearPendingChallengeResult } from '../../store/slices/combatSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { addSubmittedBuild, removeSubmittedBuild } from '../../store/slices/newGameSlice';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { ServerRosterEntry } from '../../data/patreon/patreonSupporters';
import { getSparCultivation } from '../../util/battleLengthToTTK';
import { createChallengerCombatEntity, createChallengeModifierBuffs } from './sectSparringDisciple';
import {
  BuildRateLimitError,
  deleteBuild,
  normalizeBuild,
  submitBuild,
} from '../../data/patreon/buildSubmission';
import { isPatreonBuild } from '../../util/patreonMode';
import { compressSubmissionImages } from '../../util/compressSubmissionImage';
import {
  getActivePlayerPosePack,
  MALE_BUILT_IN_COUNT,
  FEMALE_BUILT_IN_COUNT,
} from '../../util/getPlayerImages';
import { EnemyEntity, Sex } from '../../types/entity';
import { NormalizedBuildSubmission, ChallengeModifiers } from '../../types/buildSubmission';
import { GameButton } from '../../components/mui/GameButton';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { GameDialog } from '../../components/game/GameDialog';
import { Realm, realms } from '../../types/realm';
import { RealmGroupHeader } from '../../components/game/RealmGroupHeader';
import leoProfanity from 'leo-profanity';
import { t } from '../../util/translation';

import background from '../../assets/screens/challengeBoard/bg.png';
import patreonMark from '../../assets/patreon_logo.svg';

import { MAX_SUBMITTED_BUILDS, WINS_FLAG } from './constants';
import {
  hashPlayerId,
  getAuthCredentials,
  urlToBase64,
  fetchBuildRecords,
  reportBuildResult,
  fetchRosterUpdates,
  resolveRosterImages,
} from './api';
import { readCache, writeCache, entriesToEntities, mergeEntries, getEffectiveBase } from './roster';
import { ChallengerCard } from './ChallengerCard';
import { ChallengerDetail } from './ChallengerDetail';
import { PostSealDialog } from './PostSealDialog';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import PlayerComponent from '../../components/game/PlayerComponent';

leoProfanity.loadDictionary();

function rateLimitMessage(error: BuildRateLimitError): string {
  return t('Discord is busy. Try again in {count} [[{count} | 1 : second | seconds]].', {
    count: error.seconds,
  });
}

export const ChallengeBoardScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const { flags } = useGameFlags();
  const pendingChallengeResult = useSelector(
    (state: RootState) => state.combat.pendingChallengeResult,
  );
  const submittedBuilds = useSelector((state: RootState) => state.newGame.submittedBuilds) ?? [];

  const [rosterEntries, setRosterEntries] = useState<ServerRosterEntry[]>(
    () => getEffectiveBase(null).entries,
  );
  const [roster, setRoster] = useState<EnemyEntity[]>(() =>
    entriesToEntities(getEffectiveBase(null).entries),
  );
  const [fetching, setFetching] = useState(true);
  const [myPlayerIdHash, setMyPlayerIdHash] = useState<string | null>(null);
  const [buildRecords, setBuildRecords] = useState<
    Record<string, { wins: number; losses: number }>
  >({});

  const applyEntries = (entries: ServerRosterEntry[]) => {
    setRosterEntries(entries);
    setRoster(entriesToEntities(entries));
  };

  const applyDelta = async (since: string, optimisticEntry?: ServerRosterEntry) => {
    const fresh = await fetchRosterUpdates(since);
    if (!fresh) return;
    const cache = await readCache();
    const base = getEffectiveBase(cache);
    const merged = [...base.entries];
    mergeEntries(merged, fresh);
    if (optimisticEntry && !merged.some((entry) => entry.id === optimisticEntry.id)) {
      mergeEntries(merged, [optimisticEntry]);
    }
    void writeCache({ entries: merged, lastFetchedAt: new Date().toISOString() });
    await resolveRosterImages(merged);
    applyEntries(merged);
  };

  useEffect(() => {
    void getAuthCredentials().then(async (creds) => {
      if (!creds?.playerId) return;
      setMyPlayerIdHash(await hashPlayerId(creds.playerId));
    });
  }, []);

  useEffect(() => {
    void fetchBuildRecords().then((records) => {
      if (records) setBuildRecords(records);
    });
  }, []);

  useEffect(() => {
    const loadRoster = async () => {
      setFetching(true);
      const cache = await readCache();
      const base = getEffectiveBase(cache);
      await resolveRosterImages(base.entries);
      applyEntries(base.entries);
      const fresh = await fetchRosterUpdates(base.lastFetchedAt);
      setFetching(false);
      if (!fresh) return;
      const merged = [...base.entries];
      mergeEntries(merged, fresh);
      void writeCache({ entries: merged, lastFetchedAt: new Date().toISOString() });
      await resolveRosterImages(merged);
      applyEntries(merged);
    };
    void loadRoster();
  }, []);

  const [selectedEnemy, setSelectedEnemy] = useState<EnemyEntity | null>(null);
  const [showPinForm, setShowPinForm] = useState(false);

  const [displayName, setDisplayName] = useState(() =>
    player ? `${player.forename} ${player.surname}`.trim() : '',
  );
  const [combatModifiers, setCombatModifiers] = useState<ChallengeModifiers>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [withdrawing, setWithdrawing] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Process combat result on mount — the component is unmounted during combat,
  // so we store the pending result on the combat Redux slice which survives unmount.
  useEffect(() => {
    if (!pendingChallengeResult) return;
    const { enemyName, buildId, prevWins } = pendingChallengeResult;
    dispatch(clearPendingChallengeResult());

    const currentWins = flags[WINS_FLAG] ?? 0;
    const won = currentWins > prevWins;
    if (won) {
      dispatch(setFlag({ flag: `cb_beaten_${enemyName}`, value: 1 }));
    }
    if (buildId) {
      void reportBuildResult(buildId, !won).then(() => {
        void fetchBuildRecords().then((records) => {
          if (records) setBuildRecords(records);
        });
      });
    }
  }, []);

  // Win Escape over PlayerComponent's priority-0 player-menu binding while
  // leaving the rest of the player hotkeys available at the same integer tier.
  useKeybinding(0.1, {
    Escape: () => {
      if (selectedEnemy) {
        setSelectedEnemy(null);
        playSfx('Cancel');
      } else {
        playSfx('Cancel');
        dispatch(navigate('location'));
      }
    },
  });

  const isOwnEntry = (enemy: EnemyEntity): boolean => {
    if (myPlayerIdHash === null) return false;
    const entryId = enemy.name.replace('challenger_', '');
    const entry = rosterEntries.find((e) => e.id === entryId);
    return entry?.playerIdHash === myPlayerIdHash;
  };

  const handleChallenge = (enemy: EnemyEntity) => {
    if (!player) return;

    const cultivation = getSparCultivation(player, enemy);
    const playerCombat = createPlayerCombatEntity(player, breakthrough, undefined, cultivation);
    playerCombat.stats.hp =
      getVariablesFromEntity(playerCombat).get('maxhp') ?? playerCombat.stats.maxhp;
    const entryId = enemy.name.replace('challenger_', '');
    const rosterEntry = rosterEntries.find((e) => e.id === entryId);
    const enemyCombat = rosterEntry
      ? createChallengerCombatEntity(rosterEntry, flags)
      : createEnemyCombatEntity(enemy, flags, cultivation);

    // Apply combat modifiers symmetrically to both sides
    if (rosterEntry?.combatModifiers) {
      const modifierBuffs = createChallengeModifierBuffs(rosterEntry.combatModifiers);
      if (modifierBuffs.length > 0) {
        playerCombat.buffs = [...playerCombat.buffs, ...modifierBuffs];
        enemyCombat.buffs = [...enemyCombat.buffs, ...modifierBuffs];
        // Manifested figments in either party's slot also fight under the seal,
        // so they take the same modifier buffs (e.g. Grace Period's
        // invulnerability, school vow, no-items). Without this, the
        // challenger-side figment entered the fight with only its own
        // mitigation stack and could be one-shot by a high-burst round before
        // its own stack had a chance to run (issue #8197).
        for (const member of playerCombat.party ?? []) {
          member.buffs = [...member.buffs, ...modifierBuffs];
        }
        for (const member of enemyCombat.party ?? []) {
          member.buffs = [...member.buffs, ...modifierBuffs];
        }
      }
    }

    dispatch(
      initCombat({
        player,
        playerState: playerCombat,
        breakthrough,
        enemies: [enemy],
        enemyState: enemyCombat,
        background,
        screenEffect: 'dust',
        isSpar: true,
        trainingMode: true,
        combatVictoryFlag: {
          flag: WINS_FLAG,
          value: (flags[WINS_FLAG] ?? 0) + 1,
        },
        pendingChallengeResult: {
          enemyName: enemy.name,
          buildId: isOwnEntry(enemy) ? null : (rosterEntry?.id ?? null),
          prevWins: flags[WINS_FLAG] ?? 0,
        },
      }),
    );
    playSfx('Select');
  };

  const handleSubmit = async () => {
    if (!player || submitting) return;

    if (leoProfanity.check(displayName)) {
      setSubmitError(t('Name contains disallowed words.'));
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const creds = await getAuthCredentials();
      if (!creds) {
        setSubmitError(t('Authentication failed. Try again.'));
        return;
      }

      // Resolve custom-image variants against the player's current state, the
      // same flag + combat-entity context the portrait renders with, so the
      // submitted poses match whichever variant is active right now.
      const imageVariables = {
        ...flags,
        ...getVariablesFromEntity(createPlayerCombatEntity(player, breakthrough, flags)).asRecord(),
      };

      const build: NormalizedBuildSubmission = {
        ...normalizeBuild(
          player,
          displayName || 'Anonymous',
          creds.playerId,
          breakthrough,
          imageVariables,
          flags,
        ),
        playerId: creds.playerId,
        ...((combatModifiers.gracePeriodRounds !== undefined &&
          combatModifiers.gracePeriodRounds > 0) ||
        combatModifiers.schoolVow ||
        combatModifiers.disableItems ||
        combatModifiers.disableDroplets ||
        combatModifiers.shadowSickness
          ? { combatModifiers }
          : {}),
      };

      let customImagesData: Record<string, string> | undefined;

      if (build.customImages) {
        if (!window.customImagesAPI)
          throw new Error(t('Custom image service unavailable. Restart the app and try again.'));
        const slots: Record<string, string> = {};
        for (const [slot, filename] of Object.entries(build.customImages)) {
          if (filename) slots[slot] = filename;
        }
        if (Object.keys(slots).length > 0) {
          const loaded = await window.customImagesAPI.readForSubmission(slots);
          if (Object.keys(loaded).length === 0)
            throw new Error(t('Could not read your custom images. Try re-uploading them.'));
          customImagesData = loaded;
        }
      }

      if (!customImagesData) {
        const sex = (player.sex ?? 'male') as Sex;
        const builtInCount = sex === 'male' ? MALE_BUILT_IN_COUNT : FEMALE_BUILT_IN_COUNT;
        const idx = build.imageIndex;
        const shouldSerializeModImage =
          build.imageId?.startsWith('mod:') ||
          (build.imageId === undefined && idx !== undefined && idx >= builtInCount);
        if (shouldSerializeModImage) {
          const pack = getActivePlayerPosePack(
            sex,
            idx,
            undefined,
            undefined,
            {},
            undefined,
            build.imageId,
          );
          const urlMap: Record<string, string> = {
            idle: pack.idle,
            hit: pack.hit,
            support: pack.support,
            defensive: pack.defensive,
            utility: pack.utility,
            offensive: pack.offensive,
            aggressive: pack.aggressive,
          };
          const encoded: Record<string, string> = {};
          await Promise.all(
            Object.entries(urlMap).map(async ([slot, url]) => {
              const b64 = await urlToBase64(url);
              if (b64) encoded[slot] = b64;
            }),
          );
          if (Object.keys(encoded).length > 0) customImagesData = encoded;
        }
      }

      // Re-encode the full-resolution images to compact WebP before upload so a
      // large source file cannot blow the submission payload or the server limit.
      if (customImagesData) {
        customImagesData = await compressSubmissionImages(customImagesData);
      }

      // Companion figment images follow the exact same read/compress flow as
      // the player's own, through the same local customimg:// storage.
      let lifeformCustomImagesData: Record<string, string> | undefined;

      if (build.lifeform?.customImages) {
        if (!window.customImagesAPI)
          throw new Error(t('Custom image service unavailable. Restart the app and try again.'));
        const slots: Record<string, string> = {};
        for (const [slot, filename] of Object.entries(build.lifeform.customImages)) {
          if (filename) slots[slot] = filename;
        }
        if (Object.keys(slots).length > 0) {
          const loaded = await window.customImagesAPI.readForSubmission(slots);
          if (Object.keys(loaded).length === 0)
            throw new Error(
              t('Could not read your companion custom images. Try re-uploading them.'),
            );
          lifeformCustomImagesData = await compressSubmissionImages(loaded);
        }
      }

      const buildId = await submitBuild(
        build,
        creds.authToken,
        creds.authProvider,
        customImagesData,
        lifeformCustomImagesData,
      );
      if (buildId) {
        addMetric('challengeSealsPosted/' + build.realm);
        const ownEntry: ServerRosterEntry = {
          id: buildId,
          displayName: build.displayName,
          realm: build.realm,
          realmProgress: build.realmProgress,
          knownTechniques: build.knownTechniques,
          currentStyle: build.currentStyle,
          equipment: build.equipment,
          ...(build.sex !== undefined && { sex: build.sex }),
          ...(build.imageId !== undefined && { imageId: build.imageId }),
          ...(build.imageIndex !== undefined && { imageIndex: build.imageIndex }),
          background: build.background,
          breakthrough: build.breakthrough,
          physicalStatRelativeRatios: build.physicalStatRelativeRatios,
          battlesense: build.battlesense,
          ...(build.destiny !== undefined && { destiny: build.destiny }),
          ...(build.consumedStatPills !== undefined && {
            consumedStatPills: build.consumedStatPills,
          }),
          ...(build.affinities !== undefined && { affinities: build.affinities }),
          ...(build.pillsPerRound !== undefined && { pillsPerRound: build.pillsPerRound }),
          ...(build.qiDroplets !== undefined && { qiDroplets: build.qiDroplets }),
          ...(build.combatModifiers !== undefined && { combatModifiers: build.combatModifiers }),
          ...(build.currentAutoUseLoadout !== undefined && {
            currentAutoUseLoadout: build.currentAutoUseLoadout,
          }),
          playerIdHash: await hashPlayerId(creds.playerId),
          approvedImageHashes: null,
          approvedImageUrls: null,
          ...(build.lifeform && {
            lifeform: {
              primarySpecies: build.lifeform.primarySpecies,
              secondarySpecies: build.lifeform.secondarySpecies,
              ...(build.lifeform.name !== undefined && { name: build.lifeform.name }),
              stances: build.lifeform.stances,
              ...(build.lifeform.currentStyle !== undefined && {
                currentStyle: build.lifeform.currentStyle,
              }),
              ...(build.lifeform.assignedTiers !== undefined && {
                assignedTiers: build.lifeform.assignedTiers,
              }),
              ...(build.lifeform.upgrades !== undefined && { upgrades: build.lifeform.upgrades }),
              approvedImageHashes: null,
              approvedImageUrls: null,
            },
          }),
        };
        dispatch(addSubmittedBuild({ id: buildId, name: displayName || 'Anonymous' }));
        dispatch(setFlag({ flag: 'patreon_build_submitted', value: submittedBuilds.length + 1 }));
        setShowPinForm(false);
        showToast(t('Seal posted.'));
        const cache = await readCache();
        const base = getEffectiveBase(cache);
        mergeEntries(base.entries, [ownEntry]);
        await writeCache({ entries: base.entries, lastFetchedAt: base.lastFetchedAt });
        applyEntries(base.entries);
        setFetching(true);
        void applyDelta(new Date(Date.now() - 60_000).toISOString(), ownEntry).then(() =>
          setFetching(false),
        );
      } else {
        setSubmitError(t('The server did not confirm the seal. Try again.'));
      }
    } catch (error) {
      if (error instanceof BuildRateLimitError) {
        setSubmitError(rateLimitMessage(error));
      } else if (error instanceof TypeError) {
        // fetch() rejects with a TypeError when the request never reaches the server.
        setSubmitError(t('Could not reach the server. Check your connection and try again.'));
      } else if (error instanceof Error && error.message) {
        setSubmitError(error.message);
      } else {
        setSubmitError(t('Submission failed. Try again.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (buildId: string) => {
    if (withdrawing) return;
    setWithdrawing(buildId);
    try {
      const creds = await getAuthCredentials();
      if (!creds) return;
      await deleteBuild(buildId, creds.playerId, creds.authToken, creds.authProvider);
      dispatch(removeSubmittedBuild(buildId));
      dispatch(
        setFlag({
          flag: 'patreon_build_submitted',
          value: Math.max(0, submittedBuilds.length - 1),
        }),
      );
      showToast(t('Seal withdrawn.'));
      void applyDelta(new Date(Date.now() - 60_000).toISOString());
      void fetchBuildRecords().then((records) => {
        if (records) setBuildRecords(records);
      });
    } catch (err) {
      console.warn('[ChallengeBoard] Failed to withdraw build:', err);
      showToast(
        err instanceof BuildRateLimitError
          ? rateLimitMessage(err)
          : t('Withdrawal failed. Try again.'),
      );
    } finally {
      setWithdrawing(null);
      setSelectedEnemy(null);
    }
  };

  const presentRealms = realms.filter((r) => roster.some((e) => e.realm === r));
  const realmGroups = [...presentRealms]
    .reverse()
    .map((r) => ({ realm: r, enemies: roster.filter((e) => e.realm === r) }));

  const selectedEntryId = selectedEnemy?.name.replace('challenger_', '') ?? '';
  const selectedIsOwn = selectedEnemy !== null ? isOwnEntry(selectedEnemy) : false;
  const selectedRosterEntry = rosterEntries.find((entry) => entry.id === selectedEntryId);

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
      <BackgroundImage image={background} screenEffect="dust" />
      <GameDialog
        id="challengeBoard"
        onClose={() => {
          playSfx('Cancel');
          dispatch(navigate('location'));
        }}
        closeSfx="Cancel"
        title={t('Supporter Challenge Board')}
        removePad
      >
        <GameFlowBinding
          flow={() =>
            choiceFlow(
              'inspect_challenge',
              selectedEnemy?.name ?? '',
              roster.map((enemy, index) => ({
                id: String(index),
                label:
                  (enemy.displayName ? t(enemy.displayName) : enemy.name) +
                  ' (' +
                  enemy.realm +
                  ')',
                select: () => setSelectedEnemy(enemy),
              })),
            )
          }
        />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
          }}
        >
          {/* ── Roster ── */}
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                zIndex: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
              }}
            >
              {fetching && roster.length === 0 ? (
                <Box sx={{ py: 8, textAlign: 'center', opacity: 0.5 }}>
                  <Typography
                    sx={{
                      fontFamily: 'fancyFont',
                      fontSize: '100%',
                    }}
                  >
                    {t('Reading the board...')}
                  </Typography>
                </Box>
              ) : roster.length === 0 ? (
                <Box sx={{ py: 8, textAlign: 'center', opacity: 0.5 }}>
                  <Typography
                    sx={{
                      fontFamily: 'fancyFont',
                      fontSize: '100%',
                    }}
                  >
                    {t('No seals posted.')}
                  </Typography>
                </Box>
              ) : (
                realmGroups.map(({ realm, enemies }) => (
                  <Box key={realm}>
                    <Box
                      sx={{
                        pt: 2,
                      }}
                    >
                      <RealmGroupHeader realm={realm as Realm} />
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        pb: 1,
                      }}
                    >
                      {enemies.map((enemy) => (
                        <ChallengerCard
                          key={enemy.name}
                          enemy={enemy}
                          beaten={!!flags[`cb_beaten_${enemy.name}`]}
                          isOwn={isOwnEntry(enemy)}
                          record={buildRecords[enemy.name.replace('challenger_', '')]}
                          combatModifiers={
                            rosterEntries.find(
                              (e) => e.id === enemy.name.replace('challenger_', ''),
                            )?.combatModifiers
                          }
                          onClick={() => setSelectedEnemy(enemy)}
                        />
                      ))}
                    </Box>
                  </Box>
                ))
              )}

              {fetching && roster.length > 0 && (
                <Box sx={{ py: 2, textAlign: 'center', opacity: 0.45 }}>
                  <Typography
                    sx={{
                      fontFamily: 'fancyFont',
                      fontSize: '100%',
                    }}
                  >
                    {t('Checking for new challengers...')}
                  </Typography>
                </Box>
              )}

              <Box sx={{ flexShrink: 0, height: 16 }} />
            </Box>
          </Box>

          {/* ── Post Your Seal ── */}
          <Box
            sx={{
              borderTop: '1px solid rgba(180,130,40,0.3)',
              flexShrink: 0,
              px: 3,
              pt: 2,
              pb: 2.5,
            }}
          >
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '105%',
                color: 'goldenrod',
                mb: 1.5,
              }}
            >
              {t('Post Your Seal')}
            </Typography>

            {!isPatreonBuild ? (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  border: '1px solid rgba(247,103,84,0.3)',
                  background: 'rgba(247,103,84,0.06)',
                  px: 2,
                  py: 1.5,
                }}
              >
                <Box
                  component="img"
                  src={patreonMark}
                  sx={{ width: 40, height: 40, flexShrink: 0 }}
                />
                <Box>
                  <Typography
                    sx={{
                      fontSize: '105%',
                      fontFamily: 'fancyFont',
                      mb: '3px',
                      color: 'rgba(247,150,120,0.95)',
                    }}
                  >
                    {t('Patreon Exclusive')}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '100%',
                      opacity: 0.55,
                      lineHeight: 1.45,
                    }}
                  >
                    {t('Pin your build as a standing challenge for other players to face.')}
                  </Typography>
                </Box>
              </Box>
            ) : submittedBuilds.length >= MAX_SUBMITTED_BUILDS ? (
              <Typography
                sx={{
                  fontSize: '100%',
                  opacity: 0.6,
                }}
              >
                {t(
                  'You have {count} [[{count} | 1 : seal | seals]] posted — the maximum allowed.',
                  { count: submittedBuilds.length },
                )}
              </Typography>
            ) : (
              <GameButton onClick={() => setShowPinForm(true)}>
                {t('Pin Your Challenge')}
              </GameButton>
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
          pointerEvents: 'none',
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

      {showPinForm && (
        <PostSealDialog
          displayName={displayName}
          onDisplayNameChange={setDisplayName}
          combatModifiers={combatModifiers}
          onCombatModifiersChange={setCombatModifiers}
          submitting={submitting}
          submitError={submitError}
          submittedCount={submittedBuilds.length}
          onClose={() => {
            setShowPinForm(false);
            setSubmitError(null);
          }}
          onSubmit={() => void handleSubmit()}
        />
      )}

      {toast !== null && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 32,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(10,8,4,0.92)',
            border: '1px solid rgba(180,130,40,0.4)',
            px: 3,
            py: 1.25,
            pointerEvents: 'none',
            zIndex: 9999,
          }}
        >
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '100%',
              color: 'goldenrod',
            }}
          >
            {toast}
          </Typography>
        </Box>
      )}

      {selectedEnemy !== null && (
        <ChallengerDetail
          enemy={selectedEnemy}
          beaten={!!flags[`cb_beaten_${selectedEnemy.name}`]}
          isOwn={selectedIsOwn}
          buildId={selectedIsOwn ? selectedEntryId : undefined}
          record={buildRecords[selectedEntryId]}
          combatModifiers={rosterEntries.find((e) => e.id === selectedEntryId)?.combatModifiers}
          withdrawing={withdrawing}
          rosterEntry={selectedRosterEntry}
          getStanceCombatEntity={() =>
            selectedRosterEntry
              ? createChallengerCombatEntity(selectedRosterEntry, flags)
              : createEnemyCombatEntity(selectedEnemy, flags)
          }
          onChallenge={() => handleChallenge(selectedEnemy)}
          onWithdraw={(id) => void handleWithdraw(id)}
          onClose={() => setSelectedEnemy(null)}
        />
      )}
    </Box>
  );
};
