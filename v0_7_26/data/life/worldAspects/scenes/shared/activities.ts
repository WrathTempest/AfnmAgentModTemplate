import { variation } from './equipment';
import type {
  WorldScene,
  WorldSceneParticipant,
  WorldSceneStep,
} from '../../../../../types/worldScene';
import type {
  WorldActorTrack,
  WorldSceneTrack,
  WorldFigureTrack,
  WorldMotion,
  WorldValue,
  WorldFacing,
} from '../../../../../types/worldSceneAnimation';
import { sampleMotion, sampleWorldTracks } from '../../../../../util/worldSceneAnimation';
import { bloomsporeRoostmoth } from '../../../../monsters/pillarCreation/bloomsporeRoostmoth';
import { jaderendStalker } from '../../../../monsters/pillarCreation/jaderendStalker';
import { hollowbackBeetle } from '../../../../monsters/lifeFlourishing/hollowbackBeetle';
import { cinderMote } from '../../../../monsters/soulshard/cinderMote';
import { arc, ease, mix } from './motion';
import { props, parcelWidth } from './props';
import { flashOpacity } from './segments';
import { available } from './signs';

type Person = WorldSceneParticipant;

export function solo(
  id: WorldScene['id'],
  tasks: string[],
  favourite: string[] = [],
): WorldScene['inputs'] {
  return {
    participants: {
      traveller: (p) =>
        available(p) &&
        (!p.plan?.length || p.plan[0] === id) &&
        tasks.some((task) => p.tags.has(task)),
    },
    weight: ({ location }) => (favourite.some((tag) => location.tags.has(tag)) ? 2 : 1),
  };
}

export function finishSolo(
  id: WorldScene['id'],
  deed: string,
  apply?: (person: Person) => void,
): WorldSceneStep {
  return {
    kind: 'update',
    apply({ participants: { traveller } }) {
      if (traveller.plan?.[0] === id) traveller.plan.shift();
      traveller.state.deed = deed;
      apply?.(traveller);
    },
  };
}

export function bond(
  id: WorldScene['id'],
  eligible: (a: Person, b: Person) => boolean,
): WorldScene['inputs'] {
  return {
    participants: { traveller: available, partner: available },
    weight({ participants: { traveller: a, partner: b } }) {
      if (
        a === b ||
        (a.tags.has('foe') && a.state.opponent === b.seed) ||
        (b.tags.has('foe') && b.state.opponent === a.seed)
      )
        return 0;
      if (a.state.meeting || b.state.meeting)
        return a.state.meeting === id &&
          b.state.meeting === id &&
          a.state.partner === b.seed &&
          b.state.partner === a.seed
          ? 1
          : 0;
      return a.calling.id !== 'outlaw' && !a.tags.has('courier') && eligible(a, b) ? 1 : 0;
    },
  };
}

export function finishBond(
  [first, second = first]: [string, string?],
  apply: (a: Person, b: Person) => void,
): WorldSceneStep {
  return {
    kind: 'update',
    apply({ participants: { traveller: a, partner: b } }) {
      a.state.deed = first + ' ' + (b.name ?? 'a traveller');
      b.state.deed = second + ' ' + (a.name ?? 'a traveller');
      delete a.state.meeting;
      delete b.state.meeting;
      apply(a, b);
    },
  };
}

const relationships = {
  tea: 'Tea companion',
  sworn: 'Sworn friend',
  beloved: 'Beloved',
  pupil: 'Pupil',
  teacher: 'Teacher',
  expedition: 'Expedition partner',
  pilgrim: 'Fellow pilgrim',
};

export function relationshipName(id: string) {
  const names: Record<string, string> = relationships;
  return names[id] ?? id;
}

export function tie(
  a: Person,
  b: Person,
  label: keyof typeof relationships,
  other: keyof typeof relationships = label,
  meeting?: WorldScene['id'],
) {
  a.state.partner = b.seed;
  b.state.partner = a.seed;
  a.tags.add('bond');
  b.tags.add('bond');
  a.state.relationship = label;
  b.state.relationship = other;
  a.state.meeting = b.state.meeting = meeting;
  if (label === 'beloved') a.tags.add('beloved');
  else a.tags.delete('beloved');
  if (other === 'beloved') b.tags.add('beloved');
  else b.tags.delete('beloved');
}

