import { CombatSoundSampler } from '../../../components/audio/CombatSoundSampler';
import { combatClipTiming } from '../../../components/audio/combatClipTiming';
import { combatClipFiles, combatClipLayers } from '../../../components/audio/combatClipLayers';
import { combatHitLayers } from '../../../components/audio/combatHitLayers';
import { combatHit } from '../../../data/audio/combat/hit';
import type { TechniqueVfx } from '../../../types/vfx';
import type { Technique } from '../../../types/technique';
import type { CombatVfxCue } from '../../../types/combatVfx';
import type {
  CombatSoundClip,
  CombatSoundPalette,
  SfxPlaybackOptions,
} from '../../../types/combatAudio';
import { neutralAudio } from '../../../data/audio/combat/neutral';
import { combatMix } from '../../../data/audio/combatMix';
import { soundEffectMap } from '../../../data/audio/soundEffects';
import { selectTechniqueVfx, vfxHash, type TechniqueVfxSelection } from './techniqueVfx';
import { COMBAT_VFX_TEMPO_MS, techniquePlayback } from './techniquePlayback';
import { choreographyHitTimes } from './choreographyHits';
import { resolveTechniqueVfx } from './vfxMapping';
import { presentationPriority } from './presentationPriority';

export interface CombatSoundEvent {
  phase: 'release' | 'impact' | 'support' | 'hit';
  clip: CombatSoundClip;
  volume: number;
  options: SfxPlaybackOptions;
}
export interface CombatSoundPosition {
  sourcePan: number;
  targetPan: number;
  emitterScale?: number;
  projectileDensity?: number;
}

const sampler = new CombatSoundSampler();

// These buff projections are emitted when the corresponding light is converted.
// Keep their legacy heal/barrier accent distinct from ordinary Celestial casts.
function isCelestialRotation(technique: Technique): boolean {
  return (
    Boolean(technique.vfxResources?.includes(technique.name)) &&
    !technique.effects.some((effect) => effect.kind === 'damage') &&
    ((technique.name === 'Sunlight' &&
      technique.effects.some((effect) => effect.kind === 'heal')) ||
      (technique.name === 'Moonlight' &&
        technique.effects.some((effect) => effect.kind === 'barrier')))
  );
}

const celestialRotationClip: CombatSoundClip = {
  name: 'celestial-rotation',
  file: soundEffectMap.CelestialAttack.file,
  volume: soundEffectMap.CelestialAttack.volume,
};

function palette(selection: TechniqueVfxSelection): CombatSoundPalette | false {
  return selection.action.audio ?? selection.definition.audio ?? neutralAudio;
}

export function combatSoundFiles(
  techniques: readonly Technique[],
  definitions: ReadonlySet<TechniqueVfx>,
): string[] {
  const palettes = new Set<CombatSoundPalette>();
  for (const definition of definitions) {
    const inherited = definition.audio ?? neutralAudio;
    if (inherited) palettes.add(inherited);
    for (const action of [...definition.attack, ...definition.support])
      if (action.audio) palettes.add(action.audio);
  }
  return [
    ...new Set([
      combatHit.file,
      ...techniques.filter(isCelestialRotation).map(() => celestialRotationClip.file),
      ...[...palettes].flatMap((p) =>
        [
          ...(p.contact ? [p.contact] : []),
          ...p.release,
          ...p.impact,
          ...p.support,
          ...(p.restore ?? []),
          ...(p.proc ?? []),
        ].flatMap(combatClipFiles),
      ),
    ]),
  ];
}

