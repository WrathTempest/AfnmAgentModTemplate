import { drawAnnihilation } from '../vfx/annihilation';
import { drawCreepingFrost } from '../vfx/creepingFrost';
import { drawCloudArc } from '../vfx/cloudArc';
import { lightningOrbIdentity } from '../../../data/vfx/identities/lightning-orb';
import type { ArcCombatImage } from '../../../types/buff';
import { combatDrawSource } from '../vfx/combatBitmap';
import twinCannonImage from '../../../assets/techniques/weapon/twinFragmentCannon.png';
import { fragmentCannonRecoil, twinFragmentCannon } from './fragmentCannon';
import { combatActorSize, combatActorPortraitSize, combatPortraitSize } from './portraitSize';
import { evalExpNoFloor } from '../../../util/evalExpNoFloor';
import { drawBattleActions, type BattleActionDraw } from '../../../battle/actionRenderer';
import { BattleLighting } from '../../../battle/lighting';
import { battleActionLights, type BattleLight } from '../../../battle/actionLights';
import { battleDeploymentMotion } from '../../../battle/deploymentMotion';
import { swordFlight } from '../../../data/vfx/materials/sword-flight';
import { qiAttackSprite } from '../../../data/vfx/sprites/qi-attack';
import { avatarVfxBounds } from '../vfx/avatarVfxBounds';
import { loadVfxImage } from '../vfx/vfxImages';
import {
  drawVfxIdentity,
  drawVfxIdentityBody,
  ensureActionArt,
  ensureIdentityArt,
} from '../vfx/vfxRenderer';
import { drawChoreographyMaterial, ensureVfxSprite } from '../vfx/choreographyArt';
import { stanceVfxLayers, vfxHash, type StanceVfxLayer } from '../vfx/techniqueVfx';
import type { VfxIdentity, VfxSprite } from '../../../types/vfx';
import type { VfxQuality } from '../../../components/contexts/vfx/vfxContext';
import type { CombatEntity } from '../../../types/entity';
import type {
  Buff,
  FloatingCombatImage,
  GroundCombatImage,
  ShieldCombatImage,
} from '../../../types/buff';
import type { ArenaActor, ArenaPortrait } from './scene';
import { arenaPortraits } from './scene';
import type { ArenaFrame, ArenaEvent } from './playback';
import { ARENA_DEATH_SECONDS } from './playback';
import { ArenaMotion, arenaHome, type ArenaBody, type ArenaPoint } from './motion';
import { orbitPosition, orbitSprites, type OrbitSprite } from '../orbitMotion';
import { getDropletArt } from '../dropletArt';
import {
  registerShaderCanvas,
  type CanvasRegistration,
} from '../../../components/game/WebGLRenderer';
import { drawBattleBarFill } from '../../../battle/barStyle';
import { phaseColors } from '../phaseBarStyle';
import {
  PHASE_SHIFT_BLEND_END,
  PHASE_SHIFT_WHITEN_END,
  PHASE_SHIFT_WHITE,
  phaseShiftFilter,
} from '../phaseShift';
import { floatingBuffPlacement, rodPerch } from './buffPlacement';
import { BEAST_PUPPET_FILTER, GHOSTLY_EFFECTS } from '../ghostlyEffect';
import { ARENA_WIDTH, ARENA_HEIGHT, type BattleCamera } from '../../../battle/camera';
import { battleArenas } from '../../../battle/arenas';
import type { BattleArenaTerrain } from '../../../types/battle';
import {
  COMBAT_FIELD_ORIGIN,
  combatCanvasTransform,
  combatScreenPoint,
  initialCombatCamera,
} from './camera';
import { ArenaScatter } from './scatter';
import { ArenaFollowers } from './follow';
import { fungalColony } from './fungalColony';
import { arenaWeight } from './weight';
import { combatPlantPoint, paintedFloorRightEdge, type GroundPlacement } from './floor';
import { fighterProfile } from './fighter';
import { ArenaDefenses } from './defenses';
import { ArenaOverlayMaterial } from './overlayMaterial';
import { ArenaGroundShadows, bodyShadowAspect, bodyShadowRadiusX } from './shadows';
import { ArenaStateVisuals, type StateAnchor } from './stateVisuals';
import { shieldBuffPlacement } from './shieldPlacement';
import { ArenaFilteredArtwork } from './filteredArtwork';
import { drawHeavenbloomHalo } from './heavenbloomHalo';
import { drawProfaneSeal, ProfaneSeal } from './profaneSeal';
import {
  bladeAimAngle,
  dancingWeaponPose,
  isDancingWeapon,
  isDancingWeaponAttack,
} from './dancingWeaponMotion';
import { isCelestialBodyBuff } from '../../../util/celestialCombatImage';
import {
  CelestialBody,
  celestialBodyTargets,
  CELESTIAL_TRANSITION_SECONDS,
  placeCelestialBody,
  type CelestialBodyPlacement,
} from './celestialBody';

interface ArenaAction {
  args: Parameters<BattleActionDraw>;
  transform: DOMMatrix;
  alpha: number;
}
interface ImageArt {
  image: HTMLImageElement;
  bounds: { x: number; y: number; width: number; height: number };
}
interface ReleaseOrigin extends ArenaPoint {
  size?: number;
  delay?: number;
  locked?: boolean;
  object?: string;
  material?: VfxSprite;
}
interface ActorVisuals {
  buffs: Buff[];
  profanes: Map<string, string>;
  sky: Buff[];
  hovering: Buff[];
  overlays: Buff[];
  stand?: Buff['combatImage'];
  effect?: string;
  transformed: boolean;
  orbits: OrbitSprite[];
}
interface BuffSprite {
  effect?: ArcCombatImage['effect'];
  url?: string;
  art?: HTMLCanvasElement;
  x: number;
  y: number;
  width: number;
  height: number;
  angle?: number;
  opacity?: number;
  flash?: number;
  front: boolean;
  groundY: number;
  grounded?: boolean;
  halo?: GroundCombatImage['halo'];
}
interface OverlaySurface {
  canvas: HTMLCanvasElement;
  pattern: CanvasPattern;
  transform: DOMMatrix;
  url: string;
  paintKey?: string;
}
interface FloorSurface {
  canvas: HTMLCanvasElement;
  source: HTMLImageElement;
  scale: number;
  x: number;
  y: number;
}
interface PaintedFrame {
  scene: ArenaFrame['scene'];
  clock: number;
  images: number;
  width: number;
  height: number;
  camera: BattleCamera;
  options: ArenaRenderOptions;
  floorCanvas?: HTMLCanvasElement;
  defenseCanvas?: HTMLCanvasElement;
}
export interface ArenaRenderOptions {
  quality: VfxQuality;
  accessible: boolean;
  zoom: number;
  vfxScale: number;
  hideAdditional: boolean;
  camera?: BattleCamera;
  terrain?: BattleArenaTerrain;
}
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const releaseEmission = (event: ArenaEvent): number => {
  const attacks = event.selections.filter((selection) => !selection.support);
  return Math.min(
    ...(attacks.length ? attacks : event.selections).map(
      (selection) => selection.choreography.charge * 0.6,
    ),
    0.6,
  );
};

/** Shares battle's cropped portraits, identity painter, projectile choreography and GPU action batching. */
export class CombatArenaRenderer {
  readonly motion = new ArenaMotion();
  private images = new Map<string, ImageArt>();
  private loading = new Set<string>();
  private failedImages = new Set<string>();
  private phaseBlend?: HTMLCanvasElement;
  private identities = new WeakSet<VfxIdentity>();
  private stances = new WeakMap<readonly ArenaActor['techniques'][number][], StanceVfxLayer[]>();
  private prepared = new WeakSet<object>();
  private ready = new WeakSet<object>();
  private skyBottom = 175;
  private flightClock = 0;
  private camera = initialCombatCamera();
  private hasWaitingReserves?: boolean;
  private origins = new Map<number, readonly ReleaseOrigin[]>();
  private objectArt = new Map<string, VfxSprite>();
  private annihilationContact = new WeakMap<ArenaEvent, ArenaPoint>();
  private resources = new WeakMap<ArenaEvent, Readonly<Record<string, number>>>();
  private scatter = new ArenaScatter();
  private followers = new ArenaFollowers();
  private groundPositions = new Map<string, GroundPlacement>();
  private defenses = new ArenaDefenses();
  private livePlayer?: CombatEntity;
  private livePortraits = new Map<string, { hp: number; portraits: ArenaActor['portraits'] }>();
  private frostGrowth = new WeakMap<ArenaBody, { start: number; frame: number }>();
  private opponentOverlays = new WeakMap<ArenaFrame['scene'], Map<string, Buff[]>>();
  private overlays = new Map<string, OverlaySurface>();
  private visuals = new WeakMap<ArenaActor, ActorVisuals>();
  private shadows = new ArenaGroundShadows();
  private spriteFrame = 0;
  private buffSamples = new WeakMap<ArenaBody, { frame: number; sprites: BuffSprite[] }>();
  private floor?: FloorSurface;
  private overlayMaterial?: ArenaOverlayMaterial;
  private overlayUnavailable = false;
  private imageRevision = 0;
  private painted?: PaintedFrame;
  private defensePainted = false;
  private filteredArtwork = new ArenaFilteredArtwork();
  private lighting = new BattleLighting();
  private states: ArenaStateVisuals;
  private profaneSeals = new Map<string, ProfaneSeal>();
  private celestial = new Map<string, CelestialBody>();
  private celestialFrames = new Map<string, readonly CelestialBodyPlacement[]>();
  private shaders = new Map<
    string,
    {
      canvas: HTMLCanvasElement;
      registration: CanvasRegistration;
      image: string;
      effect: string;
    }
  >();
  private currentOptions: ArenaRenderOptions = {
    quality: 'high',
    accessible: false,
    zoom: 1,
    vfxScale: 1,
    hideAdditional: false,
  };

  constructor(private readonly wake?: () => void) {
    this.states = new ArenaStateVisuals(() => {
      this.imageRevision++;
      wake?.();
    });
    void ensureVfxSprite(swordFlight).catch((error: unknown) =>
      console.warn('Combat entry art could not load', error),
    );
  }

  invalidate(): void {
    this.painted = undefined;
    this.floor = undefined;
    this.wake?.();
  }

  dispose(): void {
    for (const shader of this.shaders.values()) shader.registration.dispose();
    this.shaders.clear();
    this.overlays.clear();
    this.floor = undefined;
    this.visuals = new WeakMap();
    this.buffSamples = new WeakMap();
    this.shadows = new ArenaGroundShadows();
    this.images.clear();
    this.loading.clear();
    this.filteredArtwork.clear();
    this.lighting.dispose();
    this.groundPositions.clear();
    this.defenses.dispose();
    this.states.dispose();
    this.profaneSeals.clear();
    this.celestial.clear();
    this.celestialFrames.clear();
    this.overlayMaterial?.dispose();
  }

  prepare(event: ArenaEvent): boolean {
    if (event.phaseShift) {
      const url = event.phaseShift.portraits.idle.image;
      return !url || Boolean(this.image(url)) || this.failedImages.has(url);
    }
    if (!event.selections.length || this.ready.has(event)) return true;
    if (!this.prepared.has(event)) {
      this.prepared.add(event);
      const objects = this.selectedObjects(event).flatMap((buff) => {
        const material = this.releaseMaterial(event, buff);
        return material ? [material] : [];
      });
      void Promise.all([
        // Preserve source resolution while warming GPU residency before release.
        ensureActionArt(event.selections, Infinity),
        ...objects.map(ensureVfxSprite),
        ...(event.cue?.modifiers ?? []).flatMap((modifier) =>
          modifier.kind === 'material' ? [ensureVfxSprite(modifier.sprite)] : [],
        ),
      ])
        .catch((error: unknown) => console.warn('Combat release art could not load', error))
        .finally(() => {
          this.ready.add(event);
          this.wake?.();
        });
    }
    return false;
  }

  setPlayer(player: CombatEntity): void {
    if (player === this.livePlayer) return;
    this.livePlayer = player;
    this.imageRevision++;
    this.livePortraits.clear();
    this.livePortraits.set('player', {
      hp: player.stats.hp,
      portraits: arenaPortraits(player),
    });
    player.party?.forEach((member, index) =>
      this.livePortraits.set(`player:party:${member.partyId ?? member.partyMemberIndex ?? index}`, {
        hp: member.stats.hp,
        portraits: arenaPortraits(member),
      }),
    );
  }

