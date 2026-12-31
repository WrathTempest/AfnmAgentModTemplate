import type { SfxManagerContextProps } from '../components/audio/AudioManagerContext';
import { CombatSoundSampler } from '../components/audio/CombatSoundSampler';
import { combatClipFiles, combatClipLayers } from '../components/audio/combatClipLayers';
import { combatClipTiming } from '../components/audio/combatClipTiming';
import { combatHitLayers } from '../components/audio/combatHitLayers';
import { combatHit } from '../data/audio/combat/hit';
import { neutralAudio } from '../data/audio/combat/neutral';
import { soundEffectMap } from '../data/audio/soundEffects';
import { combatMix } from '../data/audio/combatMix';
import { COMBAT_VFX_TEMPO_MS } from '../screens/combat/vfx/techniquePlayback';
import { vfxHash } from '../screens/combat/vfx/techniqueVfx';
import type { BattleArt } from '../types/battleArt';
import type { BattlePosition } from '../types/battle';
import type { BattleSnapshot } from '../types/battleSimulation';
import type { SfxSequenceEntry } from '../types/combatAudio';
import { BATTLE_STEP, clamp } from './rules';
import { getBattleTargetting } from './targetting';
import { battleVfxEvents, selectBattleArtVfx } from './vfx';

// The shared SFX bus uses the duel boost. Restore the mass-battle headroom
// here, including contact and death cues, before its final peak limiter.
const BATTLE_GAIN = combatMix.gain / combatMix.duelGain;

function soundSelection(art: BattleArt, support: boolean) {
  return selectBattleArtVfx(art, support).toSorted((a, b) => b.share - a.share)[0];
}

function soundPalette(art: BattleArt, support: boolean) {
  const selection = soundSelection(art, support);
  return selection ? (selection.action.audio ?? selection.definition.audio ?? neutralAudio) : false;
}

/** Playback-only audio. Saved events establish a cursor and never play again on restoration. */
export class BattleAudio {
  private sequence: number;
  private readonly sampler = new CombatSoundSampler();
  private readonly casts = new Set<number>();
  private readonly emissions = new Map<string, number>();
  private readonly prepared = new Set<BattleArt>();
  private readonly releases: (() => void)[] = [];

  constructor(snapshot: BattleSnapshot, time: number) {
    this.sequence = snapshot.sequence;
    for (const unit of snapshot.actors) {
      const cast = unit.cast;
      if (cast && this.emissionTime(cast.context.art, cast.ends) <= time) {
        this.casts.add(cast.context.release);
        this.emissions.set(`${unit.id}:${cast.context.art.name}`, cast.ends);
      }
    }
  }

  prepare(arts: readonly BattleArt[], audio: SfxManagerContextProps): void {
    const files = new Set([combatHit.file, soundEffectMap.Death.file]);
    for (const art of arts) {
      if (this.prepared.has(art)) continue;
      this.prepared.add(art);
      for (const support of [false, true]) {
        const palette = soundPalette(art, support);
        if (!palette) continue;
        for (const clip of [
          ...palette.release,
          ...palette.impact,
          ...palette.support,
          ...(palette.restore ?? []),
        ])
          for (const file of combatClipFiles(clip)) files.add(file);
      }
    }
    audio.preloadSfx?.([...files]);
    if (audio.retainSfx) this.releases.push(audio.retainSfx([...files]));
  }

  dispose(audio: SfxManagerContextProps): void {
    audio.stopCombatSfx?.();
    for (const release of this.releases) release();
    this.releases.length = 0;
    this.prepared.clear();
  }

  private emissionTime(art: BattleArt, ends: number): number {
    const selection = soundSelection(art, false);
    return ends - (selection?.choreography.travel ?? 0) * (COMBAT_VFX_TEMPO_MS / 1000);
  }

