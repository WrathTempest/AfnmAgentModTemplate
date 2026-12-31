import type { LifeFormImages } from './life';
import type { WorldAttachmentPath } from './worldSceneChoreography';
import type {
  WorldSceneCell,
  WorldScenePlane,
  WorldScenePoint,
  WorldSceneSite,
  WorldSceneSurvey,
} from './worldSceneSite';

/** Pose supplied to the painted figure and attachment routines. A pose belongs to one
 * instant. Staging can adjust it without mutating the participant or the next frame. */
export interface WorldPose {
  id: string;
  participant: string;
  echo: boolean;
  appearance?: LifeFormImages;
  look: string;
  x: number;
  z: number;
  h: number;
  vx: number;
  vz: number;
  speed: number;
  phase: number;
  poseTime: number;
  action: string;
  gait: 'idle' | 'jump' | 'walk' | 'run' | 'swim';
  sword?: string;
  swordProgress?: number;
  combatPose?: string;
  combatLean: number;
  combatDip: number;
  alpha?: number;
  size?: number;
  noGroundShadow?: boolean;
  gateSort?: number;
}

/** Vector composition in projected hex units. Each primitive adds a normal world track.
 * A saved transform includes opacity. No bitmap or canvas is held by an illustration. */
export interface WorldComposition {
  globalAlpha: number;
  save(): void;
  restore(): void;
  translate(x: number, y: number): void;
  rotate(angle: number): void;
  scale(x: number, y: number): void;
  sprite(name: string, x: number, y: number, width: number, angle: number, height: number): void;
  relic(name: string, width: number): void;
  effectSize(name: string, size: number): WorldScenePoint;
  effect(
    name: string,
    phase: number,
    x: number,
    y: number,
    width: number,
    height: number,
    offset?: number,
    length?: number,
  ): void;
  blade(style: string, length: number, x: number, y: number, bearer?: WorldPose): void;
  body(actor: WorldPose, image: string, height: number, visible: number, human: boolean): void;
  reflection(width: number, height: number): void;
}

/** Named body landmarks and the local points supplied by an illustration. */
export type WorldAnchor = string | { hand: string } | { foot: string } | { chest: string };

export interface WorldShot {
  follow(
    path: WorldAttachmentPath<WorldAnchor>,
    point: (name: string) => WorldScenePoint,
  ): WorldScenePoint;
  cast: Record<string, WorldPose>;
  actors: WorldPose[];
  site: WorldScenePlane;
  project: WorldScenePlane['project'];
  beat: number;
  /** Fraction through the current beat. */
  u: number;
  /** Progress through the prop sequence, which can group several beats. */
  n: number;
  t: number;
  variant: number;
  hand(actor: WorldPose): WorldScenePoint;
  foot(actor: WorldPose): WorldScenePoint;
  bodyHeight(actor: WorldPose): number;
}
export interface WorldIllustration {
  acceptSite?(
    cell: WorldSceneCell,
    feature: WorldSceneCell | undefined,
    survey: WorldSceneSurvey,
  ): boolean;
  prepareSite?(site: WorldSceneSite): WorldScenePlane;
  stageActors?(actors: WorldPose[], shot: WorldShot): void;
  terrainIllustration?(group: WorldComposition, shot: WorldShot): void;
  illustrate?(group: WorldComposition, shot: WorldShot): void;
  illustrationBehind?: boolean;
  travelProps?(group: WorldComposition, shot: WorldShot & { returning: boolean }): void;
}

export interface WorldIllustrationLayer {
  z: number;
  sortZ?: number;
  draw(group: WorldComposition): void;
}

export interface WorldStrike {
  from: WorldPose['id'];
  to: WorldPose['id'];
  at: number;
  kind: 'bolt' | 'slash' | 'claw';
  result: 'block' | 'hit';
}
