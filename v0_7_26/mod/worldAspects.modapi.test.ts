// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { minorAspectMap, minorAspects } from '../data/life/minorAspects';
import { registerWorldAspect, worldAspectMap, worldAspects } from '../data/life/worldAspects';
import type { ModAPI } from '../types/mod';
import type { WorldSceneTrack } from '../types/worldSceneAnimation';
import type { VfxSprite } from '../types/vfx';
import type { WorldScene, WorldSceneInputs, WorldSceneParticipant } from '../types/worldScene';
import type { WorldAspect } from '../types/worldAspect';
import type { WorldAtlas, WorldTerrain } from '../types/worldAspectRendering';
import { startWorldScene, worldSceneWeight } from '../util/worldScene';
import type { WorldSceneCell, WorldSceneSurvey } from '../types/worldSceneSite';
import { worldSceneSite, scenePitch } from '../util/worldSceneSite';
import { sampleWorldTracks } from '../util/worldSceneAnimation';
import { equipment } from '../data/life/worldAspects/scenes/shared/equipment';
import { landscapeScenes, sharedScenes, worldScenePool } from '../data/life/worldAspects/scenes';
import type { WorldSceneStep } from '../types/worldScene';
import { emberTally } from '../data/items/battleTreasures/emberTally';
import { windSprite } from '../data/vfx/sprites/wind';
import { validateWorldRendering } from '../util/worldAspectRendering';

const addWorldAspect: ModAPI['actions']['addWorldAspect'] = registerWorldAspect;
const aspects: ModAPI['gameData']['worldAspects'] = worldAspectMap;
const base = aspects.illusion;
const majorCount = worldAspects.length;
const minorCount = minorAspects.length;

afterEach(() => {
  for (const aspect of [...worldAspects.splice(majorCount), ...minorAspects.splice(minorCount)]) {
    delete worldAspectMap[aspect.id];
    delete minorAspectMap[aspect.id];
  }
  vi.resetAllMocks();
});

it('accepts every built-in aspect and registers new painters in the correct aspect pickers', () => {
  for (const aspect of Object.values(aspects)) validateWorldRendering(aspect.id, aspect.rendering);
  const major: WorldAspect = {
    ...base,
    id: 'test.forest',
    rendering: {
      ...base.rendering,
      terrain: aspects.emberdrift.rendering.terrain,
    },
  };
  const minor = { ...major, id: 'test.minor', minor: true };
  addWorldAspect(major);
  addWorldAspect(minor);
  expect(aspects[major.id]).toBe(major);
  expect(worldAspects).toContain(major);
  expect(worldAspects).not.toContain(minor);
  expect(minorAspectMap[minor.id]).toBe(minor);
  expect(minorAspects).toContain(minor);
  expect(minorAspects).not.toContain(major);
  expect(() => addWorldAspect({ ...major, minor: true })).toThrow(/already registered/);
  expect(minorAspectMap[major.id]).toBeUndefined();
});

it('validates water tags, pool sizes and transition spacing before registering an aspect', () => {
  const id = 'test.invalidWater';
  const create = () => vi.fn();
  for (const water of [
    { tags: [' '] },
    { tags: ['mod.lake'], plumes: [{ minimumCells: 0.5, create }] },
    { tags: ['mod.lake'], transitions: [{ withTag: '', spacing: 12, create }] },
    { tags: ['mod.lake'], transitions: [{ withTag: 'molten', spacing: NaN, create }] },
  ]) {
    expect(() => addWorldAspect({ ...base, id, rendering: { ...base.rendering, water } })).toThrow(
      /invalid water definition/,
    );
    expect(aspects[id]).toBeUndefined();
  }
});

it('rejects malformed scenes before inserting a mod aspect', () => {
  const id = 'test.invalid';
  const scene = base.rendering.scenes[0];
  const invalid: WorldScene = {
    ...scene,
    steps: [
      {
        kind: 'branch',
        when: () => true,
        then: [
          { kind: 'animation', duration: 0, tracks: [{ kind: 'shadow', x: 0, y: 0, width: 1 }] },
        ],
      },
    ],
  };
  const rendering = { ...base.rendering, scenes: [invalid] };
  expect(() => addWorldAspect({ ...base, id, rendering })).toThrow(/Invalid scene/);
  expect(aspects[id]).toBeUndefined();
  expect(worldAspects).toHaveLength(majorCount);
  expect(minorAspects).toHaveLength(minorCount);
});

