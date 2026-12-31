import { combatMix } from '../../data/audio/combatMix';

export interface CombatGainCurve {
  at: number;
  duration: number;
  values: Float32Array<ArrayBuffer>;
}
export interface CombatMixVoice {
  start: number;
  end: number;
  volume: number;
  rate: number;
  offset: number;
  importance: number;
  layer: 'body' | 'tail';
  mixProfile?: 'battle';
  /** Parts of one recording do not compete with each other for acoustic space. */
  cue?: symbol;
  /** Spell and contact recordings belonging to one action. */
  sequence?: symbol;
  /** Absolute audio-clock time of this voice's contact transient. */
  contactAt?: number;
  /** Copies of the same recording share headroom without dropping any timed hit. */
  recording?: string;
  activity: Float32Array;
  curve?: CombatGainCurve;
}

/** Short-window RMS relative to the mix reference, cached once per recording. */
export function combatActivity(buffer: AudioBuffer): Float32Array {
  const block = Math.max(1, Math.round(buffer.sampleRate * combatMix.step));
  const levels = new Float32Array(Math.ceil(buffer.length / block));
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const samples = buffer.getChannelData(c);
    for (let i = 0; i < samples.length; i++) {
      const bucket = Math.floor(i / block);
      levels[bucket] = (levels[bucket] ?? 0) + (samples[i] ?? 0) ** 2;
    }
  }
  for (let i = 0; i < levels.length; i++)
    levels[i] = Math.sqrt((levels[i] ?? 0) / (block * buffer.numberOfChannels)) / 0.06;
  return levels;
}

function interpolate(values: Float32Array, position: number, ceiling = Infinity): number {
  const i = Math.max(0, Math.min(values.length - 1, position));
  const index = Math.floor(i);
  const first = Math.min(ceiling, values[index] ?? 0);
  return first + (Math.min(ceiling, values[index + 1] ?? first) - first) * (i - index);
}

function sourceEnergy(voice: CombatMixVoice, time: number): number {
  return (
    interpolate(
      voice.activity,
      ((time - voice.start) * voice.rate + voice.offset) / combatMix.step,
    ) *
    (voice.volume / 0.5)
  );
}

interface ContactSpace {
  spell: Float32Array;
  contacts: Float32Array;
  window: Float32Array;
}

/** Contact accents briefly make space in their own spell, not in every other unit's action. */
function contactSpaces(
  voices: readonly CombatMixVoice[],
  now: number,
  count: number,
): Map<symbol, ContactSpace> {
  const spaces = new Map<symbol, ContactSpace>();
  const timing = combatMix.contact;
  for (const voice of voices) {
    if (voice.sequence === undefined || voice.contactAt === undefined) continue;
    let space = spaces.get(voice.sequence);
    if (!space) {
      space = {
        spell: new Float32Array(count),
        contacts: new Float32Array(count),
        window: new Float32Array(count),
      };
      spaces.set(voice.sequence, space);
    }
    const contact = voice.contactAt;
    const peak = sourceEnergy(voice, contact);
    const first = Math.max(0, Math.ceil((contact - timing.lead - now) / combatMix.step));
    const last = Math.min(
      count,
      Math.ceil((contact + timing.hold + timing.release - now) / combatMix.step),
    );
    for (let i = first; i < last; i++) {
      const delta = now + i * combatMix.step - contact;
      const window = Math.max(
        0,
        Math.min(1, 1 + delta / timing.lead, 1 - (delta - timing.hold) / timing.release),
      );
      space.window[i] = Math.max(space.window[i] ?? 0, window);
      space.contacts[i] = (space.contacts[i] ?? 0) + peak * window;
    }
  }
  for (const voice of voices) {
    if (voice.sequence === undefined || voice.contactAt !== undefined) continue;
    const space = spaces.get(voice.sequence);
    if (!space) continue;
    const first = Math.max(0, Math.ceil((voice.start - now) / combatMix.step));
    const last = Math.min(count, Math.ceil((voice.end - now) / combatMix.step));
    for (let i = first; i < last; i++)
      space.spell[i] = (space.spell[i] ?? 0) + sourceEnergy(voice, now + i * combatMix.step);
  }
  return spaces;
}

export function combatCurveValue(curve: CombatGainCurve, time: number): number {
  return interpolate(
    curve.values,
    ((time - curve.at) / curve.duration) * (curve.values.length - 1),
  );
}

