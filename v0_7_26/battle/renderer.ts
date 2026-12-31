import { drawAnnihilation } from '../screens/combat/vfx/annihilation';
import type {
  BattleEncounter,
  BattlePosition,
  BattleUnit,
} from '../types/battle';
import type { BattleArt, BattleRange, BattleRole, BattleSchool } from '../types/battleArt';
import type { VfxIdentity } from '../types/vfx';
import { elementToColour, elementToColourRaw } from '../types/element';
import strikerSymbol from '../assets/ui/battle/roles/role-symbol-striker.webp';
import protectorSymbol from '../assets/ui/battle/roles/role-symbol-protector.webp';
import controllerSymbol from '../assets/ui/battle/roles/role-symbol-controller.webp';
import enhancerSymbol from '../assets/ui/battle/roles/role-symbol-enhancer.webp';
import summonerSymbol from '../assets/ui/battle/roles/role-symbol-summoner.webp';
import fistBadge from '../assets/ui/battle/schools/fist.png';
import bloodBadge from '../assets/ui/battle/schools/blood.png';
import blossomBadge from '../assets/ui/battle/schools/blossom.png';
import cloudBadge from '../assets/ui/battle/schools/cloud.png';
import weaponBadge from '../assets/ui/battle/schools/weapon.png';
import celestialBadge from '../assets/ui/battle/schools/celestial.png';
import enlightenmentBadge from '../assets/ui/battle/schools/enlightenment.png';
import illusionBadge from '../assets/ui/battle/schools/illusion.png';
import fateBadge from '../assets/ui/battle/schools/fate.png';
import neutralBadge from '../assets/ui/battle/schools/none.png';
import type {
  BattleActor,
  BattleSnapshot,
  BattleVisualEvent,
} from '../types/battleSimulation';
import { BATTLE_RANGE, clamp } from './rules';
import { getBattleTargetting, getBattleArtResource } from './targetting';
import { resolveImagePack } from '../util/resolveImagePack';
import {
  ensureActionArt,
  drawVfxIdentity,
  drawVfxIdentityBody,
  ensureIdentityArt,
  retainCombatVfxResources,
} from '../screens/combat/vfx/vfxRenderer';
import { COMBAT_VFX_TEMPO_MS } from '../screens/combat/vfx/techniquePlayback';
import { selectBattleArtVfx, battleVfxEvents } from './vfx';

import { ARENA_HEIGHT, ARENA_WIDTH, battleCanvasTransform } from './camera';
import type { BattleCamera } from './camera';
import { projectBattlePosition } from './arenaGeometry';
import { drawBattleTreasureVfx } from './treasureVfx';
import { battleTreasureArt } from './treasures';
import { battleArenas } from './arenas';
import { battleDeathMotion, BATTLE_DEATH_DURATION } from './deathMotion';
import {
  BattleDeploymentFlights,
  battleDeploymentMotion,
} from './deploymentMotion';
import type { BattleDeploymentPose } from './deploymentMotion';
import { swordFlight } from '../data/vfx/materials/sword-flight';
import { battlePortraitSize } from './portraitSize';
import { PLAYER_BATTLE_ID } from './playerProgression';
import { BattleBarAnimator } from './barAnimation';
import { barrierBarColours, BattleBarArtwork, qiBarColours } from './barStyle';
import { phaseColors } from '../screens/combat/phaseBarStyle';
import energyOverlay from '../assets/ui/energyOverlay.png';
import { battleBuffMap } from '../data/battleArts/battleBuffs';
import { CATEGORY_OUTLINE_COLOUR } from '../util/buffCategory';
import { formatNumber } from '../util/formatNumber';
import { battleSchoolIdentity } from './schoolIdentity';
import { BattleGroundRenderer } from './groundEffectsRenderer';
import { stormMantle } from '../data/battleArts/cloud/sharedBuffs/stormMantle';
import { hoarfrost } from '../data/battleArts/cloud/hoarfrost/hoarfrost';
import { BattleStormMantles } from './stormVfx';
import { mirrorSprite } from '../data/vfx/sprites/mirror';
import { drawBattleInscriptions } from './inscriptionVfx';
import { drawBattleFateLinks } from './fateVfx';
import { drawBattleActions, type BattleActionDraw } from './actionRenderer';
import { BattleStaticArtwork } from './staticArtwork';
import { BattleImages, type BattleImage } from './images';
import { battleActionLights, createBattleLight } from './actionLights';
import { BattleLighting } from './lighting';