  update(snapshot: BattleSnapshot, time: number, audio: SfxManagerContextProps): void {
    const arts = snapshot.actors.flatMap((unit) => Object.values(unit.definition.arts));
    if (arts.some((art) => !this.prepared.has(art))) this.prepare(arts, audio);
    const pan = (point: BattlePosition) =>
      clamp((point.x / snapshot.encounter.width - 0.5) * 1.1, -1, 1);
    const cues = new Map<string, SfxSequenceEntry[]>();
    const play = (key: string, entries: SfxSequenceEntry[]) => {
      const cue = cues.get(key) ?? [];
      cue.push(...entries);
      cues.set(key, cue);
    };
    const spell = (
      key: string,
      caster: number,
      art: BattleArt,
      support: boolean,
      phase: 'release' | 'impact' | 'support',
      seed: number,
      position: BattlePosition,
      emitted = false,
      restore = false,
    ) => {
      const selection = soundSelection(art, support);
      const palette = soundPalette(art, support);
      if (!selection || !palette) return;
      const pools =
        phase === 'release'
          ? [palette.release, palette.impact.filter((clip) => clip.timing === 'emission')]
          : phase === 'support'
            ? [restore ? (palette.restore ?? palette.support) : palette.support]
            : [palette.impact.filter((clip) => !emitted || clip.timing !== 'emission')];
      for (const pool of pools) {
        const clip = this.sampler.choose(pool, seed, selection.strength);
        if (!clip) continue;
        const range = clip.playbackRate ?? [0.98, 1.02];
        const rate = range[0] + (range[1] - range[0]) * (seed / 4294967296);
        const secondary = snapshot.actors.find((unit) => unit.id === caster)?.ownerId !== undefined;
        const weight =
          (0.5 + selection.strength * 0.5) * (0.7 + selection.share * 0.3) * (secondary ? 0.35 : 1);
        play(
          key,
          combatClipLayers(clip, clip.volume * weight * (support ? 0.5 : 1), {
            bus: 'combat',
            group: 'combat:' + phase,
            mixGroup: phase + ':' + clip.name,
            importance: secondary
              ? 0.1
              : support
                ? 0.25
                : art.type === 'finisher'
                  ? 1
                  : 0.3 + selection.strength * 0.5,
            ...combatClipTiming(clip, 0, rate),
            pan: pan(position),
            fadeIn: 0.003,
            fadeOut: 0.035,
          }).map((layer) => ({
            file: layer.clip.file,
            volume: layer.volume,
            options: layer.options,
          })),
        );
      }
    };
    for (const unit of snapshot.actors) {
      const cast = unit.cast;
      if (
        !cast ||
        getBattleTargetting(cast.context.art).target !== 'enemy' ||
        this.casts.has(cast.context.release) ||
        time < this.emissionTime(cast.context.art, cast.ends)
      )
        continue;
      this.casts.add(cast.context.release);
      this.emissions.set(`${unit.id}:${cast.context.art.name}`, cast.ends);
      spell(
        `cast:${cast.context.release}`,
        unit.id,
        cast.context.art,
        false,
        'release',
        vfxHash(String(cast.context.release)),
        unit.position,
      );
    }
    const events = snapshot.visuals.filter((event) => event.id > this.sequence);
    this.sequence = snapshot.sequence;
    for (const event of events) {
      if (event.kind === 'defeat') {
        const death = soundEffectMap.Death;
        play(`death:${event.time}`, [
          {
            file: death.file,
            volume: death.volume * 0.5,
            randomiseRate: death.randomiseRate,
            options: { ...death.playback, pan: pan(event.to) },
          },
        ]);
      }
      if (event.kind !== 'release' || getBattleTargetting(event.art).target !== 'enemy') continue;
      const key = `${event.caster}:${event.art.name}`;
      const emission = this.emissions.get(key);
      if (emission === undefined || Math.abs(emission - event.time) > BATTLE_STEP + 1e-6)
        spell(
          `${event.caster}:${event.art.name}:${event.time}`,
          event.caster,
          event.art,
          false,
          'release',
          vfxHash(String(event.id)),
          event.from,
        );
      this.emissions.set(key, event.time);
    }
    // One area effect is one spell recording. Its recipients still receive
    // individual contacts, rather than copies of the full spell and decay.
    const groups = new Map<string, ReturnType<typeof battleVfxEvents>>();
    for (const visual of battleVfxEvents(events, snapshot.actors)) {
      const { event, support } = visual;
      const key = `${event.caster}:${event.art.name}:${event.time}:${support}`;
      const group = groups.get(key) ?? [];
      group.push(visual);
      groups.set(key, group);
    }
    for (const group of groups.values()) {
      const { event, support } = group[0];
      const emitted = this.emissions.has(`${event.caster}:${event.art.name}`);
      const position = {
        x: group.reduce((sum, visual) => sum + visual.event.to.x, 0) / group.length,
        y: group.reduce((sum, visual) => sum + visual.event.to.y, 0) / group.length,
      };
      spell(
        `${event.caster}:${event.art.name}:${event.time}`,
        event.caster,
        event.art,
        support,
        support ? 'support' : 'impact',
        vfxHash(String(event.id)),
        position,
        emitted,
        group.some((visual) => visual.event.kind === 'heal'),
      );
    }
    // Contacts follow actual damage events, including delayed hits, rather than cosmetic copies.
    for (const event of events) {
      if (event.kind !== 'damage') continue;
      play(
        `${event.caster}:${event.art.name}:${event.time}`,
        combatHitLayers([0], 0.65, pan(event.to), vfxHash(String(event.id))).map((layer) => ({
          file: layer.clip.file,
          volume: layer.volume,
          options: layer.options,
        })),
      );
    }
    for (const cue of cues.values()) {
      const entries: SfxSequenceEntry[] = cue.map((entry) => ({
        ...entry,
        volume: entry.volume * BATTLE_GAIN,
        options: { ...entry.options, mixProfile: 'battle' },
      }));
      if (!entries.length) continue;
      if (audio.playSfxSequence) audio.playSfxSequence(entries);
      else
        for (const entry of entries)
          audio.playSfx(entry.file, entry.randomiseRate ?? false, entry.volume, entry.options);
    }
  }
}