it('uses an independent province painter with all drawing passes and custom scenes', async () => {
  const layer = { draw: vi.fn(), detail: vi.fn(), scenery: vi.fn(), motion: vi.fn() };
  const paint = vi.fn<WorldTerrain['paint']>().mockResolvedValue(layer);
  const calling = { id: 'test.gardener', displayName: 'Gardener' };

  const tracks = vi.fn(
    () => [{ kind: 'shadow', x: (t: number) => t, y: 0, width: 1 }] satisfies WorldSceneTrack[],
  );
  const update = vi.fn();
  const scene: WorldScene = {
    id: 'test.scene',
    inputs: {
      location: ({ province }) => province.rim,
      features: { garden: ({ cell }) => cell.terrain === 'plain' },
      participants: {
        gardener: (person) => person.calling === calling && person.tags.has('test.seed'),
        helper: (person) => person.tags.has('ready'),
      },
    },
    steps: [
      { kind: 'animation', duration: 1, tracks: [{ kind: 'shadow', x: 0, y: 0, width: 1 }] },
      {
        kind: 'update',
        apply({ participants, features }) {
          update();
          participants.gardener.tags.delete('test.seed');
          features.garden.state.planted = true;
        },
      },
      {
        kind: 'branch',
        when: ({ features }) => features.garden.state.planted === true,
        then: [
          { kind: 'animation', duration: 2, tracks },
          {
            kind: 'update',
            apply({ participants }) {
              participants.helper.tags.add('test.sprout');
            },
          },
        ],
        otherwise: [
          {
            kind: 'update',
            apply({ location }) {
              location.tags.add('failed');
            },
          },
        ],
      },
      {
        kind: 'update',
        apply({ location }) {
          location.state.finished = true;
        },
      },
    ],
  };
  const id = 'test.custom';
  addWorldAspect({
    ...base,
    id,
    rendering: { terrain: { paint }, water: { tags: [] }, scenes: [scene] },
  });
  const { terrain, scenes } = aspects[id].rendering;
  const Atlas = vi.fn<new () => WorldAtlas>();
  const art = new Atlas();
  const layout = {
    anchor: { q: 0, r: 0 },
    cells: [],
    paths: [],
    outlets: [],
    catchments: [],
  };
  expect(await terrain.paint(layout, art)).toBe(layer);
  expect(paint).toHaveBeenCalledWith(layout, art);
  expect(scenes).toEqual([scene]);

  const inputs: WorldSceneInputs = {
    location: {
      province: {
        id: 'test',
        title: 'Test',
        rim: true,
        x: 0,
        y: 0,
        stratum: 'bodyForging',
        cells: [],
        neighbors: [],
        boundary: [],
      },
      tags: new Set(),
      state: {},
    },
    features: {
      garden: { cell: { q: 0, r: 0, terrain: 'plain', clearance: 1 }, tags: new Set(), state: {} },
    },
    participants: {
      gardener: { calling, tags: new Set(['test.seed']), state: {} },
      helper: { calling, tags: new Set(), state: {} },
    },
  };
  expect(startWorldScene(scene, inputs)).toBeUndefined();
  inputs.participants.helper.tags.add('ready');
  expect(worldSceneWeight(scene, { ...inputs, features: {} })).toBe(0);
  const run = startWorldScene(scenes[0], inputs);
  if (!run) throw Error('Eligible scene did not start');
  run.frame();
  run.frame();
  expect(update).not.toHaveBeenCalled();
  run.advance(1.25);
  inputs.features.garden.state.planted = false;
  run.frame();
  run.frame();
  expect(run.frame()[0].x).toBe(0.25);
  expect(tracks).toHaveBeenCalledOnce();
  expect(run.finished).toBe(false);
  run.advance(2);
  run.advance(5);
  expect(run.finished).toBe(true);
  expect(update).toHaveBeenCalledOnce();
  expect(inputs.participants.helper.tags.has('test.sprout')).toBe(true);
  expect(inputs.location.state.finished).toBe(true);
  expect(inputs.location.tags.has('failed')).toBe(false);
});