const allyHealthBarColours = {
  dark: 'hsl(120, 65%, 20%)',
  mid: 'hsl(120, 65%, 30%)',
  bright: 'hsl(120, 65%, 42%)',
  border: 'hsl(120, 60%, 48%)',
};
const enemyHealthBarColours = phaseColors(0);
export const schoolColours: Record<BattleSchool | 'none', string> = {
  fist: '#edc069',
  blood: '#e57e81',
  blossom: '#eeb5c1',
  cloud: '#9dc9e6',
  weapon: '#bdcdd5',
  celestial: '#e8dfad',
  enlightenment: '#9cdab8',
  illusion: '#c3a9ed',
  fate: '#e6c6ba',
  none: '#b7b5a5',
};
const schoolBackgroundColours: Record<BattleSchool | 'none', string> = {
  ...schoolColours,
  ...elementToColourRaw,
};
export const schoolBackgrounds: Record<BattleSchool | 'none', string> = {
  ...elementToColour,
  enlightenment: `radial-gradient(${schoolColours.enlightenment} 50%, black)`,
  illusion: `radial-gradient(${schoolColours.illusion} 50%, black)`,
  fate: `radial-gradient(${schoolColours.fate} 50%, black)`,
};
export const roleSymbols: Record<BattleRole, string> = {
  striker: strikerSymbol,
  protector: protectorSymbol,
  controller: controllerSymbol,
  enhancer: enhancerSymbol,
  summoner: summonerSymbol,
};
export const schoolBadges: Record<BattleSchool | 'none', string> = {
  fist: fistBadge,
  blood: bloodBadge,
  blossom: blossomBadge,
  cloud: cloudBadge,
  weapon: weaponBadge,
  celestial: celestialBadge,
  enlightenment: enlightenmentBadge,
  illusion: illusionBadge,
  fate: fateBadge,
  none: neutralBadge,
};
export const roleIconOutline =
  'drop-shadow(1px 0 0 rgba(0,0,0,0.5)) drop-shadow(-1px 0 0 rgba(0,0,0,0.5)) drop-shadow(0 1px 0 rgba(0,0,0,0.5)) drop-shadow(0 -1px 0 rgba(0,0,0,0.5))';

type VisibleUnit = BattleUnit &
  Partial<Pick<BattleActor, 'cast' | 'statuses' | 'defeated' | 'creation'>>;
export interface BattlefieldFrame {
  encounter: BattleEncounter;
  units: VisibleUnit[];
  snapshot?: BattleSnapshot;
  time?: number;
  preparation: boolean;
  /** Defaults on. Allows presentation previews to compare the original artwork. */
  lighting?: boolean;
  camera?: BattleCamera;
  selected?: number;
  rangePreviewRosterUnitId?: string;
  rangePreviewRange?: BattleRange;
  placement?: { unit: BattleUnit; valid: boolean };
  onDeploymentFlight?: () => void;
}

/** Presentation owns its interpolation and cosmetic variants. It never advances simulation RNG. */
export class BattleRenderer {
  private images = new BattleImages();
  private preparedArts = new Set<BattleArt>();
  private preparedIdentities = new Set<VfxIdentity>();
  private bars = new BattleBarAnimator();
  private barArtwork = new BattleBarArtwork();
  private ground = new BattleGroundRenderer();
  private mantles = new BattleStormMantles();
  private staticArtwork = new BattleStaticArtwork();
  private lighting = new BattleLighting();
  private positions = new Map<number, BattlePosition>();
  private movingBars = new Set<number>();
  private unitsById = new Map<number, VisibleUnit>();
  private defeats = new Map<number, BattleVisualEvent>();
  private recentReleases = new Map<number, BattleVisualEvent>();
  private recentHits = new Map<number, BattleVisualEvent>();
  private deploymentFlights = new BattleDeploymentFlights<VisibleUnit>();
  private previousTime = 0;
  private fontFamily = 'normalFont, fancyFont, sans-serif';
  private unitScale: BattlePosition = { x: 1, y: 1 };
  private playerPortraitScale = 1;

  private image(url: string, crop = false): BattleImage | undefined {
    return this.images.get(url, crop);
  }

  private drawImage(
    ctx: CanvasRenderingContext2D,
    url: string,
    x: number,
    y: number,
    width: number,
    height: number,
    alpha = 1,
  ): void {
    const image = this.image(url)?.image;
    if (!image) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.drawImage(image, x, y, width, height);
    ctx.restore();
  }

  retainResources(): () => void {
    // Re-entering battle can reuse decoded sheets and GPU textures instead of rebuilding them.
    const release = retainCombatVfxResources(30_000);
    this.ground.prepare();
    // A layout draw may have prepared art before the previous screen released its resources.
    this.preparedArts.clear();
    this.preparedIdentities.clear();
    return () => {
      this.preparedArts.clear();
      this.preparedIdentities.clear();
      this.lighting.dispose();
      release();
    };
  }

  resetScene(): void {
    this.bars.clear();
    this.ground.clear();
    this.positions.clear();
    this.movingBars.clear();
    this.unitsById.clear();
    this.defeats.clear();
    this.recentReleases.clear();
    this.recentHits.clear();
    this.deploymentFlights = new BattleDeploymentFlights<VisibleUnit>();
    this.previousTime = 0;
  }

  setDeploymentReturnPosition(
    rosterUnitId: string,
    position: BattlePosition,
  ): void {
    this.deploymentFlights.setReturnPosition(rosterUnitId, position);
  }

  private prepareArt(art: BattleArt): void {
    if (this.preparedArts.has(art)) return;
    this.preparedArts.add(art);
    const selections = [
      ...selectBattleArtVfx(art, false),
      ...selectBattleArtVfx(art, true),
    ];
    void ensureActionArt(selections, 2048).catch((error: unknown) =>
      console.warn(`Could not prepare battle VFX for ${art.name}`, error),
    );
  }