  private image(url: string, cropAlpha = true, retry = true): ImageArt | undefined {
    const found = this.images.get(url);
    if (found || this.loading.has(url) || !url) return found;
    this.loading.add(url);
    void loadVfxImage(url)
      .then((image) => {
        if (!this.loading.has(url)) return;
        const crop = cropAlpha ? avatarVfxBounds(image) : undefined;
        this.images.set(url, {
          image,
          bounds: crop
            ? {
                x: crop.left,
                y: crop.top,
                width: crop.right - crop.left + 1,
                height: crop.bottom - crop.top + 1,
              }
            : { x: 0, y: 0, width: image.width, height: image.height },
        });
        this.imageRevision++;
        this.loading.delete(url);
        this.wake?.();
      })
      .catch((error: unknown) => {
        if (!this.loading.has(url)) return;
        if (retry) {
          this.loading.delete(url);
          this.image(url, cropAlpha, false);
        } else {
          // Keep a broken URL out of the per-frame request loop.
          this.failedImages.add(url);
          console.warn('Combat portrait could not load', error);
        }
      });
    return;
  }

  private layers(actor: ArenaActor): StanceVfxLayer[] {
    let layers = this.stances.get(actor.techniques);
    if (!layers) {
      layers = stanceVfxLayers(actor.techniques);
      this.stances.set(actor.techniques, layers);
    }
    for (const { identity } of layers) this.prepareIdentity(identity);
    return layers;
  }

  private prepareIdentity(identity: VfxIdentity): void {
    if (this.identities.has(identity)) return;
    this.identities.add(identity);
    void ensureIdentityArt([identity])
      .then(() => {
        this.imageRevision++;
        this.wake?.();
      })
      .catch((error: unknown) => console.warn('Combat identity art could not load', error));
  }

  private size(actor: ArenaActor): number {
    return combatActorSize(actor, this.currentOptions.vfxScale);
  }

  /** Snapshots are immutable. Resolve their static visual lists once, not for each paint pass. */
  private actorVisuals(actor: ArenaActor): ActorVisuals {
    const cached = this.visuals.get(actor);
    if (cached) return cached;
    const result: ActorVisuals = {
      buffs: [],
      profanes: new Map(),
      sky: [],
      hovering: [],
      overlays: [],
      transformed: false,
      orbits: orbitSprites(Math.min(25, actor.droplets ?? 0), actor.buffs),
    };
    for (const buff of actor.buffs) {
      if (buff.stacks <= 0) continue;
      const image = buff.combatImage;
      if (buff.buffType === 'Profane') {
        const icon = buff.icon || (image && 'image' in image ? image.image : undefined);
        if (icon) {
          result.profanes.set(buff.name, icon);
          if (image?.position === 'halo' || image?.position === 'floating') continue;
        }
      }
      if (!image) continue;
      if (image.position === 'arc' && image.effect === 'lightningOrb')
        this.prepareIdentity(lightningOrbIdentity);
      if (buff.buffType === 'Fungal' && image.position === 'ground') {
        this.image(image.image);
        for (const tier of image.imageOverrides ?? []) this.image(tier.image);
      }
      switch (image.position) {
        case 'floating':
          if (image.flight === 'hover') result.hovering.push(buff);
          else result.sky.push(buff);
          break;
        case 'overlay':
          if (!image.onOpponent) result.overlays.push(buff);
          break;
        case 'baseStand':
          result.stand = image;
          break;
        case 'avatarEffect':
          result.effect = image.effect;
          break;
        case 'transformation':
          result.transformed = true;
          break;
        case 'companion':
        case 'guardian':
          break;
        default:
          if ('image' in image) result.buffs.push(buff);
      }
    }
    // Paint celestial bodies after clouds so the sun and moon remain visible.
    const celestial = (buff: Buff) =>
      Number(
        buff.type === 'celestial' || (Array.isArray(buff.type) && buff.type.includes('celestial')),
      );
    result.sky.sort((a, b) => celestial(a) - celestial(b));
    this.visuals.set(actor, result);
    return result;
  }