it('takes the fallback branch and carries excess time across animations', () => {
  const scene: WorldScene = {
    id: 'test.fallback',
    inputs: {},
    steps: [
      {
        kind: 'branch',
        when: () => false,
        then: [],
        otherwise: [
          { kind: 'animation', duration: 1, tracks: [{ kind: 'shadow', x: 0, y: 0, width: 1 }] },
          { kind: 'animation', duration: 1, tracks: [{ kind: 'shadow', x: 0, y: 0, width: 1 }] },
          { kind: 'update', apply: ({ location }) => location.tags.add('fallback') },
        ],
      },
    ],
  };
  const location = {
    tags: new Set<string>(),
    state: {},
    province: {
      id: 'test',
      title: 'Test',
      rim: true,
      x: 0,
      y: 0,
      stratum: 'bodyForging',
      cells: [],
      neighbors: [],
      boundary: [],
    },
  } satisfies WorldSceneInputs['location'];
  const run = startWorldScene(scene, { location, features: {}, participants: {} });
  run?.advance(3);
  expect(run?.finished).toBe(true);
  expect(location.tags.has('fallback')).toBe(true);
});

function* animations(
  steps: readonly WorldSceneStep[],
): Generator<Extract<WorldSceneStep, { kind: 'animation' }>> {
  for (const step of steps) {
    if (step.kind === 'animation') yield step;
    if (step.kind === 'choice') for (const option of step.options) yield* animations(option);
    if (step.kind === 'branch') {
      yield* animations(step.then);
      yield* animations(step.otherwise ?? []);
    }
  }
}

/** A survey with two shelves, a bank and a crossing. Find a position that also
 * passes the illustration's placement constraints, including seeded scenery. */
function testSite(scene: WorldScene) {
  const tags = [
    'river',
    'ridge',
    'forest',
    'mirror',
    'crystal',
    'fateThorn',
    'fateChasm',
    'skyChasm',
    'temperingSeam',
    'slateShelf',
    'fireLake',
    'cinderRidge',
    'plain',
    'goldPillar',
    'unfinishedScarp',
    'windstone',
    'windWell',
    'openSky',
    'blueIce',
    'crevasse',
    'isleWater',
    'temperingIron',
    'reformingRidge',
    'rubyPillar',
    'ruinCourt',
    'nunatak',
    'firn',
  ];
  const landmark = scene.inputs.features?.landmark;
  const terrain = tags.find((tag) =>
    landmark?.({
      tags: new Set([tag, 'bank']),
      cell: { terrain: 'plain', q: 0, r: 0, clearance: 1 },
      state: {},
    }),
  );
  for (let q = 1; q <= 16; q++) {
    function cell(r: number, cover: string, claimable: boolean): WorldSceneCell {
      return {
        key: q + ',' + r,
        q,
        r,
        xy: [1.5 * q, (r + q / 2) * Math.sqrt(3) * scenePitch],
        biome: 'enlightenment',
        terrain: cover,
        claimable,
        near: [],
        fracture: true,
        pillar: false,
      };
    }
    const start = cell(1, 'plain', true),
      feature = cell(0, terrain ?? 'plain', false),
      end = cell(-1, 'plain', true);
    start.near[4] = feature;
    feature.near[1] = start;
    feature.near[4] = end;
    end.near[1] = feature;
    const [x, y] = feature.xy;
    const cells = [start, feature, end];
    const survey: WorldSceneSurvey = {
      cells,
      byKey: new Map(cells.map((c) => [c.key, c])),
      mirrors: [
        {
          cells: [feature],
          loops: [
            [
              [x - 0.5, y + 0.5],
              [x + 0.5, y + 0.5],
              [x, y - 0.5],
            ],
          ],
        },
      ],
      isleStreams: [Object.assign([feature], { outletSide: 1 })],
      encounterGeometry: {
        islandCrossings: [
          { start, end, span: [feature], shoreA: [x, y + 0.5], shoreB: [x, y - 0.5] },
        ],
        forgePulses: new Map([[start.key, { a: start.xy, b: [x + 0.1, y + 1] }]]),
        plateStrands: [{ a: { x, y: start.xy[1] }, b: { x, y } }],
      },
    };
    const site = worldSceneSite(
      survey,
      start,
      terrain ? feature : undefined,
      terrain === 'river' ? 'river' : undefined,
    );
    if (
      scene.inputs.site?.(
        site,
        terrain
          ? {
              landmark: {
                cell: { q, r: 0, clearance: 1, terrain: 'plain' },
                tags: new Set([terrain]),
                state: {},
              },
            }
          : {},
      )
    )
      return site;
  }
  throw Error('No valid test site for ' + scene.id);
}

