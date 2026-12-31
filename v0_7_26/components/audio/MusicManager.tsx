import React, { PropsWithChildren, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Prando from 'prando';
import { BgmOptions, MusicManagerContext, MusicManagerContextProps } from './AudioManagerContext';
import { getAudioLoopEnd } from './getAudioLoopEnd';

interface MusicManagerProps {
  bgmVolume: number;
  ambienceVolume: number;
}

interface MusicSet {
  tracks: string[];
  currentTrack: number;
  shuffleLoop: boolean;
  preferredTrack: string | undefined;
  nextTrack: number | undefined;
}

interface AudioTrack {
  url: string;
  sourceNode: AudioBufferSourceNode;
  gainNode: GainNode;
  buffer: AudioBuffer;
  startTime: number;
  pausedAt: number | null;
  stopTimer: ReturnType<typeof setTimeout> | null;
  preloadTimer: ReturnType<typeof setTimeout> | null;
  transitionTimer: ReturnType<typeof setTimeout> | null;
  released: boolean;
}

const fadeDuration = 2;
const transitionLeadTime = 0.25;
const rng = new Prando();
const audioUnloadTimeout = 60 * 1000;

interface CachedAudio {
  buffer: AudioBuffer;
  lastUsed: number;
}

// Keep recently used decoded tracks long enough for normal screen and location
// changes to reuse them. Large ambience files can occupy hundreds of MiB once
// decoded, so immediately evicting and decoding them again creates severe
// allocation churn even when the player is only travelling back and forth.
const audioCache = new Map<string, CachedAudio>();
const pendingAudioLoads = new Map<string, Promise<AudioBuffer>>();

const MusicManager: React.FC<PropsWithChildren<MusicManagerProps>> = ({
  bgmVolume,
  ambienceVolume,
  children,
}) => {
  const audioContext = useRef<AudioContext | null>(null);
  const [bgm, setBgm] = useState<MusicSet | undefined>(undefined);
  const [bgmOverride, setBgmOverride] = useState<MusicSet | undefined>(undefined);
  const [ambience, setAmbience] = useState<MusicSet | undefined>(undefined);
  const [ambienceOverlay, setAmbienceOverlay] = useState<MusicSet | undefined>(undefined);

  const currentBgm = useRef<AudioTrack | null>(null);
  const currentBgmOverride = useRef<AudioTrack | null>(null);
  const currentAmbience = useRef<AudioTrack | null>(null);
  // The overlay bed runs on its own track rather than replacing the ambience one, so both
  // sound at once and the overlay survives the screen changes that swap the ambience under it.
  const currentAmbienceOverlay = useRef<AudioTrack | null>(null);
  const bgmRequestId = useRef(0);
  const bgmOverrideRequestId = useRef(0);
  const ambienceRequestId = useRef(0);
  const ambienceOverlayRequestId = useRef(0);

  // Latest volumes, read at the moment a track is actually created. Track
  // creation is async (it awaits the audio load), so a track can be born after
  // the volume has changed underneath it, e.g. when music is ducked while its
  // buffer is still loading. Reading the closure argument would start that track
  // at the stale pre-change volume with nothing to correct it; the refs keep it
  // in sync with the current volume instead.
  const bgmVolumeRef = useRef(bgmVolume);
  const ambienceVolumeRef = useRef(ambienceVolume);
  useEffect(() => {
    bgmVolumeRef.current = bgmVolume;
  }, [bgmVolume]);
  useEffect(() => {
    ambienceVolumeRef.current = ambienceVolume;
  }, [ambienceVolume]);

  const loadAudio = useCallback(async (url: string): Promise<AudioBuffer> => {
    const cached = audioCache.get(url);
    if (cached) {
      cached.lastUsed = Date.now();
      return cached.buffer;
    }

    const pending = pendingAudioLoads.get(url);
    if (pending) {
      return pending;
    }

    const load = (async () => {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await audioContext.current!.decodeAudioData(arrayBuffer);

      audioCache.set(url, { buffer: audioBuffer, lastUsed: Date.now() });
      return audioBuffer;
    })();
    pendingAudioLoads.set(url, load);

    try {
      return await load;
    } finally {
      pendingAudioLoads.delete(url);
    }
  }, []);

  const cleanupUnusedAudio = useCallback(() => {
    // Check which tracks are currently playing
    const currentlyPlaying = new Set<string>();

    // Store URLs of currently playing tracks
    const currentUrls: string[] = [];
    if (bgm) {
      currentUrls.push(bgm.tracks[bgm.currentTrack]);
    }
    if (bgmOverride) {
      currentUrls.push(bgmOverride.tracks[bgmOverride.currentTrack]);
    }
    if (ambience) {
      currentUrls.push(ambience.tracks[ambience.currentTrack]);
    }
    if (ambienceOverlay) {
      currentUrls.push(ambienceOverlay.tracks[ambienceOverlay.currentTrack]);
    }

    currentUrls.forEach((url) => currentlyPlaying.add(url));

    // Remove all cached audio that isn't currently playing
    const urlsToRemove: string[] = [];
    const now = Date.now();
    for (const [url, cached] of audioCache) {
      if (!currentlyPlaying.has(url) && now - cached.lastUsed >= audioUnloadTimeout) {
        urlsToRemove.push(url);
      }
    }

    for (const url of urlsToRemove) {
      audioCache.delete(url);
    }

    if (urlsToRemove.length > 0) {
      console.log(`Unloaded ${urlsToRemove.length} unused music files`);
    }
  }, [bgm, bgmOverride, ambience, ambienceOverlay]);

  useEffect(() => {
    audioContext.current = new (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    )();

    return () => {
      audioContext.current?.close();
      audioCache.clear();
    };
  }, []);

  const getNextTrack = (musicSet: MusicSet): number => {
    const current = musicSet.tracks[musicSet.currentTrack];
    const candidates = musicSet.tracks
      .map((track, index) => ({ track, index }))
      .filter(({ track }) => track !== current);

    if (candidates.length === 0) return musicSet.currentTrack;

    const weightedCandidates = candidates.flatMap(({ track, index }) =>
      track === musicSet.preferredTrack ? [index, index, index, index, index] : [index],
    );
    return weightedCandidates[rng.nextInt(0, weightedCandidates.length - 1)];
  };

  const createMusicSet = (tracks: string[], options: BgmOptions = {}): MusicSet => {
    const currentTrack = options.preferredTrack
      ? Math.max(0, tracks.indexOf(options.preferredTrack))
      : rng.nextInt(0, tracks.length - 1);
    const musicSet: MusicSet = {
      tracks,
      currentTrack,
      shuffleLoop: (options.shuffleLoop ?? false) && tracks.length > 1,
      preferredTrack: options.preferredTrack,
      nextTrack: undefined,
    };
    return musicSet.shuffleLoop ? { ...musicSet, nextTrack: getNextTrack(musicSet) } : musicSet;
  };

  const advanceBgm = useCallback(() => {
    setBgm((current) => {
      if (!current?.shuffleLoop) return current;
      const nextTrack = current.nextTrack ?? getNextTrack(current);
      const nextMusicSet = { ...current, currentTrack: nextTrack, nextTrack: undefined };
      return { ...nextMusicSet, nextTrack: getNextTrack(nextMusicSet) };
    });
  }, []);

  const advanceBgmOverride = useCallback(() => {
    setBgmOverride((current) => {
      if (!current?.shuffleLoop) return current;
      const nextTrack = current.nextTrack ?? getNextTrack(current);
      const nextMusicSet = { ...current, currentTrack: nextTrack, nextTrack: undefined };
      return { ...nextMusicSet, nextTrack: getNextTrack(nextMusicSet) };
    });
  }, []);

  const createAudioTrack = (
    url: string,
    buffer: AudioBuffer,
    volume: number,
    startTime: number = 0,
    onEnded?: () => void,
    preloadNext?: () => void,
  ): AudioTrack => {
    const sourceNode = audioContext.current!.createBufferSource();
    sourceNode.buffer = buffer;
    const transitionsAtEnd = onEnded !== undefined;
    sourceNode.loop = !transitionsAtEnd;
    sourceNode.loopEnd = getAudioLoopEnd(buffer);

    const gainNode = audioContext.current!.createGain();
    gainNode.gain.setValueAtTime(0, audioContext.current!.currentTime);

    sourceNode.connect(gainNode);
    gainNode.connect(audioContext.current!.destination);

    sourceNode.start(0, startTime);
    sourceNode.onended = onEnded ?? null;
    gainNode.gain.linearRampToValueAtTime(volume, audioContext.current!.currentTime + fadeDuration);

    const track: AudioTrack = {
      url,
      sourceNode,
      gainNode,
      buffer,
      startTime: audioContext.current!.currentTime - startTime,
      pausedAt: null,
      stopTimer: null,
      preloadTimer: null,
      transitionTimer: null,
      released: false,
    };

    if (transitionsAtEnd) {
      const preloadDelay = Math.max(0, buffer.duration - startTime - 30) * 1000;
      track.preloadTimer = setTimeout(() => {
        track.preloadTimer = null;
        if (!track.released) preloadNext?.();
      }, preloadDelay);
      // Start slightly early to leave time for the state update and cached
      // buffer handoff before the source reaches its natural endpoint.
      const transitionDelay =
        Math.max(0, buffer.duration - startTime - fadeDuration - transitionLeadTime) * 1000;
      track.transitionTimer = setTimeout(() => {
        track.transitionTimer = null;
        if (!track.released) {
          // The scheduled transition owns playlist advancement. Clear the
          // end fallback first so a slow load cannot advance twice.
          track.sourceNode.onended = null;
          onEnded();
        }
      }, transitionDelay);
    }

    return track;
  };

  const releaseAudioTrack = (track: AudioTrack) => {
    if (track.released) return;

    track.released = true;
    track.sourceNode.onended = null;
    if (track.preloadTimer) {
      clearTimeout(track.preloadTimer);
      track.preloadTimer = null;
    }
    if (track.transitionTimer) {
      clearTimeout(track.transitionTimer);
      track.transitionTimer = null;
    }
    if (track.stopTimer) {
      clearTimeout(track.stopTimer);
      track.stopTimer = null;
    }
    try {
      track.sourceNode.stop();
    } catch (error) {
      if (!(error instanceof DOMException)) {
        throw error;
      }
    }
    track.sourceNode.disconnect();
    track.gainNode.disconnect();
    track.sourceNode.buffer = null;
  };

  const fadeOutAndStop = (track: AudioTrack) => {
    track.sourceNode.onended = null;
    if (track.preloadTimer) {
      clearTimeout(track.preloadTimer);
      track.preloadTimer = null;
    }
    if (track.transitionTimer) {
      clearTimeout(track.transitionTimer);
      track.transitionTimer = null;
    }
    const { gainNode } = track;
    const now = audioContext.current!.currentTime;
    const currentVolume = gainNode.gain.value;
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setValueAtTime(currentVolume, now);
    gainNode.gain.linearRampToValueAtTime(0, now + fadeDuration);
    track.stopTimer = setTimeout(() => releaseAudioTrack(track), fadeDuration * 1000);
  };

  const pauseTrack = (track: AudioTrack) => {
    if (track) {
      const elapsed = audioContext.current!.currentTime - track.startTime;
      track.pausedAt = elapsed % track.sourceNode.loopEnd;
      fadeOutAndStop(track);
    }
  };

  const resumeTrack = (
    track: AudioTrack,
    volume: number,
    onEnded?: () => void,
    preloadNext?: () => void,
  ) => {
    if (track && track.pausedAt !== null) {
      const newTrack = createAudioTrack(
        track.url,
        track.buffer,
        volume,
        track.pausedAt,
        onEnded,
        preloadNext,
      );
      releaseAudioTrack(track);
      return newTrack;
    }
    return track;
  };

  const crossfadeAudio = async (
    audioFile: MusicSet | undefined,
    ref: React.MutableRefObject<AudioTrack | null>,
    getVolume: () => number,
    requestIdRef: React.MutableRefObject<number>,
    advanceTrack?: () => void,
  ) => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    let buffer: AudioBuffer | undefined = undefined;
    if (audioFile) {
      buffer = await loadAudio(audioFile.tracks[audioFile.currentTrack]);
    }

    if (requestId !== requestIdRef.current) return;

    if (ref.current) {
      fadeOutAndStop(ref.current);
      ref.current = null;
    }

    if (buffer && audioFile) {
      // Read the volume now, after the (possibly slow) load, so a track created
      // while the volume changed comes in at the current level.
      const nextTrack =
        audioFile?.shuffleLoop && audioFile.nextTrack !== undefined
          ? audioFile.tracks[audioFile.nextTrack]
          : undefined;
      ref.current = createAudioTrack(
        audioFile.tracks[audioFile.currentTrack],
        buffer,
        getVolume(),
        0,
        audioFile?.shuffleLoop ? advanceTrack : undefined,
        nextTrack ? () => void loadAudio(nextTrack) : undefined,
      );
    }
  };

  const beginOverrideBgmAudio = async () => {
    const requestId = bgmOverrideRequestId.current + 1;
    bgmOverrideRequestId.current = requestId;
    let buffer: AudioBuffer | undefined = undefined;
    if (bgmOverride) {
      buffer = await loadAudio(bgmOverride.tracks[bgmOverride.currentTrack]);
    }

    if (requestId !== bgmOverrideRequestId.current) return;

    if (currentBgm.current) {
      pauseTrack(currentBgm.current);
    }

    if (buffer && bgmOverride) {
      const nextTrack =
        bgmOverride?.shuffleLoop && bgmOverride.nextTrack !== undefined
          ? bgmOverride.tracks[bgmOverride.nextTrack]
          : undefined;
      currentBgmOverride.current = createAudioTrack(
        bgmOverride.tracks[bgmOverride.currentTrack],
        buffer,
        bgmVolumeRef.current,
        0,
        bgmOverride?.shuffleLoop ? advanceBgmOverride : undefined,
        nextTrack ? () => void loadAudio(nextTrack) : undefined,
      );
    }
  };

  const removeOverrideBgmAudio = () => {
    bgmOverrideRequestId.current += 1;
    if (currentBgmOverride.current) {
      fadeOutAndStop(currentBgmOverride.current);
      currentBgmOverride.current = null;
    }

    if (currentBgm.current) {
      // ShuffleLoop tracks need advanceBgm; non-shuffleLoop tracks must keep looping (issue #10771).
      const onEnded = bgm?.shuffleLoop ? advanceBgm : undefined;
      const nextTrack =
        bgm?.shuffleLoop && bgm.nextTrack !== undefined ? bgm.tracks[bgm.nextTrack] : undefined;
      currentBgm.current = resumeTrack(
        currentBgm.current,
        bgmVolumeRef.current,
        onEnded,
        nextTrack ? () => void loadAudio(nextTrack) : undefined,
      );
    }
  };

  // Ramp a gain node to a new target, cancelling any automation still scheduled
  // on it first. Track creation schedules a 1s linear fade-in; without clearing
  // it, a later setTargetAtTime (e.g. ducking the music right after it starts)
  // would be overridden when that fade-in ramp fires, snapping the volume back
  // up. Holding the current value before the new ramp avoids that conflict.
  const rampGain = (gainNode: GainNode, target: number) => {
    const now = audioContext.current!.currentTime;
    const current = gainNode.gain.value;
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setValueAtTime(current, now);
    gainNode.gain.setTargetAtTime(target, now, 0.1);
  };

  useEffect(() => {
    if (currentBgm.current) {
      rampGain(currentBgm.current.gainNode, bgmVolume);
    }
    if (currentBgmOverride.current) {
      rampGain(currentBgmOverride.current.gainNode, bgmVolume);
    }
  }, [bgmVolume]);

  useEffect(() => {
    if (currentAmbience.current) {
      rampGain(currentAmbience.current.gainNode, ambienceVolume);
    }
    if (currentAmbienceOverlay.current) {
      rampGain(currentAmbienceOverlay.current.gainNode, ambienceVolume);
    }
  }, [ambienceVolume]);

  useEffect(() => {
    if (bgmOverride && currentBgmOverride.current) {
      crossfadeAudio(
        bgmOverride,
        currentBgmOverride,
        () => bgmVolumeRef.current,
        bgmOverrideRequestId,
        advanceBgmOverride,
      );
    } else if (bgmOverride && !currentBgmOverride.current) {
      beginOverrideBgmAudio();
    } else if (currentBgmOverride.current) {
      removeOverrideBgmAudio();
    } else {
      crossfadeAudio(bgm, currentBgm, () => bgmVolumeRef.current, bgmRequestId, advanceBgm);
    }
  }, [
    advanceBgm,
    advanceBgmOverride,
    bgm?.tracks.join(','),
    bgm?.currentTrack,
    bgmOverride?.tracks.join(','),
    bgmOverride?.currentTrack,
  ]);

  useEffect(() => {
    crossfadeAudio(ambience, currentAmbience, () => ambienceVolumeRef.current, ambienceRequestId);
  }, [ambience?.tracks.join(','), ambience?.currentTrack]);

  useEffect(() => {
    crossfadeAudio(
      ambienceOverlay,
      currentAmbienceOverlay,
      () => ambienceVolumeRef.current,
      ambienceOverlayRequestId,
    );
  }, [ambienceOverlay?.tracks.join(','), ambienceOverlay?.currentTrack]);

  // Clean up unused audio whenever tracks change
  useEffect(() => {
    // Small delay to ensure new audio is loaded before cleanup
    const timer = setTimeout(() => {
      cleanupUnusedAudio();
    }, 100);
    return () => clearTimeout(timer);
  }, [bgm, bgmOverride, ambience, cleanupUnusedAudio]);

  const contextValue = useMemo<MusicManagerContextProps>(
    () => ({
      getBgmPosition: (url: string) => {
        const track = currentBgmOverride.current ?? currentBgm.current;
        const context = audioContext.current;
        if (!context || !track || track.url !== url || track.released || track.pausedAt !== null) {
          return undefined;
        }
        const elapsed = context.currentTime - track.startTime;
        return track.sourceNode.loop ? elapsed % track.sourceNode.loopEnd : elapsed;
      },
      setBgm: (tracks: string[], options?: BgmOptions) => {
        setBgm((current) => {
          const nextShuffleLoop = options?.shuffleLoop ?? false;
          const nextPreferredTrack = options?.preferredTrack;
          if (
            current &&
            current.tracks.join(',') === tracks.join(',') &&
            current.shuffleLoop === nextShuffleLoop &&
            current.preferredTrack === nextPreferredTrack
          ) {
            return current;
          }
          return tracks.length > 0 ? createMusicSet(tracks, options) : undefined;
        });
      },
      setBgmOverride: (tracks: string[] | undefined, options?: BgmOptions) => {
        setBgmOverride((current) => {
          const nextShuffleLoop = (options?.shuffleLoop ?? false) && (tracks?.length ?? 0) > 1;
          if (
            current &&
            current.tracks.join(',') === tracks?.join(',') &&
            current.shuffleLoop === nextShuffleLoop
          ) {
            return current;
          }
          return tracks?.length ? createMusicSet(tracks, options) : undefined;
        });
      },
      setAmbience: (track: string | undefined) => {
        setAmbience(track ? createMusicSet([track]) : undefined);
      },
      setAmbienceOverlay: (track: string | undefined) => {
        setAmbienceOverlay(track ? createMusicSet([track]) : undefined);
      },
    }),
    [],
  );

  return (
    <MusicManagerContext.Provider value={contextValue}>{children}</MusicManagerContext.Provider>
  );
};

export default React.memo(MusicManager);
