import type { CancelSound, SfxPlaybackLimit, SfxPlaybackOptions } from '../../types/combatAudio';
import { combatMix } from '../../data/audio/combatMix';
import {
  combatActivity,
  combatCurvePoints,
  combatGainCurves,
  type CombatMixVoice,
} from './CombatMixModel';

const MIX_LOOKAHEAD = 0.4;
const MIX_REFRESH_MS = 200;
const DUPLICATE_INTERVAL = 0.05;
const NO_ACTIVITY = new Float32Array(0);

const isSupport = (group: string) =>
  group === 'combat:support' || group === 'combat:celestial-rotation';
const isAttack = (group: string) =>
  ['combat:release', 'combat:impact', 'combat:proc', 'combat:hit'].includes(group);

interface Voice extends CombatMixVoice {
  source: AudioBufferSourceNode;
  gain: GainNode;
  pan: StereoPannerNode;
  mix: GainNode;
  combat: boolean;
  group: string;
  cancel: CancelSound;
  stopAt: (time: number) => void;
}

/** Duplicate recordings coalesce. Distinct attacks share the energy-based mix. */
export class SfxMixer {
  private readonly master: GainNode;
  private readonly combat: GainNode;
  private readonly limiter: DynamicsCompressorNode;
  private readonly output: GainNode;
  private readonly voices = new Set<Voice>();
  private readonly lastPlayed = new Map<string, number>();
  private readonly activity = new WeakMap<AudioBuffer, Float32Array>();
  private batchDepth = 0;
  private mixDirty = false;
  private mixQueued = false;
  private disposed = false;
  private mixTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly context: BaseAudioContext,
    volume: number,
    combatGain = combatMix.gain,
  ) {
    this.master = context.createGain();
    this.master.gain.value = Math.max(0, volume);
    this.combat = context.createGain();
    this.combat.gain.value = combatGain;
    this.limiter = context.createDynamicsCompressor();
    this.limiter.threshold.value = combatMix.limiter.threshold;
    this.limiter.knee.value = combatMix.limiter.knee;
    this.limiter.ratio.value = combatMix.limiter.ratio;
    this.limiter.attack.value = combatMix.limiter.attack;
    this.limiter.release.value = combatMix.limiter.release;
    this.output = context.createGain();
    this.output.gain.value = combatMix.outputGain;
    this.combat.connect(this.master);
    this.master.connect(this.limiter);
    this.limiter.connect(this.output);
    this.output.connect(context.destination);
  }

  setVolume(volume: number): void {
    this.master.gain.setTargetAtTime(Math.max(0, volume), this.context.currentTime, 0.015);
  }

  /** Warm the density envelope during preload, rather than scanning a recording on its first hit. */
  prepare(buffer: AudioBuffer): void {
    if (!this.activity.has(buffer)) this.activity.set(buffer, combatActivity(buffer));
  }

  /** Schedule a known batch on one clock and calculate its mix once. */
  batch(schedule: () => void): void {
    this.batchDepth++;
    try {
      schedule();
    } finally {
      this.batchDepth--;
      this.updateMix();
    }
  }

  private updateMix(): void {
    if (this.disposed || this.batchDepth || !this.mixDirty) return;
    this.mixDirty = false;
    const now = this.context.currentTime;
    // Offline rendering must schedule the whole timeline before startRendering.
    // Live playback only revises a short window, regardless of recording length.
    const offline = 'startRendering' in this.context;
    const until = offline ? Infinity : now + MIX_LOOKAHEAD;
    const combatVoices = [...this.voices].filter((voice) => voice.combat && voice.end > now);
    const voices = combatVoices.filter((voice) => voice.start < until);
    for (const [voice, curve] of combatGainCurves(voices, now, until)) {
      voice.mix.gain.cancelAndHoldAtTime(curve.at);
      // Live casts revise active and future envelopes. Value-curve events retain
      // their occupied interval when held, so a replacement curve can overlap
      // and throw. Equivalent linear segments can be interrupted and rescheduled.
      voice.mix.gain.setValueAtTime(curve.values[0] ?? 1, curve.at);
      for (const i of combatCurvePoints(curve).slice(1))
        voice.mix.gain.linearRampToValueAtTime(
          curve.values[i] ?? 1,
          curve.at + (i / (curve.values.length - 1)) * curve.duration,
        );
      voice.curve = curve;
    }
    if (
      !offline &&
      !this.mixTimer &&
      combatVoices.some((voice) => voice.end > now + MIX_REFRESH_MS / 1000)
    ) {
      this.mixTimer = setTimeout(() => {
        this.mixTimer = undefined;
        this.mixDirty = true;
        this.updateMix();
      }, MIX_REFRESH_MS);
    }
  }

  private requestMix(): void {
    this.mixDirty = true;
    if (this.disposed || this.batchDepth || this.mixQueued) return;
    this.mixQueued = true;
    // One update for a burst of React effects. Source starts stay on their audio clock.
    queueMicrotask(() => {
      this.mixQueued = false;
      this.updateMix();
    });
  }

  private withinLimit(
    group: string,
    start: number,
    end: number,
    contact: number,
    limit: SfxPlaybackLimit,
  ): boolean {
    const voices = [...this.voices].filter(
      (voice) => voice.group === group && voice.end > this.context.currentTime,
    );
    if (
      voices.some(
        (voice) =>
          Math.abs((voice.contactAt ?? voice.start) - contact) < limit.minInterval - 0.000001,
      )
    )
      return false;
    const overlapping = voices.filter((voice) => voice.start < end && voice.end > start);
    // Check the whole scheduled interval, including voices queued out of order.
    return [start, ...overlapping.map((voice) => Math.max(start, voice.start))].every(
      (at) =>
        overlapping.filter((voice) => voice.start <= at && voice.end > at).length < limit.maxVoices,
    );
  }

  play(
    buffer: AudioBuffer,
    volume: number,
    randomiseRate: boolean,
    options: SfxPlaybackOptions = {},
    requestedTime = this.context.currentTime,
    file = '',
    cue?: symbol,
    sequence?: symbol,
  ): CancelSound | undefined {
    if (this.disposed || volume <= 0) return;
    const now = this.context.currentTime;
    const start = Math.max(now, requestedTime);
    const combat = options.bus === 'combat';
    const group = options.group ?? file;
    const interval = options.minInterval ?? 0.01;
    const prior = this.lastPlayed.get(group);
    if (!combat && prior !== undefined && Math.abs(start - prior) < interval) return;
    const rate = Math.max(
      0.25,
      options.playbackRate ??
        (randomiseRate ? (combat ? 0.96 + Math.random() * 0.08 : 0.8 + Math.random() * 0.4) : 1),
    );
    const offset = Math.max(0, Math.min(buffer.duration, options.offset ?? 0));
    const duration = Math.min(buffer.duration - offset, options.duration ?? buffer.duration) / rate;
    if (duration <= 0) return;
    // Check scheduled voices too, including requests loaded or queued out of order.
    // Pitch/pan variation does not make a copy distinct. Separate recording sections
    // and body/tail layers remain independent, and cancelled voices cannot block a cue.
    for (const voice of this.voices) {
      if (
        voice.end > now &&
        voice.layer === (options.layer ?? 'body') &&
        (file ? voice.recording === file : voice.source.buffer === buffer) &&
        Math.abs(start - voice.start) < DUPLICATE_INTERVAL - 0.000001 &&
        Math.abs(offset - voice.offset) < DUPLICATE_INTERVAL - 0.000001
      )
        return;
    }
    const end = start + duration;
    const contactAt = options.contactAt === undefined ? undefined : start + options.contactAt;
    if (options.limit && !this.withinLimit(group, start, end, contactAt ?? start, options.limit))
      return;
    if (combat) {
      const overlapping = [...this.voices].filter(
        (voice) => voice.combat && voice.start < end && voice.end > start,
      );
      if (isSupport(group) && overlapping.some((voice) => isAttack(voice.group))) return;
      if (isAttack(group))
        for (const voice of overlapping) if (isSupport(voice.group)) voice.stopAt(now);
    }
    if (!combat) this.lastPlayed.set(group, start);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = this.context.createGain();
    // Stay silent before the envelope starts. A source starting on a fractional
    // sample boundary can otherwise leak the GainNode's default unity gain.
    gain.gain.value = 0;
    const mix = this.context.createGain();
    const pan = this.context.createStereoPanner();
    pan.pan.value = Math.max(-0.7, Math.min(0.7, options.pan ?? 0));
    if (options.panTo !== undefined && (options.panDuration ?? 0) > 0) {
      pan.pan.setValueAtTime(pan.pan.value, start);
      pan.pan.linearRampToValueAtTime(
        Math.max(-0.7, Math.min(0.7, options.panTo)),
        start + (options.panDuration ?? 0),
      );
    }
    const fadeIn = Math.min(duration / 3, options.fadeIn ?? (combat ? 0.003 : 0));
    const fadeOut = Math.min(duration / 3, options.fadeOut ?? (combat ? 0.035 : 0.005));
    gain.gain.setValueAtTime(fadeIn ? 0 : volume, start);
    if (fadeIn) gain.gain.linearRampToValueAtTime(volume, start + fadeIn);
    gain.gain.setValueAtTime(volume, Math.max(start + fadeIn, end - fadeOut));
    gain.gain.linearRampToValueAtTime(0, end);
    source.connect(gain);
    gain.connect(mix);
    mix.connect(pan);
    pan.connect(combat ? this.combat : this.master);
    const voice: Voice = {
      source,
      gain,
      mix,
      pan,
      combat,
      group,
      cue,
      sequence,
      contactAt,
      recording: file || undefined,
      start,
      end,
      volume,
      rate,
      offset,
      layer: options.layer ?? 'body',
      mixProfile: options.mixProfile,
      importance: Math.max(0, Math.min(1, options.importance ?? 0.35)),
      activity: combat ? (this.activity.get(buffer) ?? combatActivity(buffer)) : NO_ACTIVITY,
      cancel: (finishActive = false) => {
        if (!finishActive || this.context.currentTime < start)
          voice.stopAt(this.context.currentTime);
      },
      stopAt: (time) => {
        const at = Math.max(time, this.context.currentTime);
        if (at >= voice.end) return;
        gain.gain.cancelAndHoldAtTime(at);
        if (at < start) gain.gain.setValueAtTime(0, at);
        voice.end = at;
        gain.gain.linearRampToValueAtTime(0, at + 0.008);
        source.stop(at + 0.008);
        if (combat) this.requestMix();
      },
    };
    this.voices.add(voice);
    if (combat) {
      this.activity.set(buffer, voice.activity);
      this.requestMix();
    }
    source.onended = () => {
      this.voices.delete(voice);
      gain.disconnect();
      mix.disconnect();
      pan.disconnect();
      source.disconnect();
    };
    source.start(start, offset, duration * rate);
    return voice.cancel;
  }

  stopCombat(): void {
    for (const voice of this.voices) if (voice.combat) voice.cancel();
  }

  dispose(): void {
    this.disposed = true;
    clearTimeout(this.mixTimer);
    this.mixTimer = undefined;
    for (const voice of this.voices) voice.cancel();
    this.voices.clear();
    this.lastPlayed.clear();
    this.combat.disconnect();
    this.master.disconnect();
    this.limiter.disconnect();
    this.output.disconnect();
  }
}