it('binds all authored scenes to game data and samples finite tracks', () => {
  const scenes = [
    ...sharedScenes,
    ...Object.values(landscapeScenes).flat(),
    ...Object.values(aspects).flatMap((aspect) => aspect.rendering.scenes),
  ];
  const person: WorldSceneParticipant = {
    calling: { id: 'test', displayName: 'Tester' },
    tags: new Set(),
    state: {},
    seed: 17,
  };
  const inputs: WorldSceneInputs = {
    location: {
      province: {
        id: 'test',
        title: 'Test',
        rim: true,
        x: 0,
        y: 0,
        stratum: 'bodyForging',
        cells: [],
        neighbors: [],
        boundary: [],
      },
      tags: new Set(),
      state: {},
    },
    features: {},
    participants: { traveller: person },
  };
  const images = new Set<string>();
  const sheets = new Set<VfxSprite>();
  expect(worldScenePool(aspects.illusion.rendering)).toContain(sharedScenes[0]);
  expect(new Set(scenes.map((scene) => scene.id)).size).toBe(scenes.length);
  expect(scenes.length).toBeGreaterThanOrEqual(345);
  let count = 0;
  for (const scene of scenes) {
    inputs.participants = Object.fromEntries(
      Object.keys(scene.inputs.participants ?? {}).map((role, i) => [
        role,
        { ...person, tags: new Set<string>(), state: {}, seed: i + 17 },
      ]),
    );
    inputs.location.site = scene.inputs.site ? testSite(scene) : undefined;
    for (const step of animations(scene.steps)) {
      count++;
      const tracks = typeof step.tracks === 'function' ? step.tracks(inputs) : step.tracks;
      const frames =
        typeof tracks === 'function'
          ? [0.05, 0.25, 0.5, 0.75, 0.95].flatMap((t) =>
              sampleWorldTracks(tracks, t * step.duration),
            )
          : tracks.flatMap((track) =>
              sampleWorldTracks([track], ((track.start ?? 0) + (track.end ?? step.duration)) / 2),
            );
      for (const frame of frames) {
        for (const field of Object.values(frame)) {
          if (typeof field === 'number' && !Number.isFinite(field)) throw Error(scene.id);
        }
        if (frame.kind === 'sprite' || frame.kind === 'figure') {
          const source = typeof frame.image === 'string' ? frame.image : frame.image.source;
          expect(source, scene.id).toBeTruthy();
          images.add(source);
        }
        if (frame.kind === 'effect') {
          expect(frame.sheet.image, scene.id).toBeTruthy();
          sheets.add(frame.sheet);
        }
      }
    }
  }
  expect(count).toBeGreaterThanOrEqual(198 + 393);
  expect(images.has(emberTally.icon)).toBe(true);
  expect(sheets.has(windSprite)).toBe(true);
});

it('uses one item icon for both blade orientations and resolves every equipment set', () => {
  for (let seed = 0; seed < 128; seed++) {
    const person = { seed, state: {} };
    const held = equipment.sword(person);
    const ridden = equipment.mount(person);
    expect(held.source).toBe(ridden.source);
    expect(held.rotateDegrees - ridden.rotateDegrees).toBe(135);
    for (const select of Object.values(equipment)) {
      const art = select(person);
      expect(typeof art === 'string' ? art : art.source).toBeTruthy();
    }
  }
});

