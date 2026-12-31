import React, { PropsWithChildren, useCallback, useEffect, useMemo, useRef } from 'react';
import { SfxManagerContext, SfxManagerContextProps } from './AudioManagerContext';
import { soundEffectMap } from '../../data/audio/soundEffects';
import type { SoundEffectName } from '../../types/audio';
import type { CancelSound, SfxPlaybackOptions, SfxSequenceEntry } from '../../types/combatAudio';
import { SfxMixer } from './SfxMixer';
import { combatMix } from '../../data/audio/combatMix';

interface SfxManagerProps {
  fxVolume: number;
}
interface SfxPool {
  buffer: AudioBuffer;
  lastUsed: number;
  isPersistent: boolean;
}

// Cache pending decodes too. Simultaneous emitters must not fetch and decode the same clip twice.
const audioCache = new Map<string, Promise<AudioBuffer>>();
const PRELOAD_SOUNDS: SoundEffectName[] = [
  'Hover',
  'Select',
  'Confirm',
  'Cancel',
  'ChangeTab',
  'Hit',
];
const UNLOAD_TIMEOUT = 60 * 1000;

const SfxManager: React.FC<PropsWithChildren<SfxManagerProps>> = ({ fxVolume, children }) => {
  const fxVolumeRef = useRef(fxVolume);
  fxVolumeRef.current = fxVolume;
  const audioContextRef = useRef<AudioContext | null>(null);
  const mixerRef = useRef<SfxMixer | null>(null);
  const sfxPoolsRef = useRef(new Map<string, SfxPool>());
  const pendingPreloadRef = useRef(new Set<string>());
  const contextWaiters = useRef(new Set<() => void>());
  const retainedFiles = useRef(new Map<string, number>());
  const combatGeneration = useRef(0);
  const playedCues = useRef(new Map<string, symbol>());

  const stopCombatSfx = useCallback(() => {
    combatGeneration.current++;
    playedCues.current.clear();
    mixerRef.current?.stopCombat();
  }, []);

  const loadSfx = useCallback((file: string): Promise<AudioBuffer> => {
    const context = audioContextRef.current;
    if (!context) return Promise.reject(new Error('AudioContext not initialized'));
    const cached = audioCache.get(file);
    if (cached) return cached;
    const pending = fetch(file)
      .then((response) => {
        if (!response.ok) throw new Error(`Sound could not load: ${file}`);
        return response.arrayBuffer();
      })
      .then((bytes) => context.decodeAudioData(bytes));
    audioCache.set(file, pending);
    void pending.catch(() => {
      if (audioCache.get(file) === pending) audioCache.delete(file);
    });
    return pending;
  }, []);

  const getSfxPool = useCallback(
    async (file: string): Promise<SfxPool> => {
      const context = audioContextRef.current;
      let pool = sfxPoolsRef.current.get(file);
      if (!pool) {
        pool = {
          buffer: await loadSfx(file),
          lastUsed: Date.now(),
          isPersistent: PRELOAD_SOUNDS.some((name) => soundEffectMap[name].file === file),
        };
        if (context === audioContextRef.current) sfxPoolsRef.current.set(file, pool);
      }
      pool.lastUsed = Date.now();
      return pool;
    },
    [loadSfx],
  );

  const preloadSfx = useCallback(
    (files: readonly string[]) => {
      for (const file of files) pendingPreloadRef.current.add(file);
      if (!audioContextRef.current || fxVolumeRef.current <= 0) return;
      const pending = [...pendingPreloadRef.current];
      pendingPreloadRef.current.clear();
      for (const file of pending)
        void getSfxPool(file).catch((error: unknown) =>
          console.warn('Sound preload failed', error),
        );
    },
    [getSfxPool],
  );

  const prepareSfx = useCallback(
    async (files: readonly string[]): Promise<void> => {
      if (!audioContextRef.current)
        await new Promise<void>((resolve) => contextWaiters.current.add(resolve));
      const pools = await Promise.all(files.map((file) => getSfxPool(file)));
      for (const pool of pools) mixerRef.current?.prepare(pool.buffer);
    },
    [getSfxPool],
  );

  const retainSfx = useCallback((files: readonly string[]): (() => void) => {
    const retained = retainedFiles.current;
    const unique = [...new Set(files)];
    for (const file of unique) retained.set(file, (retained.get(file) ?? 0) + 1);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      for (const file of unique) {
        const count = (retained.get(file) ?? 1) - 1;
        if (count > 0) retained.set(file, count);
        else retained.delete(file);
      }
    };
  }, []);

  useEffect(() => {
    const context = new AudioContext();
    audioContextRef.current = context;
    mixerRef.current = new SfxMixer(context, fxVolumeRef.current, combatMix.duelGain);
    for (const ready of contextWaiters.current) ready();
    contextWaiters.current.clear();
    preloadSfx(PRELOAD_SOUNDS.map((name) => soundEffectMap[name].file));
    const cleanup = setInterval(() => {
      const now = Date.now();
      for (const [file, pool] of sfxPoolsRef.current) {
        if (
          !pool.isPersistent &&
          !retainedFiles.current.has(file) &&
          now - pool.lastUsed > UNLOAD_TIMEOUT
        ) {
          sfxPoolsRef.current.delete(file);
          audioCache.delete(file);
        }
      }
    }, 30000);
    return () => {
      clearInterval(cleanup);
      mixerRef.current?.dispose();
      mixerRef.current = null;
      audioContextRef.current = null;
      sfxPoolsRef.current.clear();
      pendingPreloadRef.current.clear();
      retainedFiles.current.clear();
      audioCache.clear();
      void context.close();
    };
  }, [preloadSfx]);

  useEffect(() => {
    mixerRef.current?.setVolume(fxVolume);
    if (fxVolume > 0) preloadSfx([]);
  }, [fxVolume, preloadSfx]);

  const playSfxSequence = useCallback(
    (sequence: readonly SfxSequenceEntry[], cueKey?: string): CancelSound | undefined => {
      const context = audioContextRef.current;
      const mixer = mixerRef.current;
      const entries = sequence.filter((entry) => entry.volume > 0);
      if (!context || !mixer || fxVolumeRef.current <= 0 || !entries.length) return;
      if (cueKey !== undefined && playedCues.current.has(cueKey)) return;
      const requestedAt = context.currentTime;
      const cue = Symbol('sfx cue');
      const generation = combatGeneration.current;
      const combat = entries.some((entry) => entry.options?.bus === 'combat');
      if (cueKey !== undefined) {
        playedCues.current.set(cueKey, cue);
        // Keep recent completed cues too, so staggered visual copies cannot replay them.
        if (playedCues.current.size > 512) {
          const oldest = playedCues.current.keys().next();
          if (!oldest.done) playedCues.current.delete(oldest.value);
        }
      }
      const mixGroups = new Map<string, symbol>();
      let cancelled = false;
      let firstStart = Infinity;
      const stops: CancelSound[] = [];
      const schedule = (parts: readonly SfxSequenceEntry[], pools: SfxPool[], clock: number) => {
        if (
          cancelled ||
          (combat && generation !== combatGeneration.current) ||
          context !== audioContextRef.current ||
          context.state === 'closed'
        )
          return;
        parts.forEach((entry, index) => {
          const pool = pools[index];
          pool.lastUsed = Date.now();
          const support =
            entry.options?.bus === 'combat' &&
            ['combat:support', 'combat:celestial-rotation'].includes(entry.options.group ?? '');
          const intendedAt =
            clock + (entry.options?.delay ?? 0) + (support ? combatMix.supportLead : 0);
          const at = Math.max(context.currentTime, intendedAt);
          const options = { ...entry.options };
          // Combat recordings share the visual's clock, including cold loads.
          // Join at the elapsed offset instead of replaying a stale attack or decay.
          if ((combat || options.layer === 'tail') && at > intendedAt) {
            const elapsed = at - intendedAt;
            options.offset = (options.offset ?? 0) + elapsed * (options.playbackRate ?? 1);
            if (options.duration !== undefined)
              options.duration = Math.max(
                0,
                options.duration - elapsed * (options.playbackRate ?? 1),
              );
            if (options.contactAt !== undefined)
              options.contactAt =
                elapsed > options.contactAt ? undefined : options.contactAt - elapsed;
            if (options.panTo !== undefined && (options.panDuration ?? 0) > 0) {
              const duration = options.panDuration ?? 0;
              options.pan =
                (options.pan ?? 0) +
                (options.panTo - (options.pan ?? 0)) * Math.min(1, elapsed / duration);
              options.panDuration = Math.max(0, duration - elapsed);
            }
          }
          const group = entry.options?.mixGroup;
          let mixCue = cue;
          if (group !== undefined) {
            mixCue = mixGroups.get(group) ?? Symbol(group);
            mixGroups.set(group, mixCue);
          }
          const stop = mixer.play(
            pool.buffer,
            entry.volume,
            entry.randomiseRate ?? false,
            options,
            at,
            entry.file,
            mixCue,
            cue,
          );
          if (stop) {
            stops.push(stop);
            if (options.layer !== 'tail') firstStart = Math.min(firstStart, at);
          }
        });
      };
      const batches = new Map<string | undefined, SfxSequenceEntry[]>();
      for (const entry of entries) {
        const key = entry.options?.mixGroup;
        const parts = batches.get(key) ?? [];
        parts.push(entry);
        batches.set(key, parts);
      }
      const ready = context.state === 'suspended' ? context.resume() : Promise.resolve();
      for (const parts of batches.values()) {
        const bodies = parts.filter((entry) => entry.options?.layer !== 'tail');
        const tails = parts.filter((entry) => entry.options?.layer === 'tail');
        const begin = (pools: SfxPool[]) => {
          if (
            cancelled ||
            (combat && generation !== combatGeneration.current) ||
            context !== audioContextRef.current
          )
            return;
          // UI sounds may wait for a cold load. Combat keeps the original cue
          // clock so its independent recordings cannot drift away from contact.
          const firstDelay = bodies.length
            ? Math.min(...bodies.map((entry) => entry.options?.delay ?? 0))
            : 0;
          const clock = combat
            ? requestedAt
            : Math.max(requestedAt, context.currentTime - firstDelay);
          schedule(bodies, pools, clock);
          for (const tail of tails) {
            const cached = sfxPoolsRef.current.get(tail.file);
            if (cached) schedule([tail], [cached], clock);
            else
              void getSfxPool(tail.file)
                .then((pool) => schedule([tail], [pool], clock))
                .catch((error: unknown) => console.warn('Sound tail playback failed', error));
          }
        };
        const loaded = bodies.map((entry) => sfxPoolsRef.current.get(entry.file));
        if (
          loaded.every((pool): pool is SfxPool => pool !== undefined) &&
          context.state === 'running'
        ) {
          begin(loaded);
        } else {
          void Promise.all([Promise.all(bodies.map((entry) => getSfxPool(entry.file))), ready])
            .then(([pools]) => begin(pools))
            .catch((error: unknown) => console.warn('Sound playback failed', error));
        }
      }
      return (finishActive = false) => {
        // Only an audible cue owns its queued contact and decay. Pending cues
        // must not begin after their last visual has disappeared.
        if (finishActive && firstStart <= context.currentTime) return;
        cancelled = true;
        if (cueKey !== undefined && playedCues.current.get(cueKey) === cue)
          playedCues.current.delete(cueKey);
        for (const stop of stops) stop();
      };
    },
    [getSfxPool],
  );

  const playSfx = useCallback(
    (file: string, randomiseRate: boolean, volume: number, options?: SfxPlaybackOptions) =>
      playSfxSequence([{ file, randomiseRate, volume, options }]),
    [playSfxSequence],
  );

  const contextValue = useMemo<SfxManagerContextProps>(
    () => ({ playSfx, playSfxSequence, preloadSfx, prepareSfx, retainSfx, stopCombatSfx }),
    [playSfx, playSfxSequence, preloadSfx, prepareSfx, retainSfx, stopCombatSfx],
  );
  return <SfxManagerContext.Provider value={contextValue}>{children}</SfxManagerContext.Provider>;
};

export default React.memo(SfxManager);