  private floorSurface(
    source: HTMLImageElement,
    width: number,
    height: number,
    scale: number,
    x: number,
    y: number,
    target?: HTMLCanvasElement,
  ): HTMLCanvasElement {
    const cached = this.floor;
    if (
      cached &&
      (!target || cached.canvas === target) &&
      cached.source === source &&
      cached.canvas.width === width &&
      cached.canvas.height === height &&
      cached.scale === scale &&
      cached.x === x &&
      cached.y === y
    )
      return cached.canvas;
    const canvas = target ?? cached?.canvas ?? document.createElement('canvas');
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.setTransform(scale, 0, 0, scale, x, y);
      ctx.imageSmoothingQuality = 'high';
      ctx.shadowColor = '#0009';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 14;
      ctx.drawImage(
        combatDrawSource(source),
        -COMBAT_FIELD_ORIGIN.x,
        -COMBAT_FIELD_ORIGIN.y,
        ARENA_WIDTH,
        ARENA_HEIGHT,
      );
    }
    this.floor = { canvas, source, scale, x, y };
    return canvas;
  }

  private reserveVisible(
    body: ArenaBody,
    view: { left: number; top: number; right: number; bottom: number },
  ): boolean {
    if (!body.actor.waiting || body.death || body.clip || body.arrival !== undefined) return true;
    const { actor, position } = body;
    const portrait = actor.portraits.idle;
    const art = this.image(portrait.image);
    if (!art) return true;
    const size = combatActorPortraitSize(actor, this.currentOptions.vfxScale);
    const dimensions = combatPortraitSize(
      art,
      art,
      size,
      portrait.scale,
      portrait.scale,
      actor.kind,
    );
    const offsetX = (body.facing * ((portrait.imageOffset?.x ?? 0) * size)) / 500;
    const offsetY = ((portrait.imageOffset?.y ?? 0) * size) / 500;
    const left =
      Math.min(position.x - size * 0.32, position.x + offsetX - dimensions.width / 2) - 4;
    const right =
      Math.max(position.x + size * 0.32, position.x + offsetX + dimensions.width / 2) + 4;
    const top = position.y - dimensions.height * 1.004 + Math.min(0, offsetY) - 4;
    const bottom = position.y + Math.max(size * 0.075, offsetY) + 4;
    return right >= view.left && left <= view.right && bottom >= view.top && top <= view.bottom;
  }

  bounds(id: string, rect: DOMRect, attachment?: 'buff'): DOMRect | undefined {
    const body = this.motion.bodies.get(id);
    if (!body) return;
    const point = attachment
      ? this.followVisual(body, 'health-orbs', body.position)
      : this.motion.point(body);
    const size = combatActorPortraitSize(body.actor, this.currentOptions.vfxScale);
    const idle = this.image(body.actor.portraits.idle.image);
    const dimensions = idle
      ? combatPortraitSize(
          idle,
          idle,
          size,
          body.actor.portraits.idle.scale,
          body.actor.portraits.idle.scale,
          body.actor.kind,
        )
      : { width: size, height: size };
    const { scale } = combatCanvasTransform(rect.width, rect.height, this.camera);
    const anchor = combatScreenPoint(
      { x: point.x - dimensions.width * 0.5, y: point.y - dimensions.height },
      rect,
      this.camera,
    );
    return new DOMRect(anchor.x, anchor.y, dimensions.width * scale, dimensions.height * scale);
  }

  draw(
    canvas: HTMLCanvasElement,
    frame: ArenaFrame,
    delta: number,
    options: ArenaRenderOptions,
    floorCanvas?: HTMLCanvasElement,
    actionCanvas?: HTMLCanvasElement,
    defenseCanvas?: HTMLCanvasElement,
  ): boolean {
    if (frame.scrubbed && this.painted?.scene !== frame.scene) {
      if (this.defenses.active) this.defenses.dispose();
      this.states.reset();
      this.scatter = new ArenaScatter();
      this.followers = new ArenaFollowers();
      this.groundPositions.clear();
      this.celestial.clear();
      this.profaneSeals.clear();
      this.origins.clear();
    }
    this.currentOptions = options;
    this.flightClock = frame.clock;
    this.scatter.advance(delta);
    this.hasWaitingReserves ??= frame.scene.actors.some((actor) => actor.waiting);
    this.camera = options.camera ?? initialCombatCamera(options.zoom, this.hasWaitingReserves);
    const terrain = options.terrain ?? 'courtyard';
    // The floor uses its complete rectangle. Reading its alpha as if it were a
    // portrait needlessly copies and scans the entire terrain at combat entry.
    const floor = this.image(battleArenas[terrain].image, false)?.image;
    const previous = this.painted;
    if (
      previous &&
      previous.scene === frame.scene &&
      previous.clock === frame.clock &&
      previous.images === this.imageRevision &&
      !frame.pending &&
      !frame.layers.length &&
      !frame.started.length &&
      !frame.impacts.length &&
      !frame.completed.length &&
      !this.defenses.active &&
      !this.states.transitioning &&
      (options.quality === 'off' || options.accessible || !this.profaneSeals.size) &&
      ![...this.celestial.values()].some((rotation) => rotation.transitioning) &&
      previous.width === canvas.width &&
      previous.height === canvas.height &&
      previous.floorCanvas === floorCanvas &&
      previous.defenseCanvas === defenseCanvas &&
      previous.camera.x === this.camera.x &&
      previous.camera.y === this.camera.y &&
      previous.camera.zoom === this.camera.zoom &&
      previous.options.quality === options.quality &&
      previous.options.accessible === options.accessible &&
      previous.options.vfxScale === options.vfxScale &&
      previous.options.hideAdditional === options.hideAdditional &&
      previous.options.terrain === options.terrain &&
      frame.scene.actors.every(
        (actor) =>
          actor.kind !== 'artefact' &&
          !(actor.barrier || actor.temphp || actor.droplets || actor.orbs?.length) &&
          !actor.buffs.some((buff) => buff.stacks > 0 && buff.combatImage),
      ) &&
      [...this.motion.bodies.values()].every(
        (body) =>
          body.arrival === undefined &&
          !body.clip &&
          !body.recoil &&
          !body.hit &&
          (!body.death || body.death.elapsed >= ARENA_DEATH_SECONDS),
      )
    )
      return false;
    this.spriteFrame++;
    this.painted = {
      scene: frame.scene,
      clock: frame.clock,
      images: this.imageRevision,
      width: canvas.width,
      height: canvas.height,
      camera: { ...this.camera },
      options: { ...options },
      floorCanvas,
      defenseCanvas,
    };
    this.motion.update(
      frame,
      delta,
      options.accessible,
      (actor) =>
        Boolean(this.image(actor.portraits.idle.image)) && (!actor.waiting || Boolean(floor)),
      floor && this.hasWaitingReserves
        ? {
            edge: paintedFloorRightEdge(floor),
            footprint: (actor) => {
              const size = combatActorPortraitSize(actor, options.vfxScale);
              const idle = this.image(actor.portraits.idle.image);
              const dimensions = idle
                ? combatPortraitSize(
                    idle,
                    idle,
                    size,
                    actor.portraits.idle.scale,
                    actor.portraits.idle.scale,
                    actor.kind,
                  )
                : { width: size, height: size };
              return {
                width: Math.max(dimensions.width, size * 0.64),
                height: dimensions.height + size * 0.075,
              };
            },
          }
        : undefined,
    );
    this.syncGroundPlacements(frame);
    const celestialActors = new Set<string>();
    const celestialTargets = frame.celestialBodies ?? celestialBodyTargets(frame.scene);
    for (const actor of frame.scene.actors) {
      if (actor.kind !== 'root' && actor.kind !== 'party') continue;
      celestialActors.add(actor.id);
      const celestial = this.celestial.get(actor.id) ?? new CelestialBody();
      this.celestial.set(actor.id, celestial);
      const target = celestialTargets.get(actor.id);
      const ready = (url: string) => Boolean(this.image(url));
      celestial.update(target, delta, ready);
      if (frame.scrubbed && celestial.transitioning)
        celestial.update(target, CELESTIAL_TRANSITION_SECONDS, ready);
      const index = this.actorVisuals(actor).sky.filter(
        (buff) => !isCelestialBodyBuff(buff.name),
      ).length;
      this.celestialFrames.set(
        actor.id,
        celestial
          .samples()
          .map((sample) =>
            placeCelestialBody(
              actor,
              sample,
              index,
              options.vfxScale,
              options.accessible,
              this.skyBottom,
            ),
          ),
      );
    }
    for (const id of this.celestial.keys()) {
      if (celestialActors.has(id)) continue;
      this.celestial.delete(id);
      this.celestialFrames.delete(id);
    }
    if (options.quality === 'off') this.states.reset();
    else {
      this.states.update(frame, frame.scrubbed ? 0.34 : delta, (id, buff) =>
        this.stateAnchor(id, buff, frame),
      );
    }
    this.defenses.update(frame, delta, (actor) => {
      const body = this.motion.bodies.get(actor.id);
      const art = this.image(actor.portraits.idle.image);
      if (!body || !art) return;
      const dimensions = combatPortraitSize(
        art,
        art,
        combatActorPortraitSize(actor, options.vfxScale),
        actor.portraits.idle.scale,
        actor.portraits.idle.scale,
        actor.kind,
      );
      return { point: this.motion.point(body), ...dimensions, portrait: art };
    });
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Combat canvas context unavailable');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const { scale, x, y } = combatCanvasTransform(canvas.width, canvas.height, this.camera);
    ctx.setTransform(scale, 0, 0, scale, x, y);
    const defenseContext = defenseCanvas?.getContext('2d') ?? undefined;
    if (defenseCanvas) {
      const visible = options.quality !== 'off' && this.defenses.active && Boolean(defenseContext);
      defenseCanvas.style.visibility = visible ? 'visible' : 'hidden';
      if (defenseContext && (this.defensePainted || visible)) {
        defenseContext.imageSmoothingQuality = 'high';
        defenseContext.setTransform(1, 0, 0, 1, 0, 0);
        defenseContext.clearRect(0, 0, defenseCanvas.width, defenseCanvas.height);
        defenseContext.setTransform(scale, 0, 0, scale, x, y);
      }
      this.defensePainted = visible;
    }
    ctx.imageSmoothingQuality = 'high';
    canvas.dataset.terrain = terrain;
    canvas.dataset.terrainReady = String(Boolean(floor));
    const actions = options.quality === 'off' ? [] : this.collectActions(ctx, frame, options);
    const lights: BattleLight[] = [];
    if (
      options.quality === 'high' &&
      actions.some((action) => action.args[0].choreography.lighting)
    ) {
      const inverse = ctx.getTransform().inverse();
      for (const action of actions) {
        const [selection, cast, age] = action.args;
        const local = inverse.multiply(action.transform);
        const factor = Math.hypot(local.a, local.b);
        for (const light of battleActionLights(selection, cast, age, undefined, {
          source: cast.sourceSize ?? 50,
          target: cast.targetSize ?? 50,
        })) {
          const point = local.transformPoint({
            x: light.x,
            y: light.y - light.height,
          });
          const height = light.height * factor;
          lights.push({
            ...light,
            x: point.x,
            y: point.y + height,
            height,
            radius: light.radius * factor,
            power: light.power * action.alpha,
          });
        }
      }
    }
    this.lighting.begin(ctx, lights, COMBAT_FIELD_ORIGIN.y);
    if (floor) {
      const normalMap =
        options.quality === 'high' && lights.length
          ? this.image(battleArenas[terrain].normalMap, false)?.image
          : undefined;
      this.lighting.surface(
        ctx,
        floor,
        { x: 0, y: 0, width: floor.width, height: floor.height },
        {
          x: -COMBAT_FIELD_ORIGIN.x,
          y: -COMBAT_FIELD_ORIGIN.y,
          width: ARENA_WIDTH,
          height: ARENA_HEIGHT,
        },
        undefined,
        normalMap,
      );
      const surface = this.floorSurface(
        floor,
        canvas.width,
        canvas.height,
        scale,
        x,
        y,
        floorCanvas,
      );
      // Additive light must blend with the painted floor, rather than an empty
      // foreground canvas that would cover the separate floor with opaque black.
      if (floorCanvas) floorCanvas.style.visibility = lights.length ? 'hidden' : 'visible';
      if (!floorCanvas || lights.length) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(surface, 0, 0);
        ctx.setTransform(scale, 0, 0, scale, x, y);
      }
    } else if (floorCanvas && this.floor) {
      const floorContext = floorCanvas.getContext('2d');
      floorContext?.setTransform(1, 0, 0, 1, 0, 0);
      floorContext?.clearRect(0, 0, floorCanvas.width, floorCanvas.height);
      this.floor = undefined;
    }
    const view = {
      left: -x / scale,
      top: -y / scale,
      right: (canvas.width - x) / scale,
      bottom: (canvas.height - y) / scale,
    };
    const bodies = this.motion
      .visible(frame)
      .filter(
        (body) =>
          (!options.hideAdditional || body.actor.kind === 'root') &&
          (options.quality !== 'off' || ['root', 'party', 'artefact'].includes(body.actor.kind)) &&
          this.reserveVisible(body, view),
      );
    // Every shadow stays below every object, including front-facing orbit sprites.
    // Sample attachments once and reuse the same positions in all paint passes.
    for (const body of bodies) {
      this.actorVisuals(body.actor);
      this.bodyShadow(ctx, body);
      if (!body.death && options.quality !== 'off') {
        this.sky(ctx, body, frame, 'sky', true);
        this.sky(ctx, body, frame, 'hover', true);
        for (const sprite of this.sampleBuffs(body, frame)) this.spriteShadow(ctx, sprite);
      }
    }
    for (const body of bodies) {
      if (body.death || options.quality === 'off') {
        this.profaneSeals.delete(body.actor.id);
        continue;
      }
      this.paintProfaneSeal(ctx, body, delta, options);
      this.states.draw(ctx, body.actor.id, frame.clock, false, options.accessible);
      for (const sprite of this.sampleBuffs(body, frame))
        if (sprite.grounded) this.paintBuff(ctx, sprite);
      this.sky(ctx, body, frame, 'sky');
    }
    if (options.quality !== 'off')
      for (const body of bodies) if (!body.death) this.sky(ctx, body, frame, 'hover');
    // Waiting reserves are outside the board and behind active fighters. Both
    // passes stay above the terrain, without a battlefield clipping mask.
    for (const { args: [selection, cast, age], transform, alpha } of actions) {
      if (selection.choreography.sequence?.kind !== 'annihilation') continue;
      ctx.save();
      ctx.setTransform(transform);
      ctx.globalAlpha = alpha;
      drawAnnihilation(ctx, selection.choreography, cast, age, 'ground');
      ctx.restore();
      cast.groundDrawn = true;
    }
    for (const body of bodies) if (body.actor.waiting) this.body(ctx, body, frame);
    for (const body of bodies) if (!body.actor.waiting) this.body(ctx, body, frame);
    if (options.quality !== 'off')
      for (const body of bodies)
        this.states.draw(ctx, body.actor.id, frame.clock, true, options.accessible);
    const ids = new Set(bodies.map((body) => body.actor.id));
    for (const id of this.profaneSeals.keys()) if (!ids.has(id)) this.profaneSeals.delete(id);
    for (const [id, shader] of this.shaders)
      if (!ids.has(id)) {
        shader.registration.dispose();
        this.shaders.delete(id);
      }
    this.lighting.draw(ctx);
    if (options.quality === 'off') {
      if (actionCanvas) actionCanvas.style.visibility = 'hidden';
      return true;
    }
    // Shattering shields stay above attacks in their own layer, so bursts do
    // not force the attack surface through a cross-context canvas copy.
    const direct = this.defenses.active && !defenseContext ? undefined : actionCanvas;
    if (actionCanvas && !direct) actionCanvas.style.visibility = 'hidden';
    if (actions.length || direct)
      drawBattleActions(
        ctx,
        frame.clock * 1000,
        (draw) => {
          for (const action of actions) {
            ctx.save();
            ctx.setTransform(action.transform);
            ctx.globalAlpha = action.alpha;
            draw(...action.args);
            ctx.restore();
          }
        },
        direct,
      );
    this.defenses.drawBreaks(defenseContext ?? ctx);
    return true;
  }

  /** Sample emitter origins once for both light placement and the attack painter. */
  private collectActions(
    ctx: CanvasRenderingContext2D,
    frame: ArenaFrame,
    options: ArenaRenderOptions,
  ): ArenaAction[] {
    const actions: ArenaAction[] = [];
    const activeIds = new Set(frame.layers.map((layer) => layer.event.id));
    for (const id of this.origins.keys()) if (!activeIds.has(id)) this.origins.delete(id);
    const draw: BattleActionDraw = (...args) =>
      actions.push({
        args,
        transform: ctx.getTransform(),
        alpha: ctx.globalAlpha,
      });
    for (const layer of frame.layers) {
      const { event, elapsed } = layer;
      if (event.phaseShift) continue;
      this.prepare(event);
      const source = this.motion.bodies.get(event.source);
      const target = this.motion.bodies.get(event.target);
      if (!source || !target) continue;
      const aim = this.motion.aims.get(event.id);
      const from = this.motion.point(source);
      const repeated = event.selections.some(
        (selection) => selection.choreography.sequence?.repeatHits,
      );
      const to = repeated ? this.motion.point(target) : (aim?.to ?? this.motion.point(target));
      const sourceSize = this.size(source.actor);
      const targetSize = this.size(target.actor);
      // Battle artwork is authored for 100-unit portraits. Small emitters still
      // release full-sized effects, without moving their actual source anchors.
      const scale = (Math.max(100, sourceSize) / 100) * options.vfxScale;
      const idle = this.image(source.actor.portraits.idle.image);
      const beamHeight = idle
        ? combatPortraitSize(
            idle,
            idle,
            combatActorPortraitSize(source.actor, options.vfxScale),
            source.actor.portraits.idle.scale,
            source.actor.portraits.idle.scale,
            source.actor.kind,
          ).height / scale
        : sourceSize / scale;
      const trackingMuzzle = event.selections.some(
        (selection) => selection.choreography.sequence?.kind === 'fragment-cannon',
      );
      const cached = trackingMuzzle ? undefined : this.origins.get(event.id);
      const emission = releaseEmission(event);
      const origins = cached?.every((origin) => origin.locked)
        ? cached
        : this.releaseOrigins(event, source, from, elapsed, emission).map((origin, index) =>
            cached?.[index]?.locked
              ? cached[index]
              : { ...origin, locked: elapsed >= emission + (origin.delay ?? 0) },
          );
      // Each staggered emitter locks at its actual following position when it fires.
      this.origins.set(event.id, origins);
      for (const [originIndex, origin] of origins.entries()) {
        const age = elapsed - (origin.delay ?? 0);
        if (age < 0) continue;
        ctx.save();
        ctx.translate(origin.x, origin.y - sourceSize * 0.55);
        ctx.scale(scale, scale);
        for (const selection of event.selections) {
          const ownerBeam =
            selection.support &&
            selection.action.delivery === 'beam' &&
            selection.choreography.origins !== undefined;
          const local = (selection.support || selection.self) && !ownerBeam;
          let recipientPoint = ownerBeam ? this.motion.point(source) : to;
          if (!event.dodged && selection.choreography.sequence?.kind === 'annihilation') {
            if (elapsed < event.contact) {
              recipientPoint = this.motion.point(target);
              this.annihilationContact.set(event, recipientPoint);
            } else {
              recipientPoint = this.annihilationContact.get(event) ?? this.motion.point(target);
            }
          }
          const recipientSize = ownerBeam ? sourceSize : targetSize;
          const impactOnly =
            (isDancingWeaponAttack(event) || Boolean(event.sacrificedActor)) && !selection.support;
          ctx.globalAlpha = Math.pow(selection.share, 0.72) * (options.accessible ? 0.55 : 1);
          draw(
            origin.material
              ? {
                  ...selection,
                  choreography: {
                    ...selection.choreography,
                    material: origin.material,
                  },
                }
              : selection,
            {
              id: event.id,
              impactOnly,
              contact: originIndex === 0,
              modifiers: event.cue?.modifiers,
              resources: this.eventResources(event),
              recipient: local ? 'self' : 'other',
              x: 0,
              y: 0,
              tx: local ? 0 : (recipientPoint.x - origin.x) / scale,
              ty: local
                ? 0
                : (recipientPoint.y - recipientSize * 0.55 - (origin.y - sourceSize * 0.55)) / scale,
              cannonMuzzles: event.twinCannon
                ? {
                    forward:
                      (sourceSize * 0.26 * options.vfxScale -
                        fragmentCannonRecoil(selection.choreography, elapsed)) /
                      scale,
                    side: (sourceSize * 0.071 * options.vfxScale) / scale,
                    spacing: (sourceSize * 0.03 * options.vfxScale) / scale,
                  }
                : undefined,
              sourceSize: (sourceSize * 0.55) / scale,
              targetSize: (recipientSize * 0.55) / scale,
              beamHeight,
              projectileScale: Math.max(100, sourceSize, targetSize) / 100 / scale,
              ownedProjectileSize: origin.size === undefined ? undefined : origin.size / scale,
              projectileDensity: origins.length > 1 ? 1 / Math.sqrt(origins.length) : 1,
            },
            impactOnly
              ? selection.choreography.charge +
                  selection.choreography.travel +
                  (elapsed - event.contact) / 0.6
              : age / 0.6,
            options.quality === 'low' || options.accessible,
            age,
          );
        }
        ctx.restore();
      }
    }
    return actions;
  }

  private stateAnchor(id: string, buff: Buff, frame?: ArenaFrame): StateAnchor | undefined {
    const body = this.motion.bodies.get(id);
    if (!body || !buff.vfxState) return;
    const state = buff.vfxState;
    const size = this.size(body.actor);
    if (state.item) {
      const item = [...this.motion.bodies.values()].find(
        (other) =>
          other.actor.owner === id &&
          other.actor.kind === 'artefact' &&
          other.actor.portraits.idle.image === state.item,
      );
      if (item) {
        const point = this.motion.point(item);
        return { x: point.x, y: point.y - this.size(item.actor) * 0.5, scale: size / 120 };
      }
      if (state.itemRequired) return;
    }
    if (state.anchor === 'sky') {
      const image = buff.combatImage;
      const sprite =
        frame && image && 'image' in image
          ? this.sampleBuffs(body, frame).find((sample) => sample.url === image.image)
          : undefined;
      if (sprite) return { x: sprite.x, y: sprite.y, scale: size / 120 };
      return {
        x: body.actor.side === 'player' ? 470 : 1130,
        y: this.skyBottom - 80,
        scale: size / 120,
      };
    }
    if (state.anchor === 'object') {
      const seed = vfxHash(buff.uniqueId ?? buff.name);
      const point = this.followVisual(body, `state:${buff.uniqueId ?? buff.name}`, {
        x: body.position.x - body.facing * size * (0.55 + (seed % 5) * 0.13),
        y: body.position.y - size * (0.55 + ((seed >>> 4) % 7) * 0.09),
      });
      return { ...point, scale: size / 120 };
    }
    const art = this.image(body.actor.portraits.idle.image);
    const height = art
      ? combatPortraitSize(
          art,
          art,
          combatActorPortraitSize(body.actor, this.currentOptions.vfxScale),
          body.actor.portraits.idle.scale,
          body.actor.portraits.idle.scale,
          body.actor.kind,
        ).height
      : size;
    const point = this.motion.point(body);
    return {
      x: point.x + (state.anchor === 'weapon' ? body.facing * height * 0.22 : 0),
      y: point.y - height * (state.anchor === 'head' ? 1.15 : 0.5),
      scale: height / 100,
    };
  }

  private releaseOrigins(
    event: ArenaEvent,
    body: ArenaBody,
    from: ArenaPoint,
    age: number,
    emission: number,
    selected?: Buff,
  ): readonly ReleaseOrigin[] {
    if (!selected) {
      const objects = this.selectedObjects(event);
      if (objects.length && event.selections.some((selection) => selection.choreography.origins))
        return objects.flatMap((buff) =>
          this.releaseOrigins(event, body, from, age, emission, buff),
        );
    }
    const buff = selected ?? event.emitterBuff;
    const allPoints = this.buffOrigins(event, body, from, age, emission, buff);
    const copies = selected
      ? event.selections.find((selection) => selection.choreography.origins)?.choreography.origins
          ?.copies
      : undefined;
    const points =
      copies && copies < allPoints.length
        ? Array.from(
            { length: copies },
            (_, index) => allPoints[Math.floor(((index + 0.5) * allPoints.length) / copies)],
          )
        : allPoints;
    const launch = event.selections.some((selection) => selection.choreography.origins?.launch);
    return selected
      ? points.map((point) => ({
          ...point,
          object: launch ? (selected.uniqueId ?? selected.name) : undefined,
          delay: 0,
          material: this.releaseMaterial(event, selected),
        }))
      : points;
  }

  private buffOrigins(
    event: ArenaEvent,
    body: ArenaBody,
    from: ArenaPoint,
    age: number,
    emission: number,
    buff?: Buff,
  ): readonly ReleaseOrigin[] {
    const image = buff?.combatImage;
    if (buff?.vfxState && !image && !event.cue?.emitter?.avatar) {
      const point = this.stateAnchor(body.actor.id, buff);
      if (point) return [{ x: point.x, y: point.y + this.size(body.actor) * 0.55 }];
    }
    if (!buff || !image || event.cue?.emitter?.avatar) return [from];
    const size = this.size(body.actor);
    if (image.position === 'shield') {
      const point = this.shieldPlacement(body, image, this.motion.bodies.get(event.target));
      return [{ x: point.x, y: point.y + size * 0.55 }];
    }
    if (image.position === 'formation') {
      const buffs = event.originBuffs ?? body.actor.buffs;
      const index = buffs.findIndex((entry) =>
        buff.uniqueId ? entry.uniqueId === buff.uniqueId : entry.name === buff.name,
      );
      return orbitSprites(0, buffs)
        .filter((sprite) => sprite.kind === 'formation' && sprite.buffIndex === index)
        .map((sprite) => {
          const point = this.formationPoint(body, sprite, size);
          return { x: point.x, y: point.y + size * 0.55 };
        });
    }
    if (image.position === 'floating') {
      const visuals = this.actorVisuals(body.actor);
      const group = image.flight === 'hover' ? visuals.hovering : visuals.sky;
      const index = Math.max(
        0,
        group.findIndex((entry) =>
          buff.uniqueId ? entry.uniqueId === buff.uniqueId : entry.name === buff.name,
        ),
      );
      const position = this.floatingPlacement(body, buff, image, index);
      if (image.flight === 'patrol') {
        const muzzle = this.flightMuzzle(body, position);
        return [{ x: muzzle.x, y: muzzle.y + size * 0.55 }];
      }
      return [
        {
          x: position.x,
          y: position.y + size * 0.55,
          size:
            image.flight === 'hover' ? position.height * this.currentOptions.vfxScale : undefined,
        },
      ];
    }
    if (image.position === 'ground') {
      const lane = Math.max(
        0,
        body.actor.buffs
          .filter((entry) => entry.combatImage?.position === 'ground')
          .findIndex((entry) => entry.name === buff.name),
      );
      const position = this.groundPlacement(body, buff, lane, size);
      return [{ x: position.x, y: position.y + size * 0.55 }];
    }
    if (image.position === 'scatter') {
      return this.scatter
        .sample(
          buff.name,
          Math.max(1, buff.stacks),
          this.scatter.clock,
          size,
          body.position,
          age,
          emission,
          body.facing,
          body.actor.id,
        )
        .map((sprite) => ({
          x: sprite.x,
          y: sprite.y + size * 0.55,
          delay: sprite.delay,
        }));
    }
    if (image.position === 'arc' || image.position === 'halo') {
      const halo = image.position === 'halo';
      const count = Math.min(9, image.showSingleInstance ? 1 : Math.max(1, buff.stacks));
      return Array.from({ length: count }, (_, i) => {
        const position = this.arcPlacement(body, buff, i, count, halo, size);
        return { x: position.x, y: position.y + size * 0.55 };
      });
    }
    return [from];
  }

  private selectedObjects(event: ArenaEvent): Buff[] {
    const selectors = event.selections.flatMap((selection) =>
      selection.choreography.origins ? [selection.choreography.origins] : [],
    );
    if (!selectors.length) return [];
    return (event.originBuffs ?? []).filter(
      (buff) =>
        buff.stacks > 0 &&
        (buff.combatImage || buff.vfxState) &&
        (!event.cue?.emitter?.instance || buff.uniqueId === event.cue.emitter.instance) &&
        selectors.some(
          (selector) =>
            (selector.buffType && buff.buffType === selector.buffType) ||
            (selector.resource && [buff.name, buff.flag].includes(selector.resource)),
        ),
    );
  }

  private objectMaterial(buff: Buff, orientation = -Math.PI / 2): VfxSprite {
    const image = buff.combatImage;
    const url = image && 'image' in image ? image.image : buff.icon;
    const key = `${url}:${orientation}`;
    let material = this.objectArt.get(key);
    if (!material) {
      material = {
        name: `owned-${buff.name}`,
        image: url,
        kind: 'projectile',
        columns: 1,
        rows: 1,
        frames: 1,
        orientation,
        movement: swordFlight.movement,
      };
      this.objectArt.set(key, material);
    }
    return material;
  }

  private releaseMaterial(event: ArenaEvent, buff: Buff): VfxSprite | undefined {
    if (event.selections.some((selection) => selection.choreography.origins?.launch))
      return this.objectMaterial(buff);
    if (!event.selections.some((selection) => selection.choreography.origins?.branch)) return;
    return this.objectMaterial(buff, 0);
  }

  private eventResources(event: ArenaEvent): Readonly<Record<string, number>> {
    let resources = this.resources.get(event);
    if (!resources) {
      resources = Object.fromEntries(
        (event.originBuffs ?? []).map((buff) => [buff.name, buff.stacks]),
      );
      this.resources.set(event, resources);
    }
    return resources;
  }

  private formationPoint(
    body: ArenaBody,
    sprite: OrbitSprite,
    size: number,
    position = orbitPosition(sprite, this.scatter.clock * 1000),
  ): ArenaPoint {
    const sky = sprite.kind === 'formation' && sprite.sky;
    // Orbit in the owner's current visual coordinates, including arrival and lift.
    // Sky formations retain their height at rest and share every owner translation.
    const centre = this.motion.point(body);
    return {
      x: centre.x + (position.x * size) / (sky ? 120 : 450),
      y:
        (sky ? this.skyBottom - 45 + centre.y - arenaHome(body.actor).y : centre.y - size * 0.4) +
        position.y * (sky ? 0.2 : size / 450),
    };
  }

  private returningObject(
    body: ArenaBody,
    buff: Buff,
    position: ArenaPoint,
    frame: ArenaFrame,
  ): ArenaPoint | undefined {
    const key = buff.uniqueId ?? buff.name;
    for (let index = frame.layers.length - 1; index >= 0; index--) {
      const layer = frame.layers[index];
      if (layer.event.source !== body.actor.id) continue;
      const origin = this.origins.get(layer.event.id)?.find((point) => point.object === key);
      if (!origin) continue;
      const action = layer.event.selections.find(
        (selection) => selection.choreography.origins?.launch,
      )?.choreography;
      if (!action) continue;
      const age = layer.elapsed / 0.6;
      if (age < action.charge) return position;
      if (age < action.charge + action.travel) return;
      const remains = layer.event.scene.actors
        .find((actor) => actor.id === body.actor.id)
        ?.buffs.some((entry) => (entry.uniqueId ?? entry.name) === key && entry.stacks > 0);
      if (!remains) return;
      const returnTime = clamp((age - action.charge - action.travel) / 0.3, 0, 1);
      const progress = returnTime < 0.5 ? 4 * returnTime ** 3 : 1 - (-2 * returnTime + 2) ** 3 / 2;
      const aim = this.motion.aims.get(layer.event.id)?.to;
      const target = this.motion.bodies.get(layer.event.target);
      const height = this.size(target?.actor ?? body.actor) * 0.55;
      if (aim && progress < 1)
        return {
          x: aim.x + (position.x - aim.x) * progress,
          y:
            aim.y -
            height +
            (position.y - aim.y + height) * progress -
            Math.sin(progress * Math.PI) * 18,
        };
      return position;
    }
    return position;
  }

  private followVisual(body: ArenaBody, key: string, target: ArenaPoint): ArenaPoint {
    return this.followers.sample(
      `${body.actor.id}:${key}`,
      target,
      140 + (vfxHash(key) % 9) * 15,
      this.scatter.clock,
    );
  }

  private arcPlacement(
    body: ArenaBody,
    buff: Buff,
    index: number,
    count: number,
    halo: boolean,
    size: number,
  ) {
    if (buff.combatImage?.position === 'arc' && buff.combatImage.effect === 'lightningOrb') {
      const caster = this.motion.point(body);
      return {
        x: caster.x - body.facing * size * 0.32,
        y: caster.y - size * 0.85,
        phase: Math.PI / 2,
      };
    }
    if (buff.combatImage?.position === 'arc' && buff.combatImage.overheadAim)
      return { x: body.position.x, y: body.position.y - size * 1.67, phase: Math.PI / 2 };
    const phase = halo
      ? Math.PI * 1.12 + ((index + 0.5) / count) * Math.PI * 0.76
      : (index / count) * Math.PI * 2 + (vfxHash(buff.name) % 17);
    const point = this.followVisual(body, `${buff.uniqueId ?? buff.name}:${index}`, {
      x: body.position.x + Math.cos(phase) * size * (halo ? 0.3 : 0.95),
      y: body.position.y - size * (halo ? 1.18 : 0.55) + Math.sin(phase) * size * 0.28,
    });
    return { ...point, phase };
  }

  private groundKey(actorId: string, buff: Buff): string {
    const anchor = buff.combatImage?.position === 'ground' ? buff.combatImage.anchorId : undefined;
    return `${actorId}:${anchor ?? buff.uniqueId ?? buff.name}`;
  }

  private groundPlacement(body: ArenaBody, buff: Buff, lane: number, size: number): ArenaPoint {
    const key = this.groundKey(body.actor.id, buff);
    const placed = this.groundPositions.get(key);
    if (placed) return placed;
    const point =
      buff.combatImage?.position === 'ground' && buff.combatImage.upright
        ? combatPlantPoint(
            key,
            body.position,
            size * 0.65 * this.currentOptions.vfxScale,
            Array.from(this.groundPositions.values()),
          )
        : {
            x: body.position.x + ((lane % 3) - 1) * size * 0.65,
            y: body.position.y + Math.floor(lane / 3) * size * 0.15,
          };
    this.groundPositions.set(key, point);
    return point;
  }

  private syncGroundPlacements(frame: ArenaFrame): void {
    const active = new Set<string>();
    for (const body of this.motion.bodies.values()) {
      let lane = 0;
      for (const buff of body.actor.buffs) {
        if (buff.stacks <= 0 || buff.combatImage?.position !== 'ground') continue;
        active.add(this.groundKey(body.actor.id, buff));
        this.groundPlacement(body, buff, lane++, this.size(body.actor));
      }
    }
    // Releases may outlive the buff that emitted them. Keep their original ground anchor.
    for (const { event } of frame.layers) {
      for (const buff of [
        ...(event.originBuffs ?? []),
        ...(event.emitterBuff ? [event.emitterBuff] : []),
      ]) {
        if (buff.combatImage?.position === 'ground')
          active.add(this.groundKey(event.source, buff));
      }
    }
    for (const key of this.groundPositions.keys()) {
      if (!active.has(key)) {
        this.groundPositions.delete(key);
        this.followers.remove(`${key}:growth`);
      }
    }
  }

  private floatingPlacement(
    body: ArenaBody,
    buff: Buff,
    image: FloatingCombatImage,
    index: number,
  ) {
    if (isCelestialBodyBuff(buff.name)) {
      const frames = this.celestialFrames.get(body.actor.id) ?? [];
      const visible =
        frames.find((entry) => entry.image === image.image) ??
        frames.reduce<CelestialBodyPlacement | undefined>(
          (best, entry) => (!best || entry.opacity > best.opacity ? entry : best),
          undefined,
        );
      if (visible)
        return {
          x: visible.x,
          y: visible.y,
          width: visible.size,
          height: visible.size,
          angle: visible.angle,
          clouds: false,
        };
      // An old attack can outlive its sky body. Reading its anchor must not recreate it.
      return {
        x: body.actor.side === 'player' ? 470 : 1130,
        y: this.skyBottom,
        width: 260,
        height: 260,
        angle: 0,
        clouds: false,
      };
    }
    const placement = floatingBuffPlacement(
      body.actor,
      buff,
      image,
      index,
      this.currentOptions.vfxScale,
      this.skyBottom,
      this.flightClock,
    );
    let point: ArenaPoint;
    if (image.flight === 'hover') {
      const scale = this.currentOptions.vfxScale;
      if (buff.name === 'Dancing Celestial Hexahedron') {
        const owner = this.motion.point(body);
        const ownerSize = combatActorPortraitSize(body.actor, scale);
        const rear = body.actor.side === 'player' ? -1 : 1;
        const phase = (this.flightClock * 2 * Math.PI) / 5;
        const distance = ownerSize * 0.35 + ((image.offset?.x ?? 0) + 24 * Math.cos(phase)) * scale;
        point = this.followVisual(body, `${buff.uniqueId ?? buff.name}:hover`, {
          x: owner.x + rear * distance,
          y: owner.y - ownerSize * 0.5 + ((image.offset?.y ?? 0) + 35 * Math.sin(phase)) * scale,
        });
        return { ...placement, ...point, width: placement.width / 2, height: placement.height / 2 };
      } else {
        const disc = this.celestialFrames.get(body.actor.id)?.reduce<
          CelestialBodyPlacement | undefined
        >((best, sample) => (sample.opacity > (best?.opacity ?? 0) ? sample : best), undefined);
        // Spent rods retain their buff instance. Count them so firing one never shifts the others.
        const siblings = body.actor.buffs.filter((entry) => entry.name === buff.name);
        const slot = buff.uniqueId
          ? siblings.findIndex((entry) => entry.uniqueId === buff.uniqueId)
          : index;
        const radius = (disc?.size ?? 260) * scale * 0.5;
        const perch = rodPerch(
          slot < 0 ? index : slot,
          radius,
          scale,
          body.actor.side === 'player' ? 1 : -1,
        );
        if (disc) {
          point = { x: disc.x + perch.x, y: disc.y + perch.y };
        } else {
          point = this.followers.sample(
            `${body.actor.id}:${buff.uniqueId ?? buff.name}:sky`,
            { x: body.position.x + perch.x, y: this.skyBottom - radius + perch.y },
            22,
            this.scatter.clock,
          );
        }
        if (image.offset) {
          point = {
            x: point.x + image.offset.x * 0.3,
            y: point.y + image.offset.y * 0.3,
          };
        }
      }
    } else {
      point = this.followVisual(body, `${buff.uniqueId ?? buff.name}:sky`, placement);
    }
    const target =
      image.flight === 'hover'
        ? [...this.motion.bodies.values()].find(
            (other) =>
              other.actor.side !== body.actor.side &&
              other.actor.kind === 'root' &&
              !other.actor.waiting &&
              other.actor.alive &&
              !other.death,
          )
        : undefined;
    const aim = target?.position;
    return {
      ...placement,
      x: point.x,
      y: image.flight ? point.y : Math.min(point.y, placement.y),
      angle:
        aim && target
          ? Math.atan2(aim.y - this.size(target.actor) * 0.55 - point.y, aim.x - point.x) -
            Math.PI / 2
          : placement.angle,
    };
  }

  private shieldPlacement(body: ArenaBody, image: ShieldCombatImage, attacker?: ArenaBody) {
    const opponents = [...this.motion.bodies.values()].filter(
      (other) =>
        other.actor.side !== body.actor.side &&
        other.actor.kind !== 'artefact' &&
        !other.actor.waiting &&
        other.actor.alive &&
        !other.death,
    );
    const target =
      (attacker &&
      attacker.actor.side !== body.actor.side &&
      !attacker.death &&
      attacker.actor.alive
        ? attacker
        : undefined) ??
      opponents.find((other) => other.actor.kind === 'root') ??
      opponents.reduce<ArenaBody | undefined>((nearest, other) => {
        const distance = (candidate: ArenaBody) =>
          Math.hypot(
            candidate.position.x - body.position.x,
            candidate.position.y - body.position.y,
          );
        return !nearest || distance(other) < distance(nearest) ? other : nearest;
      }, undefined);
    const size = combatActorPortraitSize(body.actor, this.currentOptions.vfxScale);
    const idle = this.image(body.actor.portraits.idle.image);
    const dimensions = idle
      ? combatPortraitSize(
          idle,
          idle,
          size,
          body.actor.portraits.idle.scale,
          body.actor.portraits.idle.scale,
          body.actor.kind,
        )
      : { width: size, height: size };
    const point = this.motion.point(body);
    const placement = shieldBuffPlacement(
      point,
      target ? this.motion.point(target) : undefined,
      dimensions,
      body.facing,
      image.scale,
    );
    return { ...placement, groundY: placement.groundY + body.position.y - point.y };
  }

  private flightMuzzle(
    body: ArenaBody,
    position: ArenaPoint & { width: number; height: number },
  ): ArenaPoint {
    return {
      x:
        position.x +
        position.width *
          0.2 *
          this.currentOptions.vfxScale *
          (body.actor.side === 'player' ? 1 : -1),
      y: position.y + position.height * 0.32 * this.currentOptions.vfxScale,
    };
  }

  private stamp(
    ctx: CanvasRenderingContext2D,
    url: string,
    x: number,
    y: number,
    width: number,
    height: number,
    angle = 0,
    opacity = 1,
  ): void {
    const art = this.image(url);
    if (!art) return;
    const alpha = clamp(opacity, 0, 1);
    if (!alpha) return;
    const fit =
      Math.min(width / art.bounds.width, height / art.bounds.height) * this.currentOptions.vfxScale;
    const w = art.bounds.width * fit,
      h = art.bounds.height * fit;
    if (!angle) {
      const previousAlpha = ctx.globalAlpha;
      if (alpha !== 1) ctx.globalAlpha *= alpha;
      this.filteredArtwork.draw(ctx, art.image, art.bounds, x - w / 2, y - h / 2, w, h);
      if (alpha !== 1) ctx.globalAlpha = previousAlpha;
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha *= alpha;
    this.filteredArtwork.draw(ctx, art.image, art.bounds, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  private sky(
    ctx: CanvasRenderingContext2D,
    body: ArenaBody,
    frame: ArenaFrame,
    layer: 'sky' | 'hover',
    shadows = false,
  ): void {
    const { actor } = body;
    if (actor.kind !== 'root' && actor.kind !== 'party') return;
    const visuals = this.actorVisuals(actor);
    if (layer === 'hover' && !visuals.hovering.length) return;
    const sky = layer === 'hover' ? visuals.hovering : visuals.sky.filter((buff) => !isCelestialBodyBuff(buff.name));
    const merged = new Set<string>();
    for (const buff of sky) {
      const image = buff.combatImage;
      if (
        image?.position === 'floating' &&
        image.mergedImage &&
        actor.buffs.some((other) => other.name === image.mergedImage?.otherBuff && other.stacks > 0)
      )
        merged.add(image.mergedImage.otherBuff);
    }
    let index = 0;
    for (const buff of sky) {
      if (merged.has(buff.name)) continue;
      const image = buff.combatImage;
      if (image?.position !== 'floating') continue;
      const combined =
        image.mergedImage &&
        actor.buffs.some(
          (other) => other.name === image.mergedImage?.otherBuff && other.stacks > 0,
        );
      const url =
        combined && image.mergedImage
          ? image.mergedImage.image
          : (image.imageOverrides?.findLast((entry) => entry.stacks <= buff.stacks)?.image ??
            image.image);
      const placement = this.floatingPlacement(body, buff, image, index);
      const followed = this.returningObject(body, buff, placement, frame);
      if (!followed) {
        index++;
        continue;
      }
      const position = { ...placement, ...followed };
      const { clouds } = position;
      const cast =
        image.flight === 'patrol'
          ? frame.layers.findLast(
              (layer) =>
                layer.event.source === actor.id && layer.event.emitterBuff?.name === buff.name,
            )
          : undefined;
      const shotAge = cast ? cast.elapsed - releaseEmission(cast.event) : -1;
      const recoil = shotAge >= 0 && shotAge < 0.2 ? Math.exp(-shotAge * 24) : 0;
      if (shadows) {
        this.spriteShadow(ctx, {
          url,
          x: position.x - recoil * 6,
          y: position.y - recoil * 3,
          width: position.width,
          height: position.height,
          angle: position.angle - recoil * 0.025,
          groundY: this.followVisual(body, 'sky:floor', body.position).y,
          opacity: clouds ? 0.4 : 0.7,
          front: false,
        });
        index++;
        continue;
      }
      this.stamp(
        ctx,
        url,
        position.x - recoil * 6,
        position.y - recoil * 3,
        position.width,
        position.height,
        position.angle - recoil * 0.025,
        clouds ? 0.8 : 0.92,
      );
      if (image.flight === 'patrol' && shotAge >= 0 && shotAge < 0.16) {
        const muzzle = this.flightMuzzle(body, position);
        const origin = cast ? this.origins.get(cast.event.id)?.[0] : undefined;
        drawChoreographyMaterial(
          ctx,
          qiAttackSprite,
          (shotAge / 0.16) * 5,
          origin?.x ?? muzzle.x,
          origin ? origin.y - this.size(actor) * 0.55 : muzzle.y,
          38 * this.currentOptions.vfxScale,
          38 * this.currentOptions.vfxScale,
          0,
          1 - shotAge / 0.16,
          false,
          false,
        );
      }
      index++;
    }
    if (layer === 'hover') return;
    for (const sample of this.celestialFrames.get(actor.id) ?? []) {
      if (shadows) {
        this.spriteShadow(ctx, {
          url: sample.image,
          x: sample.x,
          y: sample.y,
          width: sample.size,
          height: sample.size,
          angle: sample.angle,
          groundY: this.followVisual(body, 'sky:floor', body.position).y,
          opacity: sample.opacity * 0.7,
          front: false,
        });
      } else {
        this.stamp(
          ctx,
          sample.image,
          sample.x,
          sample.y,
          sample.size,
          sample.size,
          sample.angle,
          sample.opacity * 0.92,
        );
      }
    }
  }

  private body(ctx: CanvasRenderingContext2D, body: ArenaBody, frame: ArenaFrame): void {
    if (body.detonated) return;
    const { actor } = body;
    const { quality, accessible } = this.currentOptions;
    const point = this.motion.point(body);
    const size = this.size(actor);
    if (actor.kind === 'artefact') {
      const cast = frame.layers.findLast((layer) => layer.event.source === actor.id);
      const pulse = cast
        ? Math.sin(Math.min(1, cast.elapsed / Math.max(0.1, cast.event.contact)) * Math.PI)
        : 0;
      this.stamp(
        ctx,
        actor.portraits.idle.image,
        point.x + body.facing * pulse * 6,
        point.y - size * 0.5,
        size * (1 + pulse * 0.12),
        size * (1 + pulse * 0.12),
        body.facing * pulse * 0.18,
      );
      return;
    }
    const portraitSize = combatActorPortraitSize(actor, this.currentOptions.vfxScale);
    const death = body.death ? clamp(body.death.elapsed / ARENA_DEATH_SECONDS, 0, 1) : 0;
    const live = this.livePortraits.get(actor.id);
    const pack =
      live && actor.hp === live.hp && !this.actorVisuals(actor).transformed
        ? live.portraits
        : actor.portraits;
    const portrait = pack[body.pose];
    const idle = this.image(pack.idle.image);
    const art = this.image(portrait.image) ?? idle;
    if (!art) return;
    const dimensions = combatPortraitSize(
      art,
      idle ?? art,
      portraitSize,
      portrait.scale,
      pack.idle.scale,
      actor.kind,
    );
    const profile = fighterProfile(actor);
    const breath =
      !accessible && !actor.stationary && !actor.disableBreathing && body.pose === 'idle'
        ? Math.sin(frame.clock * profile.breathRate + profile.phase) * 0.004
        : 0;
    const width = dimensions.width,
      height = dimensions.height * (1 + breath);
    ctx.save();
    const ghostEffect =
      actor.ghostly && quality !== 'off' ? GHOSTLY_EFFECTS[actor.ghostly] : undefined;
    ctx.globalAlpha = actor.waiting ? 0.25 : (ghostEffect?.opacity ?? 1);
    if (body.death?.round !== undefined)
      ctx.globalAlpha *= (1 - death * 0.35) * Math.max(0, 1 - (body.death.fade ?? 0) / 0.18);
    if (actor.beastPuppet) ctx.filter = BEAST_PUPPET_FILTER;
    else if (ghostEffect) ctx.filter = ghostEffect.filter;
    const stand = this.actorVisuals(actor).stand;
    if (stand?.position === 'baseStand' && !body.death)
      this.stamp(
        ctx,
        stand.image,
        body.position.x,
        body.position.y,
        portraitSize * 1.5,
        portraitSize * 0.35,
        0,
        stand.opacity ?? 1,
      );
    if (
      quality !== 'off' &&
      body.arrival !== undefined &&
      actor.isCultivator &&
      !arenaWeight(actor).heavy
    ) {
      const pose = battleDeploymentMotion('arrive', body.arrival, 0);
      drawChoreographyMaterial(
        ctx,
        swordFlight,
        frame.clock * (swordFlight.framesPerSecond ?? 11),
        point.x,
        point.y + 5,
        size * 1.2 * pose.swordScale,
        size * 0.25,
        actor.side === 'player' ? 0 : Math.PI,
        pose.swordOpacity,
        false,
        false,
      );
    }
    if (body.clip && !accessible && quality !== 'off') {
      const p = clamp(body.clip.elapsed / body.clip.duration, 0, 1);
      for (let i = 1; i <= 2; i++) {
        const behind = Math.max(0, p - i * 0.08);
        this.portrait(
          ctx,
          art,
          width,
          height,
          body.clip.from.x + (body.position.x - body.clip.from.x) * behind,
          body.clip.from.y + (body.position.y - body.clip.from.y) * behind - body.lift,
          body.facing,
          0,
          0.07 * (3 - i),
        );
      }
    }
    if (quality !== 'off' && !body.death) this.buffs(ctx, body, frame, false);
    ctx.save();
    ctx.translate(point.x, point.y);
    const windup = frame.layers.findLast(
      (layer) =>
        layer.event.source === actor.id &&
        (!layer.event.cue?.emitter || layer.event.cue.emitter.avatar) &&
        layer.event.selections.some((selection) => selection.choreography.punch),
    );
    const charge = windup?.event.selections[0]?.choreography.charge ?? 0;
    if (
      windup &&
      charge > 0 &&
      windup.elapsed < charge * 0.6 &&
      !accessible &&
      !body.death &&
      !actor.stationary
    ) {
      const tension = (windup.elapsed / (charge * 0.6)) ** 2;
      ctx.rotate(-body.facing * tension * 0.055);
      ctx.scale(1 + tension * 0.025, 1 - tension * 0.035);
    }
    if (body.recoil && !accessible && !body.death) {
      const { elapsed, strength, direction } = body.recoil;
      const response =
        elapsed < 0.035
          ? elapsed / 0.035
          : Math.exp(-(elapsed - 0.035) * 22) * Math.cos((elapsed - 0.035) * 28);
      ctx.rotate(direction * strength * response * 0.08);
      ctx.scale(1 - strength * response * 0.085, 1 + strength * response * 0.05);
    }
    if (body.death && !actor.stationary)
      ctx.rotate(-body.facing * death * 0.75 * arenaWeight(actor).displacement);
    else if (body.clip?.kind === 'advance')
      ctx.rotate(
        -body.facing *
          Math.sin(Math.min(1, body.clip.elapsed / body.clip.duration) * Math.PI) *
          0.018,
      );
    ctx.scale(body.facing, 1);
    const layers =
      actor.isCultivator && quality === 'high' && !body.death && !actor.waiting ? this.layers(actor) : [];
    const identity = (front: boolean) => {
      for (const layer of layers) {
        ctx.save();
        ctx.globalAlpha *= Math.pow(layer.share, 0.72) * (accessible ? 0.45 : 0.8);
        ctx.save();
        ctx.scale(1, height / dimensions.height);
        drawVfxIdentityBody(
          ctx,
          layer.identity,
          art.image,
          -width / 2 - (art.bounds.x * width) / art.bounds.width,
          -dimensions.height - (art.bounds.y * dimensions.height) / art.bounds.height,
          (art.image.width * width) / art.bounds.width,
          (art.image.height * dimensions.height) / art.bounds.height,
          front,
        );
        ctx.restore();
        ctx.scale(size / 100, size / 100);
        drawVfxIdentity(ctx, layer.identity, frame.clock, vfxHash(actor.id) % 1000, front);
        ctx.restore();
      }
    };
    identity(false);
    const hit = body.hit > 0 && !accessible;
    const offsetX = -width / 2 + ((portrait.imageOffset?.x ?? 0) * portraitSize) / 500;
    const offsetY = -height + ((portrait.imageOffset?.y ?? 0) * portraitSize) / 500;
    const shifting = frame.layers.find((layer) => layer.event.phaseShift?.id === actor.id);
    const shiftedActor = shifting?.event.phaseShift;
    const shader =
      quality !== 'off' && !shifting ? this.avatarEffect(body, portrait, frame.clock) : undefined;
    if (shifting && shiftedActor) {
      this.drawPhaseShift(
        ctx,
        art,
        { x: offsetX, y: offsetY, width, height },
        shiftedActor,
        shifting.elapsed / shifting.event.duration,
      );
    } else if (shader) {
      if (hit) ctx.filter = `${ctx.filter === 'none' ? '' : ctx.filter + ' '}brightness(1.3)`;
      const fit = Math.min(shader.width / art.image.width, shader.height / art.image.height);
      ctx.drawImage(
        shader,
        (shader.width - art.image.width * fit) / 2 + art.bounds.x * fit,
        (shader.height - art.image.height * fit) / 2 + art.bounds.y * fit,
        art.bounds.width * fit,
        art.bounds.height * fit,
        offsetX,
        offsetY,
        width,
        height,
      );
    } else {
      if (hit) ctx.filter = `${ctx.filter === 'none' ? '' : ctx.filter + ' '}brightness(1.3)`;
      this.filteredArtwork.draw(ctx, art.image, art.bounds, offsetX, offsetY, width, height);
    }
    if (!shifting) {
      this.lighting.surface(
        ctx,
        art.image,
        art.bounds,
        { x: offsetX, y: offsetY, width, height },
        body.position.y,
      );
      if (quality !== 'off')
        this.overlay(ctx, body, art, width, height, offsetX, offsetY, frame);
    }
    if (ctx.filter !== 'none') ctx.filter = 'none';
    if (quality !== 'off' && !body.death && !shifting)
      this.defenses.shimmer(ctx, actor, art, width, height, offsetX, offsetY);
    identity(true);
    ctx.restore();
    if (quality !== 'off' && !body.death)
      this.defenses.barrier(ctx, actor, point, dimensions.width, dimensions.height);
    if (quality !== 'off' && !body.death) this.buffs(ctx, body, frame, true);
    if (actor.kind === 'guardian' && actor.maxHp && !body.death) {
      const x = point.x - size * 0.4,
        y = point.y - height - 12;
      ctx.fillStyle = '#161414cc';
      ctx.fillRect(x, y, size * 0.8, 6);
      drawBattleBarFill(ctx, {
        x,
        y,
        width: size * 0.8,
        height: 6,
        ratio: actor.hp / actor.maxHp,
        colours: phaseColors(0),
        time: frame.clock,
        seed: vfxHash(actor.id),
      });
    }
    ctx.restore();
  }

  private drawPhaseShift(
    ctx: CanvasRenderingContext2D,
    from: ImageArt,
    oldBox: { x: number; y: number; width: number; height: number },
    next: ArenaActor,
    progress: number,
  ): void {
    const portrait = next.portraits.idle;
    const to = this.image(portrait.image);
    const draw = (
      paint: CanvasRenderingContext2D,
      art: ImageArt,
      box: typeof oldBox,
    ) => {
      const { x, y, width, height } = art.bounds;
      paint.drawImage(
        combatDrawSource(art.image),
        x,
        y,
        width,
        height,
        box.x,
        box.y,
        box.width,
        box.height,
      );
    };
    if (!to || progress < PHASE_SHIFT_WHITEN_END) {
      if (to && !this.currentOptions.accessible)
        ctx.filter = phaseShiftFilter(progress / PHASE_SHIFT_WHITEN_END);
      draw(ctx, from, oldBox);
      return;
    }
    const size = combatActorPortraitSize(next, this.currentOptions.vfxScale);
    const dimensions = combatPortraitSize(to, to, size, portrait.scale, portrait.scale, next.kind);
    const newBox = {
      ...dimensions,
      x: -dimensions.width / 2 + ((portrait.imageOffset?.x ?? 0) * size) / 500,
      y: -dimensions.height + ((portrait.imageOffset?.y ?? 0) * size) / 500,
    };
    if (progress >= PHASE_SHIFT_BLEND_END) {
      if (!this.currentOptions.accessible)
        ctx.filter = phaseShiftFilter((1 - progress) / (1 - PHASE_SHIFT_BLEND_END));
      draw(ctx, to, newBox);
      return;
    }

    // Blend the two premultiplied silhouettes on a transparent surface so their
    // shared opaque area stays solid throughout the crossfade.
    const canvas = (this.phaseBlend ??= document.createElement('canvas'));
    const x = Math.min(oldBox.x, newBox.x);
    const y = Math.min(oldBox.y, newBox.y);
    const width = Math.max(oldBox.x + oldBox.width, newBox.x + newBox.width) - x;
    const height = Math.max(oldBox.y + oldBox.height, newBox.y + newBox.height) - y;
    const transform = ctx.getTransform();
    const scale = Math.min(Math.hypot(transform.a, transform.b), 1536 / Math.max(width, height));
    const pixelWidth = Math.max(1, Math.ceil(width * scale));
    const pixelHeight = Math.max(1, Math.ceil(height * scale));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    const paint = canvas.getContext('2d');
    if (!paint) {
      draw(ctx, to, newBox);
      return;
    }
    paint.setTransform(1, 0, 0, 1, 0, 0);
    paint.clearRect(0, 0, pixelWidth, pixelHeight);
    paint.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    paint.translate(-x, -y);
    paint.filter = this.currentOptions.accessible ? 'none' : PHASE_SHIFT_WHITE;
    paint.globalCompositeOperation = 'lighter';
    const blend =
      (progress - PHASE_SHIFT_WHITEN_END) / (PHASE_SHIFT_BLEND_END - PHASE_SHIFT_WHITEN_END);
    paint.globalAlpha = 1 - blend;
    draw(paint, from, oldBox);
    paint.globalAlpha = blend;
    draw(paint, to, newBox);
    ctx.filter = 'none';
    ctx.drawImage(canvas, x, y, width, height);
  }

  private portrait(
    ctx: CanvasRenderingContext2D,
    art: ImageArt,
    width: number,
    height: number,
    x: number,
    y: number,
    facing: number,
    rotation: number,
    alpha: number,
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    ctx.rotate(rotation);
    ctx.globalAlpha *= alpha;
    this.filteredArtwork.draw(ctx, art.image, art.bounds, -width / 2, -height, width, height);
    ctx.restore();
  }

  private bodyShadow(ctx: CanvasRenderingContext2D, body: ArenaBody): void {
    if (body.detonated) return;
    const { actor } = body;
    const point = this.motion.point(body);
    const size = this.size(actor);
    if (actor.kind === 'artefact') {
      this.spriteShadow(ctx, {
        url: actor.portraits.idle.image,
        x: point.x,
        y: point.y - size * 0.5,
        width: size,
        height: size,
        groundY: this.followVisual(
          body,
          'artefact:floor',
          this.motion.bodies.get(actor.owner ?? '')?.position ?? body.position,
        ).y,
        front: false,
      });
      return;
    }
    const portraitSize = combatActorPortraitSize(actor, this.currentOptions.vfxScale);
    const groundY = body.death ? point.y : body.position.y;
    const altitude = Math.max(0, groundY - point.y);
    const spread = 1 + Math.min(0.25, altitude / 900);
    ctx.save();
    ctx.globalAlpha *=
      (actor.waiting
        ? 0.25
        : actor.ghostly && this.currentOptions.quality !== 'off'
          ? GHOSTLY_EFFECTS[actor.ghostly].opacity
          : 1) /
      (1 + altitude / 260);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    const radiusX = portraitSize * bodyShadowRadiusX * spread;
    ctx.ellipse(point.x, groundY, radiusX, radiusX * bodyShadowAspect, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const stand = this.actorVisuals(actor).stand;
    if (stand?.position === 'baseStand' && !body.death && this.currentOptions.quality !== 'off')
      this.spriteShadow(ctx, {
        url: stand.image,
        x: body.position.x,
        y: body.position.y,
        width: portraitSize * 1.5,
        height: portraitSize * 0.35,
        groundY: body.position.y,
        front: false,
        grounded: true,
        opacity: stand.opacity ?? 1,
      });
  }

  private paintProfaneSeal(
    ctx: CanvasRenderingContext2D,
    body: ArenaBody,
    delta: number,
    options: ArenaRenderOptions,
  ): void {
    const id = body.actor.id;
    const profanes = this.actorVisuals(body.actor).profanes;
    let seal = this.profaneSeals.get(id);
    if (!seal) {
      if (!profanes.size) return;
      seal = new ProfaneSeal();
      this.profaneSeals.set(id, seal);
    }
    seal.update(profanes, delta, options.accessible);
    if (!seal.active) {
      this.profaneSeals.delete(id);
      return;
    }
    const point = this.motion.point(body);
    const ground = { x: point.x, y: body.death ? point.y : body.position.y };
    drawProfaneSeal(ctx, ground, this.size(body.actor) * options.vfxScale, seal, (url) =>
      this.image(url)?.image,
    );
  }

  private spriteShadow(ctx: CanvasRenderingContext2D, sprite: BuffSprite): void {
    const art = sprite.url ? this.image(sprite.url) : undefined;
    const image = art?.image ?? sprite.art;
    if (!image) return;
    const bounds = art?.bounds ?? { x: 0, y: 0, width: image.width, height: image.height };
    const scale = sprite.art ? 1 : this.currentOptions.vfxScale;
    const fit = Math.min(sprite.width / bounds.width, sprite.height / bounds.height) * scale;
    const height = bounds.height * fit;
    this.shadows.draw(ctx, {
      image,
      bounds,
      x: sprite.x,
      y: sprite.y,
      // Overlap the flattened shadow with the base. Centring it below the
      // lowest root or foot leaves a visible gap beneath irregular silhouettes.
      groundY: sprite.grounded ? sprite.y + height * 0.38 : sprite.groundY,
      width: bounds.width * fit,
      height,
      angle: sprite.angle,
      opacity: sprite.opacity,
    });
  }

  private paintBuff(ctx: CanvasRenderingContext2D, sprite: BuffSprite): void {
    if (sprite.effect) {
      const time =
        this.currentOptions.accessible || this.currentOptions.quality === 'off'
          ? 0
          : this.scatter.clock;
      drawCloudArc(
        ctx,
        sprite.x,
        sprite.y,
        sprite.width * this.currentOptions.vfxScale,
        time,
      );
      return;
    }
    if (sprite.art) {
      ctx.drawImage(
        sprite.art,
        sprite.x - sprite.width / 2,
        sprite.y - sprite.height / 2,
        sprite.width,
        sprite.height,
      );
      return;
    }
    if (!sprite.url) return;
    if (sprite.halo === 'heavenbloom') {
      const art = this.image(sprite.url);
      if (!art) return;
      const animate = !this.currentOptions.accessible && this.currentOptions.quality !== 'off';
      drawHeavenbloomHalo(
        ctx,
        art,
        sprite.x,
        sprite.y,
        sprite.height * this.currentOptions.vfxScale,
        animate ? this.scatter.clock : 0,
      );
    }
    this.stamp(
      ctx,
      sprite.url,
      sprite.x,
      sprite.y,
      sprite.width,
      sprite.height,
      sprite.angle,
      sprite.opacity,
    );
    if (sprite.flash) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      this.stamp(
        ctx,
        sprite.url,
        sprite.x,
        sprite.y,
        sprite.width,
        sprite.height,
        sprite.angle,
        sprite.flash,
      );
      ctx.restore();
    }
  }

  private buffs(
    ctx: CanvasRenderingContext2D,
    body: ArenaBody,
    frame: ArenaFrame,
    front: boolean,
  ): void {
    for (const sprite of this.sampleBuffs(body, frame))
      if (!sprite.grounded && sprite.front === front) this.paintBuff(ctx, sprite);
  }

  private sampleBuffs(body: ArenaBody, frame: ArenaFrame): BuffSprite[] {
    const cached = this.buffSamples.get(body);
    if (cached?.frame === this.spriteFrame) return cached.sprites;
    const sprites: BuffSprite[] = [];
    const size = this.size(body.actor);
    let icon = 0;
    let ground = 0;
    const visuals = this.actorVisuals(body.actor);
    const combinedCannon = twinFragmentCannon(body.actor.buffs);
    for (const buff of visuals.buffs) {
      if (combinedCannon && buff.name === 'Splinter Bore') continue;
      const image = buff.combatImage;
      if (buff.stacks <= 0 || !image || !('image' in image)) continue;
      const url =
        ('imageOverrides' in image
          ? image.imageOverrides?.findLast((entry) => entry.stacks <= buff.stacks)?.image
          : undefined) ?? image.image;
      if (image.position === 'shield') {
        const incoming = frame.layers.findLast(
          (layer) => !layer.impacted && layer.event.attack && layer.event.target === body.actor.id,
        );
        const attacker = incoming ? this.motion.bodies.get(incoming.event.source) : undefined;
        sprites.push({
          url,
          ...this.shieldPlacement(body, image, attacker),
          flash: this.currentOptions.accessible ? 0 : body.hit * 1.5,
        });
      } else if (image.position === 'scatter') {
        const release = frame.layers.findLast(
          (layer) =>
            layer.event.source === body.actor.id && layer.event.emitterBuff?.name === buff.name,
        );
        for (const sprite of this.scatter.sample(
          buff.name,
          buff.stacks,
          this.scatter.clock,
          size,
          body.position,
          release?.elapsed,
          release ? releaseEmission(release.event) : 0,
          body.facing,
          body.actor.id,
        )) {
          sprites.push({
            url,
            x: sprite.x,
            y: sprite.y,
            width: sprite.size,
            height: sprite.size,
            angle: sprite.rotation,
            flash: sprite.flash,
            front: false,
            groundY: sprite.groundY,
          });
        }
      } else if (image.position === 'arc' || image.position === 'halo') {
        const count = Math.min(9, image.showSingleInstance ? 1 : buff.stacks);
        const overhead = image.position === 'arc' && image.overheadAim;
        const bladeAngle = image.position === 'arc' ? image.bladeAngle : undefined;
        const opponentId = body.actor.side === 'player' ? frame.scene.enemy : frame.scene.player;
        const opponent = overhead && opponentId ? this.motion.bodies.get(opponentId) : undefined;
        const raw =
          image.position === 'arc' && image.scaleExpression
            ? evalExpNoFloor(image.scaleExpression, buff.internalState ?? {})
            : (image.baseScale ?? 1) + buff.stacks * (image.stacksScale ?? 0);
        const base = Math.min(raw, (image.position === 'arc' ? image.maxScale : undefined) ?? 9);
        for (let i = 0; i < count && icon < 24; i++, icon++) {
          const halo = image.position === 'halo';
          const placement = this.arcPlacement(body, buff, i, count, halo, size);
          const attack = frame.layers.findLast(
            (layer) =>
              layer.event.source === body.actor.id &&
              isDancingWeaponAttack(layer.event) &&
              (buff.uniqueId
                ? layer.event.emitterBuff?.uniqueId === buff.uniqueId
                : layer.event.emitterBuff?.name === buff.name),
          );
          const aim = attack ? this.motion.aims.get(attack.event.id)?.to : undefined;
          const victim = attack ? this.motion.bodies.get(attack.event.target) : undefined;
          const targetGround = aim ?? opponent?.position;
          const target = targetGround && {
            x: targetGround.x,
            y: targetGround.y - this.size((victim ?? opponent)?.actor ?? body.actor) * 0.55,
          };
          const restAngle = overhead && target ? bladeAimAngle(placement, target, bladeAngle) : 0;
          const swipe =
            attack && aim && target
              ? dancingWeaponPose(
                  placement,
                  target,
                  attack.elapsed,
                  attack.event.contact,
                  attack.event.duration,
                  bladeAngle,
                  size * 0.65 * base * 0.35,
                  restAngle,
                )
              : undefined;
          const cannon = frame.layers.findLast(
            (layer) =>
              layer.event.source === body.actor.id &&
              (buff.uniqueId
                ? layer.event.emitterBuff?.uniqueId === buff.uniqueId
                : layer.event.emitterBuff?.name === buff.name) &&
              layer.event.selections.some(
                (selection) => selection.choreography.sequence?.kind === 'fragment-cannon',
              ),
          );
          const cannonAim = cannon ? this.motion.aims.get(cannon.event.id)?.to : undefined;
          const cannonAction = cannon?.event.selections.find(
            (selection) => selection.choreography.sequence?.kind === 'fragment-cannon',
          )?.choreography;
          const cannonAngle =
            cannonAim && cannon
              ? Math.atan2(
                  cannonAim.y -
                    this.size(this.motion.bodies.get(cannon.event.target)?.actor ?? body.actor) *
                      0.55 -
                    placement.y,
                  cannonAim.x - placement.x,
                )
              : undefined;
          const recoil =
            cannon && cannonAction ? fragmentCannonRecoil(cannonAction, cannon.elapsed) : 0;
          const cannonPose =
            cannonAngle === undefined
              ? undefined
              : {
                  x: placement.x - Math.cos(cannonAngle) * recoil,
                  y: placement.y - Math.sin(cannonAngle) * recoil,
                };
          const position =
            swipe ?? cannonPose ?? this.returningObject(body, buff, placement, frame);
          if (!position) continue;
          if (image.position === 'arc' && image.formationImage) {
            sprites.push({
              url: image.formationImage,
              x: placement.x,
              y: placement.y,
              width: size * 0.4 * base,
              height: size * 0.65 * base,
              angle: 0,
              front: true,
              groundY: overhead ? body.position.y : placement.y + size * 0.55,
            });
          }
          const effect = image.position === 'arc' ? image.effect : undefined;
          sprites.push({
            effect,
            url: effect
              ? undefined
              : buff === combinedCannon
                ? twinCannonImage
                : image.position === 'arc'
                  ? (image.weaponImage ?? url)
                  : url,
            ...position,
            width: size * (buff === combinedCannon ? 0.52 : 0.4) * base,
            height: size * 0.65 * base,
            angle:
              swipe?.angle ??
              cannonAngle ??
              (overhead || halo || isDancingWeapon(buff)
                ? restAngle
                : Math.cos(placement.phase) * 0.3),
            front: Boolean(swipe) || halo || Math.sin(placement.phase) > 0,
            groundY: overhead
              ? body.position.y +
                ((aim?.y ?? body.position.y) - body.position.y) * (swipe?.travel ?? 0)
              : position.y + size * (halo ? 1.18 : 0.55),
          });
        }
      } else if (image.position === 'ground') {
        const groundSize = size * 0.85;
        const targetScale = image.scaleExpression
          ? evalExpNoFloor(image.scaleExpression, buff.internalState ?? {})
          : (image.scale ?? 1) * Math.min(9, 1 + buff.stacks * (image.stacksScale ?? 0));
        const scale = image.upright
          ? this.followers.sample(
              `${this.groundKey(body.actor.id, buff)}:growth`,
              { x: targetScale, y: 0 },
              0.8,
              this.scatter.clock,
            ).x
          : targetScale;
        const position = this.groundPlacement(body, buff, ground++, size);
        if (buff.buffType === 'Fungal') {
          const key = `${body.actor.id}:${buff.uniqueId ?? buff.name}`;
          const growth = this.followers.sample(
            `${key}:growth`,
            { x: Math.min(300, buff.stacks), y: 0 },
            160,
            this.scatter.clock,
          ).x;
          sprites.push(
            ...fungalColony(key, growth, image, position, groundSize, this.currentOptions.vfxScale),
          );
          continue;
        }
        const spriteSize = groundSize * scale;
        sprites.push({
          url,
          ...position,
          y: position.y - (image.upright ? spriteSize * this.currentOptions.vfxScale * 0.5 : 0),
          width: spriteSize * (image.upright ? 1 : 2),
          height: spriteSize * (image.upright ? 1 : 0.5),
          front: false,
          groundY: position.y,
          grounded: true,
          halo: image.halo,
        });
      } else if (image.position === 'background' || image.position === 'foreground') {
        const scale =
          (image.scale ?? 1) * clamp(1 + buff.stacks * (image.stacksScale ?? 0), 0.1, 3);
        const position = this.followVisual(body, `${buff.uniqueId ?? buff.name}:backdrop`, {
          x: body.position.x,
          y: body.position.y - size * 0.5,
        });
        sprites.push({
          url,
          ...position,
          width: size * 2 * scale,
          height: size * 2 * scale,
          front: image.position === 'foreground',
          groundY: position.y + size * 0.5,
          opacity: (image.baseOpacity ?? 1) + buff.stacks * (image.stacksOpacity ?? 0),
        });
      }
    }
    for (const sprite of visuals.orbits) {
      const position = orbitPosition(sprite, this.scatter.clock * 1000);
      const placed = this.formationPoint(body, sprite, size, position);
      const buff =
        sprite.kind === 'formation' && sprite.buffIndex !== undefined
          ? body.actor.buffs[sprite.buffIndex]
          : undefined;
      const followed = buff ? this.returningObject(body, buff, placed, frame) : placed;
      if (!followed) continue;
      const groundY =
        body.position.y +
        position.y * (sprite.kind === 'formation' && sprite.sky ? 0.2 : size / 450);
      if (sprite.kind === 'formation') {
        const diameter = ((75 * size) / 450) * sprite.scale;
        sprites.push({
          url: sprite.image,
          ...followed,
          width: diameter,
          height: diameter,
          angle: position.angle,
          front: position.front,
          groundY,
        });
      } else {
        sprites.push({
          art: getDropletArt(1),
          ...followed,
          width: 40,
          height: 40,
          front: position.front,
          groundY,
        });
      }
    }
    this.buffSamples.set(body, { frame: this.spriteFrame, sprites });
    return sprites;
  }

  private overlay(
    ctx: CanvasRenderingContext2D,
    body: ArenaBody,
    portrait: ImageArt,
    width: number,
    height: number,
    x: number,
    y: number,
    frame: ArenaFrame,
  ): void {
    let incoming = this.opponentOverlays.get(frame.scene);
    if (!incoming) {
      incoming = new Map<string, Buff[]>();
      for (const source of frame.scene.actors) {
        if (!source.alive || source.waiting) continue;
        const target = source.side === 'player' ? frame.scene.enemy : frame.scene.player;
        if (!target) continue;
        for (const buff of source.buffs) {
          const image = buff.combatImage;
          if (buff.stacks <= 0 || image?.position !== 'overlay' || !image.onOpponent) continue;
          const entries = incoming.get(target) ?? [];
          entries.push(buff);
          incoming.set(target, entries);
        }
      }
      this.opponentOverlays.set(frame.scene, incoming);
    }
    const own = this.actorVisuals(body.actor).overlays;
    const projected = body.actor.alive ? incoming.get(body.actor.id) : undefined;
    const clock = frame.clock;
    for (const buff of projected ? own.concat(projected) : own) {
      const overlay = buff.combatImage;
      if (buff.stacks <= 0 || overlay?.position !== 'overlay') continue;
      const url =
        overlay.imageOverrides?.findLast((entry) => entry.stacks <= buff.stacks)?.image ??
        overlay.image;
      if (overlay.effect === 'creepingFrost') {
        const sheet = this.image(url, false);
        if (!sheet) continue;
        const now = this.scatter.clock;
        let growth = this.frostGrowth.get(body);
        if (!growth || growth.frame < this.spriteFrame - 1) {
          growth = { start: now, frame: this.spriteFrame };
          this.frostGrowth.set(body, growth);
        }
        growth.frame = this.spriteFrame;
        drawCreepingFrost(
          ctx,
          sheet.image,
          { x, y, width, height },
          buff.stacks,
          this.currentOptions.accessible ? 2 : now - growth.start,
        );
        continue;
      }
      const pattern = this.image(url);
      if (!pattern) continue;
      const w = Math.min(512, Math.ceil(width * 2)),
        h = Math.min(768, Math.ceil((width * portrait.bounds.height * 2) / portrait.bounds.width));
      const alpha = clamp(
        (overlay.baseOpacity ?? 0.3) + buff.stacks * (overlay.stacksOpacity ?? 0),
        0,
        1,
      );
      const scale = Math.max(
        0.1,
        (overlay.baseScale ?? 1) + buff.stacks * (overlay.stacksScale ?? 0),
      );
      const tile = h * scale;
      const duration = Math.max(
        0.1,
        (overlay.scroll?.duration ?? 10) / (1 + buff.stacks * (overlay.scroll?.stacksSpeedUp ?? 0)),
      );
      const scroll = overlay.scroll
        ? ((clock / duration) * tile * (overlay.scroll.direction === 'up' ? -1 : 1)) % tile
        : 0;
      if (!this.overlayUnavailable) {
        this.overlayMaterial ??= ArenaOverlayMaterial.create();
        if (!this.overlayMaterial) this.overlayUnavailable = true;
        else if (
          this.overlayMaterial.draw(
            portrait.image,
            portrait.bounds,
            pattern.image,
            w,
            h,
            tile,
            scroll,
            alpha,
          )
        ) {
          ctx.drawImage(this.overlayMaterial.canvas, 0, 0, w, h, x, y, width, height);
          continue;
        }
      }
      const key = `${body.actor.id}:${buff.uniqueId ?? buff.name}`;
      let surface = this.overlays.get(key);
      if (!surface || surface.url !== url) {
        const canvas = surface?.canvas ?? document.createElement('canvas');
        const context = canvas.getContext('2d');
        const repeat = context?.createPattern(pattern.image, 'repeat');
        if (!repeat) continue;
        surface = { canvas, pattern: repeat, transform: new DOMMatrix(), url };
      }
      // Breathing stretches the final image. Its backing bitmap stays the same size.
      if (surface.canvas.width !== w || surface.canvas.height !== h) {
        surface.canvas.width = w;
        surface.canvas.height = h;
        surface.paintKey = undefined;
      }
      this.overlays.delete(key);
      this.overlays.set(key, surface);
      if (this.overlays.size > 32) {
        const oldest = this.overlays.keys().next();
        if (!oldest.done) this.overlays.delete(oldest.value);
      }
      const paintKey = `${portrait.image.src}:${portrait.bounds.x}:${portrait.bounds.y}:${portrait.bounds.width}:${portrait.bounds.height}:${scroll}:${scale}:${alpha}`;
      if (surface.paintKey !== paintKey) {
        const paint = surface.canvas.getContext('2d');
        if (!paint) continue;
        paint.globalCompositeOperation = 'source-over';
        paint.globalAlpha = 1;
        paint.clearRect(0, 0, w, h);
        paint.drawImage(
          combatDrawSource(portrait.image),
          portrait.bounds.x,
          portrait.bounds.y,
          portrait.bounds.width,
          portrait.bounds.height,
          0,
          0,
          w,
          h,
        );
        paint.globalCompositeOperation = 'source-in';
        paint.globalAlpha = alpha;
        surface.transform.a = surface.transform.d = tile / pattern.image.height;
        surface.transform.f = scroll;
        surface.pattern.setTransform(surface.transform);
        paint.fillStyle = surface.pattern;
        paint.fillRect(0, 0, w, h);
        surface.paintKey = paintKey;
      }
      ctx.drawImage(surface.canvas, x, y, width, height);
    }
  }

  private avatarEffect(
    body: ArenaBody,
    portrait: ArenaPortrait,
    clock: number,
  ): HTMLCanvasElement | undefined {
    const effect = this.actorVisuals(body.actor).effect;
    let shader = this.shaders.get(body.actor.id);
    if (!effect) {
      if (shader) {
        shader.registration.dispose();
        this.shaders.delete(body.actor.id);
      }
      return;
    }
    if (!shader) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 512;
      const registration = registerShaderCanvas(
        canvas,
        portrait.image,
        Object.values(body.actor.portraits).map((pose) => pose.image),
        undefined,
        { offscreen: true },
        () => this.invalidate(),
      );
      if (!registration) return;
      shader = { canvas, registration, image: portrait.image, effect };
      registration.setEffect(effect);
      this.shaders.set(body.actor.id, shader);
    }
    if (shader.image !== portrait.image) {
      shader.registration.setImage(portrait.image, 0);
      shader.image = portrait.image;
    }
    if (shader.effect !== effect) {
      shader.registration.setEffect(effect);
      shader.effect = effect;
    }
    shader.registration.setTime(clock);
    return shader.registration.isReady() ? shader.canvas : undefined;
  }
}