function runActivity(
  id: string,
  roster: Record<string, string[]>,
  land: string[] = [],
  random = () => 0.25,
  setup?: (people: WorldSceneInputs['participants']) => void,
  visits = 0,
) {
  const scene = sharedScenes.find((scene) => scene.id === id);
  if (!scene) throw Error('Missing shared scene ' + id);
  const participants: WorldSceneInputs['participants'] = Object.fromEntries(
    Object.entries(roster).map(([role, tags], seed) => [
      role,
      { seed, calling: { id: 'warden', displayName: 'Warden' }, tags: new Set(tags), state: {} },
    ]),
  );
  const inputs: WorldSceneInputs = {
    participants,
    visits,
    random,
    features: {},
    location: {
      tags: new Set(land),
      state: {},
      province: {
        id: 'test',
        title: 'Test',
        rim: true,
        x: 0,
        y: 0,
        stratum: 'bodyForging',
        cells: [],
        neighbors: [],
        boundary: [],
      },
    },
  };
  setup?.(participants);
  const run = startWorldScene(scene, inputs);
  if (!run) throw Error('Failed to bind ' + id);
  return { run, participants };
}

it('runs each alternative using the normal branch and track sampler', () => {
  const lengths: number[] = [];
  for (const roll of [0, 0.5, 0.9]) {
    const { run, participants } = runActivity(
      'rivals-at-the-buried-sword-seal',
      { hunter: [], invoker: [], sage: [] },
      [],
      () => roll,
    );
    lengths.push(run.animation?.duration ?? 0);
    for (let i = 0; i < 20; i++) {
      const visible = run.frame();
      expect(visible.some((track) => track.kind === 'actor')).toBe(true);
      for (const track of visible)
        if (track.kind === 'actor') expect(participants[track.participant]).toBeDefined();
      run.advance(1);
    }
    run.advance(30);
    expect(run.finished).toBe(true);
    expect(participants.hunter.state.deed).toBe('Rivals at the buried sword seal');
  }
  expect(lengths).toEqual([29.65, 29.7, 29.7]);
});

it('stages two attacking ranks, consumes a ward and resolves an unprotected breach', () => {
  for (const protectedGuard of [true, false]) {
    const { run, participants } = runActivity(
      'frontier-wave',
      { captain: [], left: protectedGuard ? ['ward'] : [], right: [] },
      ['frontier', 'brood'],
      () => 0,
    );
    run.advance(1);
    expect(run.frame().filter((t) => t.kind === 'figure')).toHaveLength(7);
    run.advance(15);
    expect(participants.left.tags.has('wounded')).toBe(!protectedGuard);
    expect(participants.left.tags.has('ward')).toBe(false);
    expect(participants.left.tags.has('breached')).toBe(false);
  }
});

it('braces, takes the first hit and counters with the warded defender still in the line', () => {
  const { run } = runActivity(
    'frontier-wave',
    { captain: [], left: ['ward'], right: [] },
    ['frontier', 'brood'],
    () => 0,
  );
  const tracks = run.animation?.tracks;
  if (!tracks) throw Error('Missing defence');
  const frame = (time: number) => sampleWorldTracks(tracks, time);
  const guard = (time: number) =>
    frame(time).find((t) => t.kind === 'actor' && t.participant === 'left');
  const effects = (time: number) =>
    frame(time).flatMap((t) => (t.kind === 'effect' ? [t.sheet.name] : []));
  expect(guard(1.2)).toMatchObject({ pose: 'support' });
  expect(guard(1.39)).toMatchObject({ pose: 'hit' });
  expect(effects(2.36)).toContain('jade-conduit');
  expect(effects(9.96)).toEqual(expect.arrayContaining(['support-cloud', 'prism-hit']));
  expect(guard(10.15)).toMatchObject({ pose: 'support' });
  expect(effects(11.55)).toContain('jade-conduit');
});

it('returns the sword to the captain after the high arc and rolls the leader onto its side', () => {
  const { run, participants } = runActivity(
    'frontier-wave',
    { captain: [], left: [], right: [] },
    ['frontier', 'brood'],
    () => 0.5,
  );
  const tracks = run.animation?.tracks;
  if (!tracks) throw Error('Missing defence');
  const frame = (time: number) => sampleWorldTracks(tracks, time);
  const blade = (time: number) => frame(time).find((t) => t.kind === 'sprite' && t.width > 2);
  expect(blade(12.95)).toMatchObject({ image: equipment.mount(participants.captain) });
  expect(blade(12.95)?.y).toBeLessThan(-6);
  expect(blade(13.62)?.width).toBeCloseTo(5.55);
  expect(blade(13.95)?.x).toBeLessThan(blade(13.62)?.x ?? 0);
  expect(blade(14.4)).toMatchObject({ image: equipment.sword(participants.captain) });
  const leader = frame(14.4).find((t) => t.kind === 'figure');
  expect(leader).toMatchObject({ center: { height: 0, width: 0.28 }, lift: 0 });
  expect(Math.abs(leader?.lean ?? 0)).toBeCloseTo(1.53);
  expect(leader?.widthScale).toBeCloseTo(0.58);
  expect(frame(15.8).some((t) => t.kind === 'figure')).toBe(false);
});