  draw(
    canvas: HTMLCanvasElement,
    frame: BattlefieldFrame,
    wallTime: number,
  ): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.fontFamily = getComputedStyle(canvas).fontFamily;
    const rect = canvas.getBoundingClientRect(),
      ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(rect.width * ratio),
      height = Math.round(rect.height * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    // Resizing resets canvas state. Use high-quality downsampling at every zoom level.
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    this.unitScale = { x: 1, y: 1 };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const viewport = battleCanvasTransform(width, height);
    const camera = frame.camera ?? { x: 0, y: 0, zoom: 1 };
    ctx.setTransform(
      viewport.scale,
      0,
      0,
      viewport.scale,
      viewport.x,
      viewport.y,
    );
    ctx.translate(camera.x, camera.y);
    ctx.scale(camera.zoom, camera.zoom);
    const arenaImage = battleArenas[frame.encounter.arena ?? 'courtyard'].image;
    const arena = arenaImage ? this.image(arenaImage)?.image : undefined;
    const normalMap = frame.lighting === false ? undefined :
      this.image(battleArenas[frame.encounter.arena ?? 'courtyard'].normalMap)?.image;
    const dt = Math.min(0.1, Math.max(0, wallTime - this.previousTime));
    this.previousTime = wallTime;
    const time = frame.time ?? (frame.snapshot?.tick ?? 0) / 30;
    this.unitsById.clear();
    this.defeats.clear();
    this.recentReleases.clear();
    this.recentHits.clear();
    for (const unit of frame.units) this.unitsById.set(unit.id, unit);
    for (const event of frame.snapshot?.visuals ?? []) {
      if (event.kind === 'defeat') this.defeats.set(event.target, event);
      if (event.kind === 'release' && time - event.time < 0.25) this.recentReleases.set(event.caster, event);
      if (event.kind === 'damage' && time - event.time < 0.12) this.recentHits.set(event.target, event);
    }
    const vfxEvents = battleVfxEvents(frame.snapshot?.visuals ?? [], frame.units);
    const actions: Parameters<BattleActionDraw>[] = [];
    this.drawReleases(ctx, frame, time, wallTime, vfxEvents, (...args) => actions.push(args));
    if (frame.snapshot)
      drawBattleTreasureVfx(
        ctx,
        frame.snapshot,
        time,
        wallTime,
        this.unitScale,
        vfxEvents,
        (...args) => actions.push(args),
      );
    const impacts = frame.lighting === false ? undefined :
      new Map((frame.snapshot?.visuals ?? []).map(event => [event.id, event.impact]));
    const lights = impacts ? actions.flatMap(([selection, cast, age]) =>
      battleActionLights(selection, cast, age, impacts.get(cast.id)),
    ) : [];
    for (const field of frame.lighting === false ? [] : (frame.snapshot?.fields ?? [])) {
      const caster = this.unitsById.get(field.context.caster);
      const identity = field.effect.vfx;
      if (!caster || !identity?.lighting) continue;
      const point = projectBattlePosition(
        field.effect.followsCaster ? caster.position : field.position,
        frame.encounter,
      );
      const age = Math.max(0, time - (field.starts ?? time));
      const remaining = Math.max(0, (field.expires ?? time + 1) - time);
      const size = Math.max(0, ...identity.layers.map(layer => Math.max(layer.width, layer.height) * (layer.scale ?? 1)));
      const light = createBattleLight(
        identity.lighting, point.x, point.y, 30, size,
        0.35 * Math.min(1, age / 0.15, remaining / 0.2),
      );
      if (light) lights.push(light);
    }
    this.lighting.begin(ctx, lights);
    if (arena) {
      this.staticArtwork.drawArena(ctx, arena);
      this.lighting.surface(
        ctx,
        arena,
        { x: 0, y: 0, width: arena.width, height: arena.height },
        { x: 0, y: 0, width: ARENA_WIDTH, height: ARENA_HEIGHT },
        undefined,
        normalMap,
      );
    }
    if (frame.preparation)
      this.deployment(ctx, frame.encounter, !!frame.placement);
    const visibleUnits = frame.units.filter(unit => {
      if (unit.hp > 0 || frame.preparation) return true;
      const defeat = this.defeats.get(unit.id);
      return defeat !== undefined && time - defeat.time < BATTLE_DEATH_DURATION;
    });
    if (!frame.preparation)
      this.ground.draw(
        ctx,
        frame.snapshot?.visuals ?? [],
        frame.encounter,
        time,
      );
    if (frame.rangePreviewRosterUnitId) {
      const source = frame.units.find(
        (unit) => unit.rosterUnitId === frame.rangePreviewRosterUnitId,
      );
      if (source && frame.rangePreviewRange)
        this.rangePreview(ctx, source, frame.encounter, frame.rangePreviewRange);
    }
    for (const unit of visibleUnits)
      for (const art of Object.values(unit.definition.arts)) {
        if (art) this.prepareArt(art);
      }
    for (const treasure of frame.snapshot?.treasures ?? [])
      this.prepareArt(battleTreasureArt(treasure.definition));
    for (const field of frame.snapshot?.fields ?? []) {
      const caster = this.unitsById.get(field.context.caster);
      if (!caster) continue;
      const point = projectBattlePosition(
        field.effect.followsCaster ? caster.position : field.position,
        frame.encounter,
      );
      const shape = field.shape;
      const growth =
        (field.effect.growth?.radiusPerSecond ?? 0) *
        Math.max(0, time - (field.starts ?? time));
      const radius =
        shape && shape.kind !== 'line' ? (shape.radius + growth) * 70 : 130;
      const identity = field.effect.vfx;
      if (identity) {
        if (!this.preparedIdentities.has(identity)) {
          this.preparedIdentities.add(identity);
          void ensureIdentityArt([identity]).catch((error: unknown) =>
            console.warn(`Could not prepare field VFX ${identity.name}`, error),
          );
        }
        const age = Math.max(0, time - (field.starts ?? time));
        const remaining = Math.max(0, (field.expires ?? time + 1) - time);
        ctx.save();
        ctx.translate(point.x, point.y);
        ctx.globalAlpha *= Math.min(1, age / 0.15, remaining / 0.2);
        drawVfxIdentity(ctx, identity, wallTime, field.id, false);
        drawVfxIdentity(ctx, identity, wallTime, field.id, true);
        ctx.restore();
        continue;
      }
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = schoolColours[caster.school];
      ctx.beginPath();
      ctx.ellipse(point.x, point.y, radius, radius * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (frame.preparation) {
      const flightStarted = this.deploymentFlights.update(
        frame.units,
        wallTime,
        (unit) => {
          const pack = resolveImagePack(unit.definition.image, {
            ...unit.variables,
            hp: unit.hp,
            barrier: unit.barrier,
          });
          const portrait = this.image(pack.idle, true);
          const sword = this.image(swordFlight.image);
          return !!portrait && !!sword;
        },
      );
      if (flightStarted) frame.onDeploymentFlight?.();
    }
    if (!frame.preparation && frame.snapshot)
      drawBattleFateLinks(ctx, frame.snapshot, frame.units, frame.encounter, time, wallTime);
    this.mantles.prepare(
      ctx,
      [...visibleUnits, ...(frame.placement ? [frame.placement.unit] : [])].flatMap((unit) => {
        if (
          unit.hp <= 0 ||
          unit.ownerId !== undefined ||
          unit.definition.arts.martial.school !== 'cloud'
        ) return [];
        const resource = getBattleArtResource(unit.definition.arts.martial);
        return [
          {
            seed: unit.id,
            stacks: unit.resources[stormMantle.name]?.stacks ?? 0,
            charge: resource ? (unit.resources[resource]?.stacks ?? 0) : 0,
            frost: resource === hoarfrost.name,
          },
        ];
      }),
      wallTime,
    );
    const sorted = [
      ...visibleUnits.filter(
        (unit) =>
          !frame.placement?.unit.rosterUnitId ||
          unit.rosterUnitId !== frame.placement.unit.rosterUnitId,
      ),
      ...(frame.preparation ? this.deploymentFlights.departing() : []),
    ].sort(
      (a, b) =>
        projectBattlePosition(a.position, frame.encounter).y -
          projectBattlePosition(b.position, frame.encounter).y || a.id - b.id,
    );
    for (const [selection, cast, age] of actions) {
      if (selection.choreography.sequence?.kind !== 'annihilation') continue;
      drawAnnihilation(ctx, selection.choreography, cast, age, 'ground');
      cast.groundDrawn = true;
    }
    const flying = new Set<VisibleUnit>();
    for (const unit of sorted) {
      const flight = frame.preparation
        ? this.deploymentFlights.flight(unit, wallTime)
        : undefined;
      const point = projectBattlePosition(unit.position, frame.encounter);
      // Convert the visible canvas edge through both transforms, including letterboxing and pan.
      const left =
        (-viewport.x / viewport.scale - camera.x) / camera.zoom - 180;
      const pose = flight
        ? battleDeploymentMotion(
            flight.direction,
            flight.elapsed,
            Math.max(180, point.x - left),
          )
        : undefined;
      if (pose) flying.add(unit);
      this.unit(ctx, unit, frame, dt, wallTime, pose);
    }
    if (frame.placement) {
      const { unit, valid } = frame.placement;
      ctx.save();
      ctx.globalAlpha = 0.6;
      this.unit(ctx, unit, frame, dt, wallTime);
      ctx.restore();
      const point = projectBattlePosition(unit.position, frame.encounter);
      ctx.strokeStyle = valid ? '#edc069' : '#f07168';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(
        point.x,
        point.y,
        49 * this.unitScale.x,
        19 * this.unitScale.y,
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
    this.lighting.draw(ctx);
    drawBattleActions(ctx, wallTime, (draw) => {
      for (const args of actions) draw(...args);
    });
    for (const event of frame.snapshot?.visuals ?? [])
      this.effect(ctx, event, time, frame);
    // Bars remain above all sprites and transient effects.
    for (const unit of sorted)
      if (unit.hp > 0 && !flying.has(unit))
        this.bar(ctx, unit, frame, wallTime);
  }

  private deployment(
    ctx: CanvasRenderingContext2D,
    encounter: BattleEncounter,
    dragging: boolean,
  ): void {
    const area = encounter.deploymentArea;
    const corners = [
      { x: area.x, y: area.y },
      { x: area.x + area.width, y: area.y },
      { x: area.x + area.width, y: area.y + area.depth },
      { x: area.x, y: area.y + area.depth },
    ].map((point) => projectBattlePosition(point, encounter));
    ctx.save();
    ctx.strokeStyle = dragging ? '#ffe2a0' : '#edc069';
    ctx.lineWidth = dragging ? 4 : 2.5;
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath();
    corners.forEach((point, index) =>
      index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y),
    );
    ctx.closePath();
    ctx.fill();
    if (dragging) {
      ctx.fillStyle = 'rgba(237,192,105,.12)';
      ctx.fill();
      ctx.shadowColor = '#edc069';
      ctx.shadowBlur = 20;
    }
    ctx.stroke();
    ctx.restore();
  }

  private rangePreview(
    ctx: CanvasRenderingContext2D,
    unit: VisibleUnit,
    encounter: BattleEncounter,
    range: BattleRange,
  ): void {
    const radius = BATTLE_RANGE[range];
    const colour = range === 'far' ? '#8de1e4' : '#ffe07b';
    const segments = 64;
    ctx.save();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 7]);
    ctx.shadowColor = '#17130dcc';
    ctx.shadowBlur = 5;
    ctx.beginPath();
    for (let index = 0; index <= segments; index++) {
      const angle = (index / segments) * Math.PI * 2;
      const point = projectBattlePosition(
        {
          x: unit.position.x + Math.cos(angle) * radius,
          y: unit.position.y + Math.sin(angle) * radius,
        },
        encounter,
      );
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  private unit(
    ctx: CanvasRenderingContext2D,
    unit: VisibleUnit,
    frame: BattlefieldFrame,
    dt: number,
    wallTime: number,
    flight?: BattleDeploymentPose,
  ): void {
    const point = projectBattlePosition(unit.position, frame.encounter),
      prior = this.positions.get(unit.id) ?? point;
    const smoothing = frame.preparation ? 1 : 1 - Math.exp(-dt * 22);
    const interpolated = {
      x: prior.x + (point.x - prior.x) * smoothing,
      y: prior.y + (point.y - prior.y) * smoothing,
    };
    if (
      Math.abs(interpolated.x - prior.x) > 0.000001 ||
      Math.abs(interpolated.y - prior.y) > 0.000001
    )
      this.movingBars.add(unit.id);
    else this.movingBars.delete(unit.id);
    this.positions.set(unit.id, interpolated);
    const time = frame.time ?? (frame.snapshot?.tick ?? 0) / 30;
    const defeated = this.defeats.get(unit.id);
    if (
      unit.hp <= 0 &&
      (!defeated || time - defeated.time >= BATTLE_DEATH_DURATION)
    )
      return;
    if (unit.hp <= 0 && defeated && unit.creation?.reflection) {
      const sheet = this.image(mirrorSprite.image)?.image;
      const age = (time - defeated.time) / BATTLE_DEATH_DURATION;
      if (sheet && age >= 0 && age < 1) {
        const width = sheet.width / mirrorSprite.columns;
        const frame = Math.min(mirrorSprite.frames - 1, Math.floor(age * mirrorSprite.frames));
        ctx.save();
        ctx.globalAlpha *= 1 - age;
        ctx.drawImage(sheet, frame * width, 0, width, sheet.height,
          point.x - 48 * this.unitScale.x, point.y - 90 * this.unitScale.y,
          96 * this.unitScale.x, 96 * this.unitScale.y);
        ctx.restore();
      }
      return;
    }
    const death =
      unit.hp <= 0 && defeated
        ? battleDeathMotion(defeated, time, frame.encounter)
        : undefined;
    // Keep the stored interpolation position on the battlefield. Flight is a draw offset.
    const position = {
      x: interpolated.x + (death?.x ?? 0) + (flight?.x ?? 0),
      y: interpolated.y + (death?.y ?? 0) - (flight?.lift ?? 0),
    };
    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.scale(this.unitScale.x, this.unitScale.y);
    ctx.translate(-position.x, -position.y);
    if (death) ctx.globalAlpha *= death.opacity;
    const size = (unit.ownerId ? 64 : 100) * (unit.definition.scale ?? 1);
    const identity =
      !flight && unit.hp > 0 ? battleSchoolIdentity(unit) : undefined;
    if (identity && !this.preparedIdentities.has(identity)) {
      this.preparedIdentities.add(identity);
      void ensureIdentityArt([identity]).catch((error: unknown) =>
        console.warn(
          `Could not prepare battle identity ${identity.name}`,
          error,
        ),
      );
    }
    if (flight)
      this.drawDeploymentSword(
        ctx,
        position.x,
        position.y + flight.lift - flight.swordLift + 4,
        flight,
        wallTime,
      );
    if (!flight) {
      ctx.fillStyle =
        unit.side === 'ally' ? 'rgba(23,19,15,.8)' : 'rgba(0,0,0,.28)';
      ctx.beginPath();
      ctx.ellipse(
        position.x,
        position.y,
        size * 0.29,
        size * 0.095,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      if (!unit.ownerId && unit.side === 'ally') {
        ctx.strokeStyle = '#9a783f';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      if (frame.selected === unit.id) {
        ctx.strokeStyle = '#f5d481';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(
          position.x,
          position.y,
          size * 0.31,
          size * 0.12,
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
    }
    // Activation progress belongs on the ground, beneath the portrait and school badge.
    if (unit.cast) {
      const duration = unit.cast.ends - unit.cast.starts;
      const progress =
        duration > 0 ? clamp((time - unit.cast.starts) / duration, 0, 1) : 1;
      ctx.strokeStyle =
        schoolColours[unit.cast.context.art?.school ?? unit.school];
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(
        position.x,
        position.y,
        38,
        13,
        0,
        -Math.PI / 2,
        -Math.PI / 2 + progress * Math.PI * 2,
      );
      ctx.stroke();
    }
    const pack = resolveImagePack(unit.definition.image, {
      ...unit.variables,
      hp: unit.hp,
      barrier: unit.barrier,
    });
    const player = unit.rosterUnitId === PLAYER_BATTLE_ID;
    if (player) this.playerPortraitScale = pack.idleScale;
    const lastRelease = this.recentReleases.get(unit.id);
    const lastHit = this.recentHits.get(unit.id);
    const activeArt = unit.cast
      ? unit.cast.context.art
      : lastRelease
        ? lastRelease.art
        : undefined;
    const requestedPose =
      death || lastHit
        ? 'hit'
        : activeArt
          ? activeArt.role === 'protector'
            ? 'defensive'
            : getBattleTargetting(activeArt).target === 'enemy'
              ? unit.id % 2
                ? 'aggressive'
                : 'offensive'
              : 'support'
          : 'idle';
    const idle = this.image(pack.idle, true);
    const posed = this.image(pack[requestedPose], true);
    // Keep the visible portrait while a newly used combat pose loads.
    const image = posed ?? idle;
    const pose = posed ? requestedPose : 'idle';
    if (image && idle) {
      const bounds = image.bounds ?? {
        x: 0,
        y: 0,
        width: image.image.width,
        height: image.image.height,
      };
      // Regular units breathe with their feet planted. Summoned units float.
      const phase =
        ((wallTime + Math.abs(unit.id) * 0.37) /
          (4.5 + Math.abs(unit.id % 11) / 10)) %
        1;
      const breath =
        phase < 0.25
          ? phase / 0.25
          : phase < 0.3
            ? 1
            : phase < 0.6
              ? (0.6 - phase) / 0.3
              : 0;
      const dimensions = battlePortraitSize(
        image,
        idle,
        size,
        pack[`${pose}Scale`],
        // Player pose scales are absolute. Normalising by idle would cancel the upload's scale.
        player ? 1 : pack.idleScale,
      );
      const height =
          dimensions.height *
          (pose === 'idle' && !unit.ownerId ? 1 + breath * 0.01 : 1),
        width = dimensions.width;
      const float = unit.ownerId ? Math.sin(wallTime * 2 + unit.id) * 1.3 : 0;
      ctx.save();
      ctx.translate(position.x, position.y + (death ? -death.lift : float));
      if (unit.creation?.reflection) {
        // Reflections have no school identity. Leave room for their orbiting
        // inscriptions, but keep the tint's intermediate surface local to the sprite.
        const padding = Object.entries(unit.resources).some(
          ([name, resource]) => resource.stacks > 0 && battleBuffMap[name]?.inscription,
        )
          ? 64
          : 1;
        ctx.beginPath();
        ctx.rect(-width / 2 - padding, -height - padding, width + padding * 2, height + padding * 2);
        ctx.clip();
        ctx.globalAlpha *= 0.62;
        ctx.filter = 'saturate(0.45) hue-rotate(25deg)';
      }
      if (death) ctx.rotate(death.rotation);
      if (unit.side === 'enemy') ctx.scale(-1, 1);
      const drawIdentity = (front: boolean) => {
        if (unit.hp > 0) {
          const inscriptions = Object.entries(unit.resources).flatMap(([name, state]) => {
            const inscription = battleBuffMap[name]?.inscription;
            if (!inscription || state.stacks <= 0) return [];
            const icon = this.image(inscription.icon)?.image;
            if (!icon) return [];
            const placed = Math.max(-10, ...Object.values(state.sources ?? {}).map(source => source.context.values.time ?? -10));
            return [{ ...inscription, image: icon, stacks: state.stacks, age: time - placed }];
          });
          drawBattleInscriptions(ctx, wallTime, unit.id, height, inscriptions, front);
        }
        if (
          !flight &&
          unit.hp > 0 &&
          unit.ownerId === undefined &&
          unit.definition.arts.martial.school === 'cloud'
        ) {
          ctx.save();
          ctx.translate(0, 53 - height * 0.7);
          this.mantles.draw(ctx, unit.id, front);
          ctx.restore();
        }
        if (!identity) return;
        // Portraits are cropped for sizing. Body masks still use the full source image.
        // Apply breathing after mask lookup so it cannot create a new cached mask every frame.
        ctx.save();
        ctx.scale(1, height / dimensions.height);
        drawVfxIdentityBody(
          ctx,
          identity,
          image.image,
          -width / 2 - (bounds.x * width) / bounds.width,
          -dimensions.height - (bounds.y * dimensions.height) / bounds.height,
          (image.image.width * width) / bounds.width,
          (image.image.height * dimensions.height) / bounds.height,
          front,
        );
        ctx.restore();
        ctx.save();
        ctx.scale(size / 100, size / 100);
        drawVfxIdentity(ctx, identity, wallTime, unit.id, front);
        ctx.restore();
      };
      drawIdentity(false);
      ctx.drawImage(
        image.image,
        bounds.x,
        bounds.y,
        bounds.width,
        bounds.height,
        -width / 2,
        -height,
        width,
        height,
      );
      this.lighting.surface(
        ctx,
        image.image,
        bounds,
        { x: -width / 2, y: -height, width, height },
        position.y,
      );
      drawIdentity(true);
      ctx.restore();
    }
    if (!flight && !unit.ownerId) {
      this.staticArtwork.drawBadge(
        ctx,
        unit.school,
        {
          colour:
            unit.school === 'none'
              ? 'rgb(53, 53, 53)'
              : schoolBackgroundColours[unit.school],
          centreStop: unit.school === 'celestial' ? 0.3 : 0.5,
          outerStop: unit.school === 'none' ? 0.85 : 1,
          ornament: this.image(schoolBadges[unit.school])?.image,
          role: this.image(roleSymbols[unit.role])?.image,
          outline: roleIconOutline,
          selected: frame.selected === unit.id,
        },
        position.x,
        position.y + 5,
      );
    }
    ctx.restore();
  }

  private drawDeploymentSword(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    flight: BattleDeploymentPose,
    time: number,
  ): void {
    const image = this.image(swordFlight.image)?.image;
    const content = swordFlight.content;
    if (!image || !content) return;
    const frame =
      Math.floor(time * (swordFlight.framesPerSecond ?? 11)) %
      swordFlight.frames;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(
      (flight.direction === 'leave' ? -1 : 1) * flight.swordScale,
      flight.swordScale,
    );
    ctx.globalAlpha *= flight.swordOpacity;
    ctx.shadowColor = '#d5f3ff';
    ctx.shadowBlur = 12;
    ctx.drawImage(
      image,
      frame * (image.width / swordFlight.columns) + content.x,
      content.y,
      content.width,
      content.height,
      -75,
      -7,
      150,
      28,
    );
    ctx.restore();
  }

  private bar(
    ctx: CanvasRenderingContext2D,
    unit: VisibleUnit,
    frame: BattlefieldFrame,
    wallTime: number,
  ): void {
    const position =
      this.positions.get(unit.id) ??
      projectBattlePosition(unit.position, frame.encounter);
    const state = this.bars.update(unit, wallTime, frame.preparation);
    const moving = this.movingBars.has(unit.id);
    const healthChanging =
      state.health !== (unit.maxhp > 0 ? clamp(unit.hp / unit.maxhp, 0, 1) : 0);
    const barrierChanging =
      state.barrier !== (unit.maxbarrier > 0 ? Math.max(0, unit.barrier / unit.maxbarrier) : 0);
    const qiChanging =
      state.qi !== (unit.maxFinisherQi > 0 ? clamp(unit.finisherQi / unit.maxFinisherQi, 0, 1) : 0);
    const scale = unit.definition.scale ?? 1;
    const portraitScale = unit.rosterUnitId === PLAYER_BATTLE_ID ? this.playerPortraitScale : 1;
    const width = (unit.ownerId ? 32 : 56) * scale,
      x = position.x - width / 2,
      y = position.y - (unit.ownerId ? 76 : 18 + 100 * portraitScale) * scale;
    const hasFinisher = unit.definition.arts.finisher !== undefined;
    const energy = this.image(energyOverlay)?.image;
    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.scale(this.unitScale.x, this.unitScale.y);
    ctx.translate(-position.x, -position.y);
    if (unit.creation?.reflection) {
      const hits = unit.creation.reflection.hits;
      const remaining = unit.variables.reflectionHitsRemaining ?? hits;
      for (let index = 0; index < hits; index++) {
        const center = position.x + (index - (hits - 1) / 2) * 11;
        ctx.beginPath();
        ctx.moveTo(center, y - 4);
        ctx.lineTo(center + 4, y);
        ctx.lineTo(center, y + 4);
        ctx.lineTo(center - 4, y);
        ctx.closePath();
        ctx.fillStyle = index < remaining ? '#d3b7ff' : '#40324e';
        ctx.fill();
        ctx.strokeStyle = '#a687d0';
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x - 1, y - 1, width + 2, 7);
    ctx.strokeStyle = unit.side === 'ally' ? '#cead5e' : '#c77867';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 1, y - 1, width + 2, 7);
    const fill = {
      x,
      y,
      width,
      height: 5,
      energy,
      time: wallTime,
      seed: unit.id,
    };
    const healthBarColours =
      unit.side === 'ally' ? allyHealthBarColours : enemyHealthBarColours;
    if (state.healthTrail > state.health)
      this.barArtwork.draw(ctx, {
        ...fill,
        ratio: state.healthTrail,
        colours: healthBarColours,
        afterimage: true,
      });
    this.barArtwork.draw(
      ctx,
      {
        ...fill,
        ratio: state.health,
        colours: healthBarColours,
      },
      // Stationary deployment bars can otherwise keep a blank cached fill until combat starts.
      frame.preparation || moving || healthChanging,
    );
    // Barrier occupies the same full-height overlay and extra tiers as the selected bar.
    const tier = Math.max(0, Math.ceil(state.barrier) - 1);
    for (const layer of tier > 0 ? [tier - 1, tier] : [tier]) {
      const complete = layer < tier;
      const filter =
        layer === 0
          ? undefined
          : `hue-rotate(${layer * 10}deg) brightness(${Math.min(1.8, 1 + layer * 0.1)})`;
      if (!complete && state.barrierTrail > state.barrier)
        this.barArtwork.draw(ctx, {
          ...fill,
          ratio: state.barrierTrail - layer,
          colours: barrierBarColours,
          filter,
          afterimage: true,
        });
      this.barArtwork.draw(
        ctx,
        {
          ...fill,
          ratio: complete ? 1 : state.barrier - layer,
          colours: barrierBarColours,
          filter,
        },
        moving || (!complete && barrierChanging),
      );
    }
    if (hasFinisher) {
      ctx.fillStyle = '#241c0f';
      ctx.fillRect(x, y + 9, width, 3);
      this.barArtwork.draw(
        ctx,
        {
          ...fill,
          y: y + 9,
          height: 3,
          ratio: state.qi,
          colours: qiBarColours,
        },
        moving || qiChanging,
      );
      ctx.strokeStyle = '#cead5e';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x - 0.25, y + 8.75, width + 0.5, 3.5);
    }
    const resourceName = getBattleArtResource(unit.definition.arts.martial);
    const resource = resourceName ? battleBuffMap[resourceName] : undefined;
    const stacks = resource ? (unit.resources[resource.name]?.stacks ?? 0) : 0;
    if (resource && stacks > 0) {
      const size = 16;
      const top = y + (hasFinisher ? 15 : 9);
      const icon = this.image(resource.icon)?.image;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x + size / 2, top + size / 2, size / 2, 0, Math.PI * 2);
      ctx.fillStyle = '#191b18';
      ctx.fill();
      ctx.clip();
      if (icon) {
        const scale = size / Math.min(icon.width, icon.height);
        const iconWidth = icon.width * scale;
        const iconHeight = icon.height * scale;
        ctx.drawImage(
          icon,
          x + (size - iconWidth) / 2,
          top + (size - iconHeight) / 2,
          iconWidth,
          iconHeight,
        );
      }
      ctx.restore();
      ctx.strokeStyle = CATEGORY_OUTLINE_COLOUR.dynamic;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.font = `10px ${this.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const count = formatNumber(stacks);
      const badgeX = x + size - 2;
      const badgeY = top + size - 2;
      const badgeRadius = Math.max(5.5, ctx.measureText(count).width / 2 + 2);
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, badgeRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#100d09';
      ctx.fill();
      ctx.strokeStyle = '#cead5e';
      ctx.lineWidth = 0.75;
      ctx.stroke();
      ctx.fillStyle = '#fff1cb';
      ctx.fillText(count, badgeX, badgeY);
    }
    ctx.restore();
  }

  private drawReleases(
    ctx: CanvasRenderingContext2D,
    frame: BattlefieldFrame,
    time: number,
    wallTime: number,
    events: ReturnType<typeof battleVfxEvents>,
    draw: BattleActionDraw,
  ): void {
    ctx.save();
    ctx.scale(this.unitScale.x, this.unitScale.y);
    // Start and end connections at torso and hand height above the unit's feet.
    const visualPoint = (point: BattlePosition): BattlePosition => ({
      x: point.x / this.unitScale.x,
      y: point.y / this.unitScale.y - 50,
    });
    const tempo = COMBAT_VFX_TEMPO_MS / 1000;
    // The authored connection leads into the simulation's cast completion.
    for (const unit of frame.units) {
      const cast = unit.cast;
      if (!cast) continue;
      const art = cast.context.art;
      const target = this.unitsById.get(cast.context.target);
      if (!art || getBattleTargetting(art).target !== 'enemy' || !target)
        continue;
      const source = visualPoint(
        projectBattlePosition(unit.position, frame.encounter),
      );
      const point = visualPoint(
        projectBattlePosition(
          cast.context.position ?? target.position,
          frame.encounter,
        ),
      );
      for (const selection of selectBattleArtVfx(art, false)) {
        const contact =
          selection.choreography.charge + selection.choreography.travel;
        const age = contact + (time - cast.ends) / tempo;
        if (age < 0 || age >= contact) continue;
        draw(
          selection,
          {
            id: cast.context.release,
            recipient: unit.id === target.id ? 'self' : 'other',
            x: source.x,
            y: source.y,
            tx: point.x,
            ty: point.y,
            sourceSize: 90,
            targetSize: 90,
            projectileDensity: 0.6,
          },
          age,
          false,
          wallTime,
        );
      }
    }
    for (const { event, support } of events) {
      if (event.treasure) continue;
      const art = event.art;
      if (!art) continue;
      this.prepareArt(art);
      const source = visualPoint(
        projectBattlePosition(event.from, frame.encounter),
      );
      const point = visualPoint(
        projectBattlePosition(event.to, frame.encounter),
      );
      for (const selection of selectBattleArtVfx(art, support)) {
        const contact = support || selection.choreography.delivery === 'crescent'
          ? 0
          : selection.choreography.charge + selection.choreography.travel;
        const age = contact + (time - event.time) / tempo;
        if (age < contact || age > selection.choreography.duration) continue;
        // Support is a local pulse on the actual recipient, including allies and new summons.
        draw(
          selection,
          {
            id: event.id,
            recipient:
              support || event.caster === event.target ? 'self' : 'other',
            x: support ? point.x : source.x,
            y: support ? point.y : source.y,
            tx: point.x,
            ty: point.y,
            sourceSize: 90,
            targetSize: 90,
            projectileDensity: 0.6,
          },
          age,
          false,
          wallTime,
        );
      }
    }
    ctx.restore();
  }

  private effect(
    ctx: CanvasRenderingContext2D,
    event: BattleVisualEvent,
    time: number,
    frame: BattlefieldFrame,
  ): void {
    const age = time - event.time;
    if (
      age < 0 ||
      age > 1.1 ||
      [
        'release',
        'defeat',
        'field',
        'setState',
        'consumeBuff',
        'createBuff',
        'copyBuff',
      ].includes(event.kind)
    )
      return;
    const art = event.art;
    const point = projectBattlePosition(event.to, frame.encounter);
    if (event.amount && age < 0.8) {
      const damage = event.kind === 'damage' || event.kind === 'damageSelf' ||
        (event.kind === 'equalizeHealth' && event.amount < 0);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.scale(this.unitScale.x, this.unitScale.y);
      ctx.translate(-point.x, -point.y);
      ctx.globalAlpha = Math.min(1, (0.8 - age) * 4);
      ctx.font = `${art?.type === 'finisher' ? '186.67%' : '140%'} ${this.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#252321';
      ctx.fillStyle = damage
        ? '#fff0ce'
        : event.kind === 'heal' || event.kind === 'equalizeHealth'
          ? '#c0e8ba'
          : '#c1e6ec';
      const text = `${damage ? '' : '+'}${Math.round(Math.abs(event.amount))}`;
      ctx.strokeText(
        text,
        point.x + ((event.id % 3) - 1) * 18,
        point.y - 115 - age * 50,
      );
      ctx.fillText(
        text,
        point.x + ((event.id % 3) - 1) * 18,
        point.y - 115 - age * 50,
      );
      ctx.restore();
    }
  }
}

export const roleLabels: Record<BattleRole, string> = {
  striker: 'Striker',
  protector: 'Protector',
  controller: 'Controller',
  enhancer: 'Enhancer',
  summoner: 'Summoner',
};