export const pair: readonly ('traveller' | 'partner')[] = ['traveller', 'partner'];

/** Partners move relative to their own starting marks. Props use the shared midpoint. */
export function partners({
  role,
  x,
  facing,
  ...motion
}: Omit<WorldActorTrack, 'kind' | 'participant'> & {
  role: 'traveller' | 'partner';
}): WorldActorTrack {
  const side = role === 'partner' ? 1 : -1;
  return {
    kind: 'actor',
    participant: role,
    x: (t) => side * 2.35 + sampleMotion(x, t),
    facing: facing ?? (side > 0 ? 'backward' : 'forward'),
    ...motion,
  };
}

export const cacheX = 2.22;
export function cache(lift: WorldMotion, lock: WorldMotion, shake: WorldMotion): WorldSceneTrack[] {
  const x = (t: number) => cacheX + sampleMotion(shake, t);
  const y = (t: number) => -1.08 - 2.89 * sampleMotion(lift, t);
  return [
    {
      kind: 'shadow',
      x: cacheX,
      y: 0,
      width: 2.75,
      opacity: (t) => 0.58 - 0.31 * sampleMotion(lift, t),
    },
    {
      kind: 'sprite',
      image: props.stone,
      x,
      y,
      width: 2.14,
      rotation: (t) => 0.32 * sampleMotion(lift, t),
      depth: 0.14,
    },
    {
      kind: 'sprite',
      image: props.disc,
      x,
      y,
      width: (t) => 1.08 * sampleMotion(lock, t),
      rotation: (t) => Math.PI * (1 - sampleMotion(lock, t)),
      depth: 0.18,
    },
  ];
}

interface CompanionMotion {
  arrive: WorldMotion;
  leave: WorldMotion;
  x: WorldMotion;
  growth: WorldMotion;
  facing: WorldValue<WorldFacing>;
  lift: WorldMotion;
  lean: WorldMotion;
  active: WorldValue<boolean>;
  opacity?: WorldMotion;
}

export function companionArt() {
  return [jaderendStalker, bloomsporeRoostmoth, hollowbackBeetle, cinderMote];
}
export function companionSpecies(person: Person) {
  const pets = companionArt();
  return (
    pets.find((p) => p.name === person.state.pet) ?? variation((person.seed ?? 0) ^ 0x718d, pets)
  );
}

function companionSize(
  growth: WorldMotion,
): Pick<WorldFigureTrack, 'height' | 'maxWidth' | 'accessory' | 'shadow'> {
  const height = (t: number) => 1.24 + 0.43 * sampleMotion(growth, t);
  return {
    height,
    maxWidth: (t) => height(t) * 1.24,
    shadow: (width, size, lift) => ({
      width: width * 1.08,
      height: size * 0.28,
      opacity: 0.5 / (1 + lift * 0.57),
    }),
    accessory: {
      image: props.fateKnot,
      x: -0.08,
      y: -0.56,
      width: (t) => height(t) * 0.32,
      opacity: (t) => Math.min(1, sampleMotion(growth, t)),
    },
  };
}

/** Travel follows the keeper's last safe footprint. Hovering and footfall
 * depend on species, age, and the keeper's mode of travel. */
export function travellingCompanion(
  person: Person,
  time: number,
  moving: boolean,
  crossing: number,
  departure?: number,
): WorldFigureTrack {
  const pet = companionSpecies(person);
  const growth = Number(person.state.growth ?? 0);
  const stride = Math.sin(time * (moving ? 6.9 - 0.7 * growth : 2.17) + (person.seed ?? 0));
  const moth = pet === bloomsporeRoostmoth;
  const lift =
    moth || pet === cinderMote
      ? 0.27 + growth * 0.19 + 0.21 * stride
      : moving
        ? (pet === hollowbackBeetle ? 0.13 : 0.27) * Math.abs(stride)
        : 0;
  return {
    kind: 'figure',
    ...companionSize(growth),
    image: moth && stride > 0.54 ? (pet.offensiveImage?.image ?? pet.image) : pet.image,
    x: 0,
    y: 0,
    facing: 'forward',
    lift: lift + crossing + 2.4 * (departure ?? 0),
    lean: departure === undefined ? (moving ? 0.084 : 0.034) * stride : 0.13 + 0.09 * stride,
    opacity: 1 - (departure ?? 0),
  };
}