it('shrinks the deposited parcel in place and keeps its opacity', () => {
  const { run } = runActivity('deliver', { traveller: ['courier'] });
  run.advance(2.765);
  const parcel = run.frame().find((t) => t.kind === 'sprite');
  expect(parcel).toMatchObject({ x: 1.47, opacity: 1 });
  expect(parcel?.y).toBeCloseTo(-0.5);
  expect(parcel?.width).toBeCloseTo(0.4752, 6);
});

it('selects an impact for each beast and only flashes it during contact', () => {
  for (const [pack, sheet] of [
    ['flame', 'cinder-hit'],
    ['ambush', 'silk-knot'],
    ['swarm', 'wind'],
    ['brood', 'claw-rake'],
  ]) {
    const { run } = runActivity('frontier', { captain: [] }, ['frontier', pack]);
    run.advance(4.89);
    const impact = run.frame().find((t) => t.kind === 'effect');
    expect(impact?.sheet.name).toBe(sheet);
    expect(impact?.opacity).toBeCloseTo((8 * 0.01) / 0.52);
    run.advance(0.11);
    expect(run.frame().find((t) => t.kind === 'effect')?.opacity).toBe(1);
    run.advance(0.5);
    expect(run.frame().some((t) => t.kind === 'effect')).toBe(false);
  }
});

it('records the qualifier opponent and advances the winner to the final', () => {
  const { run, participants } = runActivity('trial', { traveller: [], partner: [] }, ['court']);
  run.advance(7);
  expect(participants.traveller.plan).toEqual(['final']);
  expect(participants.traveller.state.opponent).toBe(participants.partner.seed);
});

it('changes patient state after aid and preserves the recipient?s inventory and goals on handoff', () => {
  const { run, participants } = runActivity('aid', { traveller: [], patient: ['wounded'] });
  expect(participants.patient.tags.has('wounded')).toBe(true);
  run.advance(6);
  expect(participants.patient.tags.has('wounded')).toBe(false);
  expect(participants.patient.tags.has('debt')).toBe(true);
  const trade = runActivity(
    'trade',
    { traveller: [], partner: [] },
    [],
    undefined,
    ({ traveller, partner }) => {
      partner.item = 'jade';
      partner.plan = ['trial'];
      traveller.item = 'pill';
      traveller.state.itemSeed = 57;
      traveller.plan = ['patient'];
    },
  );
  trade.run.advance(4.5);
  expect(trade.participants.partner.tags.has('medicine')).toBe(true);
  expect(trade.participants.partner.item).toBe('jade');
  expect(trade.participants.partner.plan).toEqual(['trial']);
  expect(trade.participants.traveller.item).toBeUndefined();
});

it('applies a wound once at the fall and keeps the fallen scout out of the exit walk', () => {
  const { run, participants } = runActivity(
    'red-sash-ambush',
    { porter: ['courier'], rider: [], hunter: [], scout: [] },
    [],
    () => 0,
  );
  const fall = run.animation?.updates?.[0].at;
  if (!fall) throw Error('Missing fall');
  expect(fall).toBeCloseTo(19.102220486405468, 8);
  run.advance(fall - 0.01);
  expect(participants.scout.tags.has('wounded')).toBe(false);
  run.advance(0.02);
  expect(participants.scout.tags.has('wounded')).toBe(true);
  expect(run.frame().some((track) => track.kind === 'actor' && track.participant === 'scout')).toBe(
    false,
  );
  participants.scout.state.opponent = 'changed';
  run.advance(60);
  expect(participants.scout.state.opponent).toBe('changed');
  expect(participants.rider.state.deed).toBeUndefined();
  expect(run.finished).toBe(true);
});