export function createCombatSoundPlan(
  cue: CombatVfxCue,
  seed: string,
  speedMult: number,
  position: CombatSoundPosition,
  samples = sampler,
): CombatSoundEvent[] {
  if (isCelestialRotation(cue.technique))
    return [
      {
        phase: 'support',
        clip: celestialRotationClip,
        volume: celestialRotationClip.volume,
        options: {
          bus: 'combat',
          group: 'combat:celestial-rotation',
          pan: position.sourcePan,
        },
      },
    ];
  const selections = selectTechniqueVfx(cue);
  const priority = presentationPriority(cue.technique, selections);
  const hasAttack = selections.some((selection) => !selection.support && palette(selection));
  const events: CombatSoundEvent[] = [];
  const tempo = (COMBAT_VFX_TEMPO_MS / 1000) * Math.max(0.16, speedMult);
  const emitter = Math.max(0.2, Math.min(1, position.emitterScale ?? 1));
  const proc = Boolean(cue.emitter && !cue.emitter.avatar);
  // Mixed cues use attack audio. Support audio plays for support-only cues.
  for (const selection of selections) {
    const { support } = selection;
    if (support && hasAttack) continue;
    const sound = palette(selection);
    if (!sound) continue;
    const selectionKey = `${selection.definition.name}:${selection.action.name}`;
    const restoresHealth =
      support &&
      cue.technique.effects.some(
        (effect) =>
          ['heal', 'repair', 'temporaryHealth', 'cleanseToxicity'].includes(effect.kind) &&
          resolveTechniqueVfx(cue.technique, effect).includes(selection.definition),
      );
    const strength = selection.strength;
    const baseWeight = (0.5 + strength * 0.5) * Math.pow(selection.share, 0.72);
    const procGain =
      !support && sound.procAttackGain !== undefined
        ? sound.procAttackGain
        : emitter * combatMix.procGain;
    const weight = baseWeight * (proc ? procGain : emitter);
    const timing = techniquePlayback(selection).timing;
    const add = (
      phase: CombatSoundEvent['phase'],
      pool: readonly CombatSoundClip[],
      at: number,
      pan: number,
      gain = 1,
      suffix = '',
    ) => {
      const hash = vfxHash(seed + ':' + selectionKey + ':' + sound.name + ':' + phase + suffix);
      const clip = samples.choose(pool, hash, proc ? 0 : strength);
      if (!clip) return;
      const beginsAtEmission = phase !== 'support' && clip.timing === 'emission';
      const start = beginsAtEmission ? timing.emission * tempo : at;
      const range = clip.playbackRate ?? combatMix.attackPlaybackRate;
      const rate = range[0] + (range[1] - range[0]) * ((hash >>> 8) / 16777216);
      const playback = combatClipTiming(clip, start, rate);
      const layers = combatClipLayers(clip, clip.volume * weight * gain, {
        bus: 'combat',
        group: 'combat:' + (support ? 'support' : proc ? 'proc' : phase),
        mixGroup: selectionKey + ':' + phase + suffix,
        ...playback,
        importance:
          priority === 0
            ? 1
            : priority === 1
              ? 0.85
              : proc
                ? 0.1
                : cue.technique.stanceRestriction === 'finisher'
                  ? 1
                  : support
                    ? 0.25
                    : 0.3 + strength * 0.5,
        pan: beginsAtEmission ? position.sourcePan : pan,
        panTo: beginsAtEmission && !support ? position.targetPan : undefined,
        panDuration:
          beginsAtEmission && !support
            ? Math.max(0, timing.contact * tempo - playback.delay)
            : undefined,
        fadeIn: 0.003,
        fadeOut: 0.035,
      });
      events.push(...layers.map((layer) => ({ phase, ...layer })));
    };
    if (support) {
      add(
        'support',
        restoresHealth ? (sound.restore ?? sound.support) : sound.support,
        0,
        position.sourcePan,
        0.5,
      );
    } else {
      add('release', sound.release, timing.emission * tempo, position.sourcePan, 0.65);
      add(
        'impact',
        proc ? (sound.proc?.length ? sound.proc : sound.impact) : sound.impact,
        timing.contact * tempo,
        position.targetPan,
      );
      const contacts = choreographyHitTimes(selection.choreography, position.projectileDensity).map(
        (time) => time * tempo,
      );
      events.push(
        ...combatHitLayers(
          contacts,
          baseWeight,
          position.targetPan,
          vfxHash(seed),
          sound.contact,
        ).map((layer): CombatSoundEvent => ({
          phase: 'hit',
          ...layer,
          options: { ...layer.options, mixGroup: selectionKey + ':contact' },
        })),
      );
      if (
        selection.action.delivery === 'ground-chain' &&
        !proc &&
        selection.choreography.travel * tempo > 0.2
      )
        add(
          'impact',
          sound.proc ?? [],
          (timing.emission + selection.choreography.travel * 0.5) * tempo,
          (position.sourcePan + position.targetPan) / 2,
          0.4,
          ':ground',
        );
    }
  }
  return events
    .map((event) => ({
      ...event,
      volume: event.volume * combatMix.duelSpellGain,
    }))
    .sort((a, b) => (a.options.delay ?? 0) - (b.options.delay ?? 0));
}