/** The pet leaves its last footprint, performs alongside its keeper and returns. */
export function companion(person: Person, motion: CompanionMotion): WorldFigureTrack {
  const pet = companionSpecies(person);
  const flying = pet === bloomsporeRoostmoth || pet === cinderMote;
  const { active, arrive, leave, x, growth, lift, lean, opacity, facing } = motion;
  const away = (t: number) => sampleMotion(arrive, t) * (1 - sampleMotion(leave, t));
  const startX = typeof person.state.petX === 'number' ? person.state.petX : -1.5;
  const startY = typeof person.state.petY === 'number' ? person.state.petY : 0;
  const direction = (t: number) =>
    sampleMotion(arrive, t) < 0.89 || sampleMotion(leave, t) >= 0.95
      ? 'forward'
      : sampleMotion(leave, t) > 0.04
        ? 'backward'
        : typeof facing === 'function'
          ? facing(t)
          : facing;
  return {
    kind: 'figure',
    image: (t) =>
      (typeof active === 'function' ? active(t) : active)
        ? (pet.offensiveImage?.image ?? pet.image)
        : pet.image,
    x: (t) => mix(startX, sampleMotion(x, t), away(t)),
    y: (t) => mix(startY, 0.14, away(t)),
    ...companionSize(growth),
    facing: direction,
    lift: (t) =>
      sampleMotion(lift, t) +
      (flying ? 0.22 + 0.12 * Math.sin(t * 4.1) : 0) +
      0.21 * arc(away(t)) * Math.abs(Math.sin(t * 8)),
    lean: (t) =>
      (direction(t) === 'backward' ? -1 : 1) *
      (sampleMotion(lean, t) + 0.083 * arc(away(t)) * Math.sin(t * 8)),
    opacity,
  };
}

function actorShadow(_width: number, _height: number, lift: number) {
  return { width: 2.94, height: 0.88, opacity: 0.51 / (1 + lift * 0.5) };
}

/** Ease portable props in and out while keeping the resident and their parcel visible.
 * A courier puts the parcel down and picks it up on the way out of the scene. */
export function stageActivity(
  frame: ReturnType<typeof sampleWorldTracks>,
  time: number,
  duration: number,
  courier: boolean,
  cachePresent: boolean,
) {
  const edge = Math.min(time, duration - time);
  const fade = ease(edge, 0, 0.32);
  const rest = courier ? ease(edge, 0, 0.6) : 0;
  const stoop = arc(rest);
  for (const track of frame) {
    if (track.kind === 'actor') {
      if (stoop > 0.25) track.pose = 'support';
      track.crouch += 0.45 * stoop;
      track.lean -= 0.18 * stoop;
      if (track.shadow === true) track.shadow = actorShadow;
    } else if (track.kind === 'shadow') {
      track.height ??= track.width * 0.29;
      track.opacity *= fade;
    } else if (track.kind === 'effect') {
      track.opacity *= fade * flashOpacity(track.phase);
    } else if (track.kind === 'sprite') {
      if (
        track.image !== props.parcel &&
        !(cachePresent && (track.image === props.disc || track.image === props.stone))
      )
        track.opacity *= fade;
    } else if (track.kind !== 'figure' || !track.accessory) track.opacity *= fade;
  }
  if (courier) {
    const x = mix(0.59, -1.25, rest);
    frame.push(
      ...sampleWorldTracks(
        [
          { kind: 'shadow', x, y: 0, width: parcelWidth * 1.3, height: 0.4, opacity: 0.42 * rest },
          {
            kind: 'sprite',
            image: props.parcel,
            x,
            y: mix(-1.3, -0.43, rest),
            width: parcelWidth,
            depth: 0.12,
            rotation: -0.13,
          },
        ],
        time,
      ),
    );
  }
}