it('summons an independent human figure without requiring another resident', () => {
  const { run } = runActivity('inheritance-sword-memory', { scout: [], elder: [] }, [], () => 0);
  let visible = false;
  for (let i = 0; i < 27; i++) {
    visible ||= run.frame().some((track) => track.kind === 'figure' && !!track.image);
    run.advance(1);
  }
  expect(visible).toBe(true);
});

it('keeps a casual exchange from changing inventory, plans, friendship or debts', () => {
  const { run, participants } = runActivity(
    'trade',
    { traveller: ['debt'], partner: [] },
    [],
    undefined,
    ({ traveller, partner }) => {
      traveller.item = 'scroll';
      partner.item = 'pearl';
      partner.plan = ['trial'];
    },
  );
  run.advance(4.5);
  expect(participants.traveller.item).toBe('scroll');
  expect(participants.traveller.tags.has('debt')).toBe(true);
  expect(participants.partner.item).toBe('pearl');
  expect(participants.partner.plan).toEqual(['trial']);
  expect(participants.partner.tags.has('friend')).toBe(false);
});

it('rotates encounter choices from one seeded draw and the previous performance count', () => {
  const draw = vi.fn(() => 0);
  const durations = [0, 1, 2, 3].map(
    (visits) =>
      runActivity(
        'rivals-at-the-buried-sword-seal',
        { hunter: [], invoker: [], sage: [] },
        [],
        draw,
        undefined,
        visits,
      ).run.animation?.duration,
  );
  expect(durations).toEqual([29.65, 29.7, 29.7, 29.65]);
  expect(draw).toHaveBeenCalledTimes(4);
});

it('resolves a solo hunt at the impact and never grants a fallen hunter a pearl', () => {
  for (const ward of [true, false]) {
    const {
      run,
      participants: { traveller },
    } = runActivity('hunt', { traveller: ward ? ['ward'] : [] }, [], () => 0);
    run.advance(4.04);
    expect(traveller.tags.has('dead')).toBe(false);
    expect(traveller.tags.has('ward')).toBe(ward);
    run.advance(0.02);
    expect(traveller.tags.has('dead')).toBe(!ward);
    expect(traveller.tags.has('ward')).toBe(false);
    run.advance(2);
    expect(traveller.item).toBe(ward ? 'pearl' : undefined);
  }
});

it('allows a courier to send a letter and distinguishes sword study from drills', () => {
  const letter = runActivity('send-letter', { traveller: ['transport', 'courier'] });
  expect(letter.run.animation?.duration).toBe(7.25);
  const work = (station: string) => {
    const { run } = runActivity('work', { traveller: ['working'] }, [
      'sect',
      'swordCourt',
      station,
    ]);
    run.advance(2.06);
    return run.frame();
  };
  expect(work('study').some((t) => t.kind === 'actor' && t.lift > 0)).toBe(true);
  expect(work('drill').some((t) => t.kind === 'actor' && t.pose === 'hit')).toBe(true);
});

it('gives the master and pupil their own activities, relationship and plans', () => {
  const {
    run,
    participants: { traveller, partner },
  } = runActivity(
    'accept-pupil',
    { traveller: ['advanced'], partner: [] },
    [],
    undefined,
    ({ traveller, partner }) => {
      traveller.name = 'Lin';
      partner.name = 'Ke';
    },
  );
  const label = run.animation?.activity;
  if (typeof label !== 'function') throw Error('Expected separate activities');
  expect(label('traveller')).toBe('Offering a training manual');
  expect(label('partner')).toBe('Accepting a master');
  run.advance(9);
  expect(traveller.state).toMatchObject({
    partner: partner.seed,
    relationship: 'pupil',
    meeting: 'inherit-art',
    deed: 'Took a pupil named Ke',
  });
  expect(partner.state).toMatchObject({
    partner: traveller.seed,
    relationship: 'teacher',
    meeting: 'inherit-art',
    deed: 'Began studying under Lin',
  });
  expect(traveller.plan).toEqual(['art-stone-splitting-palm', 'meet']);
  expect(partner.plan).toEqual(['windblown-pages', 'restore-manual', 'meet']);
});
