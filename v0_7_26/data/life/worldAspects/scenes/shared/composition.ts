import type { WorldComposition, WorldPose } from '../../../../../types/worldSceneIllustration';
import type {
  WorldFacing,
  WorldSceneTrack,
  WorldSpriteImage,
} from '../../../../../types/worldSceneAnimation';
import type { WorldSceneInputs } from '../../../../../types/worldScene';
import type { WorldScenePlane, WorldScenePoint } from '../../../../../types/worldSceneSite';
import {
  aspectRatio,
  creatureImage,
  illustrationEffect,
  illustrationSprite,
} from './illustrationArt';
import { relics } from './relics';
import { equipment } from './equipment';

import { scenePitch, hexRadius } from '../../../../../util/worldSceneSite';

interface Transform {
  a: number;
  b: number;
  c: number;
  d: number;
  x: number;
  y: number;
  opacity: number;
}

/** The painters work in projected hex coordinates. Compose their local transforms
 * before converting to map units, so attachments inherit the exact pose of the parent. */
export function compose(
  site: WorldScenePlane,
  actors: WorldPose[],
  participants: WorldSceneInputs['participants'],
  owner: string,
) {
  const tracks: WorldSceneTrack[] = [];
  const stack: Transform[] = [];
  let transform: Transform = {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    x: -site.x,
    y: -site.z * scenePitch,
    opacity: 1,
  };
  let depth = 0;
  const ground = (z: number) => (z - site.z) * scenePitch * hexRadius;
  function place(x: number, y: number, width: number, height: number) {
    const { a, b, c, d, x: tx, y: ty, opacity } = transform;
    const determinant = a * d - b * c;
    const reversed = determinant < 0;
    const facing: WorldFacing = reversed ? 'backward' : 'forward';
    return {
      x: (tx + a * x + c * y) * hexRadius,
      y: (ty + b * x + d * y) * hexRadius,
      width: width * Math.hypot(a, b) * hexRadius,
      height: height * Math.hypot(c, d) * hexRadius,
      facing,
      skew: Math.atan2((reversed ? 1 : -1) * (a * c + b * d), Math.abs(determinant)),
      rotation: Math.atan2(reversed ? -b : b, reversed ? -a : a),
      opacity: Math.min(1, opacity),
      depth,
    };
  }
  function sprite(
    image: WorldSpriteImage,
    x: number,
    y: number,
    width: number,
    height: number,
    visible?: number,
  ) {
    tracks.push({ kind: 'sprite', image, ...place(x, y, width, height), visible });
  }
  function person(actor: WorldPose, height: number, pose: string, fitWidth?: number) {
    const point = place(0, 0, height, height);
    const feet = ground(actor.z);
    const position = {
      x: point.x,
      y: feet,
      lift: feet - point.y,
      lean: point.rotation,
      skew: point.skew,
      widthScale: point.height > 0 ? point.width / point.height : 1,
      facing: point.facing,
      height: point.height,
      maxWidth: fitWidth === undefined ? undefined : place(0, 0, fitWidth, height).width,
      center: fitWidth === undefined ? undefined : { height: 0, width: 0 },
      opacity: point.opacity,
      depth,
      shadow: false,
    };
    const stance = pose === 'hit' || pose === 'offensive' ? pose : pose ? 'support' : 'idle';
    if (actor.appearance) {
      const art = actor.appearance;
      const image = stance === 'idle' ? art.image : (art[`${stance}Image`]?.image ?? art.image);
      tracks.push({ kind: 'figure', image, ...position });
    } else
      tracks.push({
        kind: actor.echo || fitWidth !== undefined ? 'echo' : 'actor',
        participant: actor.participant,
        pose: stance,
        ...position,
      });
  }
  const group: WorldComposition = {
    get globalAlpha() {
      return transform.opacity;
    },
    set globalAlpha(opacity) {
      transform.opacity = opacity;
    },
    save() {
      stack.push({ ...transform });
    },
    restore() {
      const prior = stack.pop();
      if (!prior) throw Error('Unbalanced scene transform');
      transform = prior;
    },
    translate(x, y) {
      const { a, b, c, d } = transform;
      transform.x += a * x + c * y;
      transform.y += b * x + d * y;
    },
    scale(x, y) {
      transform.a *= x;
      transform.b *= x;
      transform.c *= y;
      transform.d *= y;
    },
    rotate(angle) {
      const { a, b, c, d } = transform,
        cos = Math.cos(angle),
        sin = Math.sin(angle);
      transform.a = a * cos + c * sin;
      transform.b = b * cos + d * sin;
      transform.c = c * cos - a * sin;
      transform.d = d * cos - b * sin;
    },
    sprite(name, x, y, width, angle, height) {
      if (name === 'shadow') {
        const p = place(x, y, width, height);
        tracks.push({
          kind: 'shadow',
          x: p.x,
          y: p.y,
          width: p.width,
          height: p.height,
          rotation: p.rotation,
          skew: p.skew,
          opacity: p.opacity,
        });
        return;
      }
      const image = illustrationSprite(name, participants[owner]);
      this.save();
      this.translate(x, y);
      this.rotate(angle);
      sprite(image, 0, 0, width, height || width / aspectRatio(name));
      this.restore();
    },
    relic(name, width) {
      const art: Record<string, string> = relics;
      if (!Object.hasOwn(art, name)) throw Error('Missing relic ' + name);
      sprite(art[name], 0, 0, width, width);
    },
    effectSize(name, size): WorldScenePoint {
      const ratio = aspectRatio(name);
      return ratio > 1 ? [size, size / ratio] : [size * ratio, size];
    },
    effect(name, phase, x, y, width, height, offset, length) {
      const sheet = illustrationEffect(name);
      const segment = offset === undefined || length === undefined ? undefined : { offset, length };
      tracks.push({
        kind: 'effect',
        sheet,
        phase: Math.min(1 - Number.EPSILON, phase),
        segment,
        ...place(x, y, width, height),
      });
    },
    blade(style, length, x, y, bearer) {
      const height = length / aspectRatio('life-sword-' + style);
      const rider = bearer;
      const item = equipment.mount(
        participants[rider?.participant ?? owner] ?? participants[owner],
      );
      sprite(item, x * length, y * height, length, height);
    },
    body(actor, name, height, visible, human) {
      if (human) person(actor, height, name.slice(actor.look.length + 1));
      else
        sprite(
          creatureImage(name),
          0,
          -height * (1 - visible / 2),
          height * aspectRatio('life-' + name),
          height * visible,
          visible,
        );
    },
    reflection(width, height) {
      const echo = actors.find((actor) => actor.echo);
      const subject = actors.find((actor) => actor.id === echo?.participant);
      if (!subject) throw Error('A reflection needs a bound subject.');
      person(subject, height, '', width);
    },
  };
  return {
    tracks,
    group,
    layer(z: number, draw: (group: WorldComposition) => void) {
      depth = ground(z);
      group.save();
      draw(group);
      group.restore();
    },
  };
}