/** Keep transients while replacing redundant audio automation with linear segments. */
export function combatCurvePoints(curve: CombatGainCurve, tolerance = 0.002): number[] {
  const values = curve.values;
  const last = values.length - 1;
  if (last <= 0) return [0];
  const keep = new Set([0, last]);
  const pending: [number, number][] = [[0, last]];
  while (pending.length) {
    const segment = pending.pop();
    if (!segment) break;
    const [first, end] = segment;
    const firstValue = values[first] ?? 1;
    const endValue = values[end] ?? firstValue;
    let error = tolerance;
    let split = -1;
    for (let i = first + 1; i < end; i++) {
      const expected = firstValue + ((endValue - firstValue) * (i - first)) / (end - first);
      const deviation = Math.abs((values[i] ?? firstValue) - expected);
      if (deviation > error) {
        error = deviation;
        split = i;
      }
    }
    if (split >= 0) {
      keep.add(split);
      pending.push([first, split], [split, end]);
    }
  }
  return [...keep].sort((a, b) => a - b);
}

/** Density is measured from source energy, never a voice-count cutoff.
 * All attack bodies survive. Quiet decays compete for much less acoustic space.
 * Works on live and offline clocks, and does not use gameplay randomness.
 */
export function combatGainCurves<T extends CombatMixVoice>(
  voices: readonly T[],
  now: number,
  until = Infinity,
): Map<T, CombatGainCurve> {
  const result = new Map<T, CombatGainCurve>();
  if (!voices.length) return result;
  const end = Math.min(until, Math.max(...voices.map((voice) => voice.end)));
  if (end <= now) return result;
  const count = Math.ceil((end - now) / combatMix.step) + 1;
  const contacts = contactSpaces(voices, now, count);
  const bodies = new Float32Array(count);
  const tails = new Float32Array(count);
  const foreground = new Float32Array(count);
  const runnerUp = new Float32Array(count);
  const recordings = new Map<string, Float32Array>();
  const battleRecordings = new Map<string | CombatMixVoice, Float32Array>();
  const foregroundOwner = new Int32Array(count).fill(-1);
  const groups = new Map<
    symbol | CombatMixVoice,
    {
      id: number;
      bodies: Float32Array;
      tails: Float32Array;
      foreground: Float32Array;
    }
  >();
  for (const voice of voices) {
    const battleKey = voice.recording ?? voice;
    let battleRecording = battleRecordings.get(battleKey);
    if (voice.mixProfile === 'battle' && !battleRecording) {
      battleRecording = new Float32Array(count);
      battleRecordings.set(battleKey, battleRecording);
    }
    let recording = voice.recording ? recordings.get(voice.recording) : undefined;
    if (voice.recording && !recording) {
      recording = new Float32Array(count);
      recordings.set(voice.recording, recording);
    }
    const key = voice.cue ?? voice;
    let group = groups.get(key);
    if (!group) {
      group = {
        id: groups.size,
        bodies: new Float32Array(count),
        tails: new Float32Array(count),
        foreground: new Float32Array(count),
      };
      groups.set(key, group);
    }
    const field = voice.layer === 'tail' ? tails : bodies;
    const ownField = voice.layer === 'tail' ? group.tails : group.bodies;
    const first = Math.max(0, Math.ceil((voice.start - now) / combatMix.step));
    const last = Math.min(count, Math.ceil((voice.end - now) / combatMix.step));
    for (let i = first; i < last; i++) {
      const at = now + i * combatMix.step;
      if (voice.mixProfile === 'battle' && battleRecording)
        battleRecording[i] = (battleRecording[i] ?? 0) + sourceEnergy(voice, at);
      const activity = interpolate(
        voice.activity,
        ((at - voice.start) * voice.rate + voice.offset) / combatMix.step,
        1,
      );
      const energy = activity * Math.min(1.5, voice.volume / 0.5);
      if (recording) recording[i] = (recording[i] ?? 0) + energy;
      field[i] = (field[i] ?? 0) + energy;
      ownField[i] = (ownField[i] ?? 0) + energy;
      if (voice.layer === 'body')
        group.foreground[i] = Math.max(
          group.foreground[i] ?? 0,
          activity *
            Math.max(
              0,
              (voice.importance - combatMix.foregroundThreshold) /
                (1 - combatMix.foregroundThreshold),
            ),
        );
    }
  }
  // Coherent copies add within one recording. Different recordings share a
  // power budget. Measure their actual energy, including loud contact transients,
  // rather than the capped activity used for the usual body/decay hierarchy.
  const battlePower = new Float32Array(battleRecordings.size ? count : 0);
  for (const [key, levels] of battleRecordings) {
    const copies = typeof key === 'string' ? recordings.get(key) : undefined;
    for (let i = 0; i < count; i++) {
      const recordingGain = copies
        ? Math.min(1, combatMix.recordingBudget / Math.max(0.001, copies[i] ?? 0))
        : 1;
      battlePower[i] = (battlePower[i] ?? 0) + ((levels[i] ?? 0) * recordingGain) ** 2;
    }
  }
  const battleHeadroom = battlePower.map((power) =>
    Math.min(1, combatMix.battleBudget / Math.sqrt(Math.max(0.001, power))),
  );
  // Keep the two strongest distinct cues at each time sample. This excludes
  // a cue's own foreground without an expensive pairwise voice scan.
  for (const group of groups.values()) {
    for (let i = 0; i < count; i++) {
      const focus = group.foreground[i] ?? 0;
      if (focus >= (foreground[i] ?? 0)) {
        runnerUp[i] = foreground[i] ?? 0;
        foreground[i] = focus;
        foregroundOwner[i] = group.id;
      } else {
        runnerUp[i] = Math.max(runnerUp[i] ?? 0, focus);
      }
    }
  }
  for (const group of groups.values())
    for (let i = 0; i < count; i++)
      group.foreground[i] = (foregroundOwner[i] === group.id ? runnerUp[i] : foreground[i]) ?? 0;
  for (const voice of voices) {
    const group = groups.get(voice.cue ?? voice);
    if (!group) continue;
    const at = Math.max(now, voice.start);
    const duration = Math.min(voice.end, end) - at;
    if (duration <= 0) continue;
    const samples = Math.max(2, Math.ceil(duration / combatMix.step) + 1);
    const values = new Float32Array(samples);
    let previous = voice.curve && at > voice.start ? combatCurveValue(voice.curve, at) : undefined;
    for (let i = 0; i < samples; i++) {
      if (i === 0 && previous !== undefined) {
        values[i] = previous;
        continue;
      }
      const fieldIndex = (at - now + (i / (samples - 1)) * duration) / combatMix.step;
      const body = interpolate(bodies, fieldIndex);
      const tail = interpolate(tails, fieldIndex);
      const competingBody = Math.max(0, body - interpolate(group.bodies, fieldIndex));
      const competingTail = Math.max(0, tail - interpolate(group.tails, fieldIndex));
      const focus = interpolate(group.foreground, fieldIndex);
      let desired =
        voice.layer === 'tail'
          ? Math.max(
              combatMix.minimumTail,
              (1 - focus * combatMix.tailDuck) /
                Math.sqrt(
                  1 +
                    competingBody * combatMix.tailAgainstBodies +
                    competingTail * combatMix.tailDensity,
                ),
            )
          : Math.max(
              combatMix.minimumBody,
              (1 - focus * combatMix.foregroundDuck * (1 - voice.importance)) /
                Math.sqrt(
                  1 +
                    Math.max(0, body - combatMix.bodyBudget) *
                      combatMix.bodyDensity *
                      (1 - voice.importance * 0.65),
                ),
            );
      const space = voice.sequence === undefined ? undefined : contacts.get(voice.sequence);
      if (space && voice.contactAt === undefined) {
        const window = interpolate(space.window, fieldIndex);
        const spell = interpolate(space.spell, fieldIndex);
        if (window > 0 && spell > 0) {
          const contact = interpolate(space.contacts, fieldIndex) / window;
          const gain = Math.max(
            combatMix.contact.minimumSpell,
            Math.min(1, contact / (spell * combatMix.contact.ratio)),
          );
          desired *= 1 - window * (1 - gain);
        }
      }
      // Repeated petals and contact rolls retain every onset. Only simultaneous
      // energy from the same recording is reduced, including its actual decay.
      const recording = voice.recording ? recordings.get(voice.recording) : undefined;
      if (recording)
        desired *= Math.min(
          1,
          combatMix.recordingBudget / Math.max(0.001, interpolate(recording, fieldIndex)),
        );
      if (voice.mixProfile === 'battle') desired *= interpolate(battleHeadroom, fieldIndex);
      const smoothing =
        previous === undefined
          ? 1
          : 1 -
            Math.exp(
              -duration /
                (samples - 1) /
                (desired < previous ? combatMix.attack : combatMix.release),
            );
      previous = previous === undefined ? desired : previous + (desired - previous) * smoothing;
      values[i] = previous;
    }
    result.set(voice, { at, duration, values });
  }
  return result;
}
