import type {
  WorldSceneSurvey,
  WorldScenePoint,
  WorldSceneCell,
} from '../../../../../types/worldSceneSite';
import type { WorldIsland } from '../../../../../types/worldAspectRendering';
import { hexRadius, scenePitch } from '../../../../../util/worldSceneSite';

const average = (a: WorldScenePoint, b: WorldScenePoint, t = 0.5): WorldScenePoint => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

export function mirrorSites(survey: WorldSceneSurvey) {
  survey.mirrors = survey.cells
    .filter((c) => c.terrain === 'mirror')
    .map((cell) => ({
      cells: [cell],
      loops: [
        Array.from({ length: 6 }, (_, i): WorldScenePoint => [
          cell.xy[0] + Math.cos((i * Math.PI) / 3),
          cell.xy[1] + Math.sin((i * Math.PI) / 3) * scenePitch,
        ]),
      ],
    }));
}

export function forgeSites(survey: WorldSceneSurvey) {
  const forgePulses = new Map<string, { a: WorldScenePoint; b: WorldScenePoint }>();
  for (const cell of survey.cells)
    if (cell.terrain === 'temperingSeam') {
      const [x, y] = cell.xy;
      forgePulses.set(cell.key, { a: [x - 0.12, y], b: [x + 0.12, y - 0.05] });
    }
  survey.encounterGeometry = { forgePulses };
}

export function strandSites(survey: WorldSceneSurvey) {
  const plateStrands = survey.cells.flatMap((cell) => {
    const other = cell.terrain === 'slateShelf' && cell.near.find((c) => c?.claimable);
    if (!other) return [];
    const [x, y] = average(cell.xy, other.xy, 0.44);
    return [{ a: { x, y }, b: { x: cell.xy[0], y: cell.xy[1] } }];
  });
  survey.encounterGeometry = { plateStrands };
}

export function crossingSites(survey: WorldSceneSurvey) {
  const geometry: Required<
    Pick<NonNullable<WorldSceneSurvey['encounterGeometry']>, 'islandCrossings'>
  > = { islandCrossings: [] };
  survey.encounterGeometry = geometry;
  for (const cell of survey.cells) {
    if (cell.terrain === 'skyChasm' || cell.terrain === 'openSky') {
      for (let i = 0; i < 6; i++) {
        const start = cell.near[i],
          end = cell.near[(i + 3) % 6];
        if (start?.claimable) start.fracture = true;
        if (i < 3 && start?.claimable && end?.claimable)
          geometry.islandCrossings.push({
            start,
            end,
            span: [cell],
            shoreA: average(start.xy, cell.xy),
            shoreB: average(end.xy, cell.xy),
          });
      }
    }
  }
}

export function islandSites(world: WorldSceneSurvey, island?: WorldIsland) {
  if (!island) return crossingSites(world);
  world.isleStreams = [];
  world.encounterGeometry = { islandCrossings: [] };
  const coasts: { cell: WorldSceneCell; gap: WorldSceneCell; lip: WorldScenePoint }[] = [];
  for (const cell of world.cells) {
    if (!cell.claimable) continue;
    cell.shore = cell.near.map((gap) => {
      if (gap?.terrain !== 'skyChasm') return;
      let dry = cell.xy,
        sky = gap.xy;
      for (let i = 0; i < 9; i++) {
        const mid = average(dry, sky);
        if (island.terrain(mid[0] * hexRadius, mid[1] * hexRadius) === 'skyChasm') sky = mid;
        else dry = mid;
      }
      coasts.push({ cell, gap, lip: dry });
      return dry;
    });
  }
  const distance = (a: WorldScenePoint, b: WorldScenePoint) =>
    Math.hypot(a[0] - b[0], (a[1] - b[1]) / scenePitch);
  if (island.outlet) {
    const { x, y, side } = island.outlet;
    const lip: WorldScenePoint = [x / hexRadius, y / hexRadius];
    const angle = ((side + 0.5) * Math.PI) / 3;
    const target: WorldScenePoint = [
      lip[0] - (Math.cos(angle) * Math.sqrt(3)) / 2,
      lip[1] - ((Math.sin(angle) * Math.sqrt(3)) / 2) * scenePitch,
    ];
    const mouth = world.cells
      .filter((c) => c.terrain === 'isleWater')
      .sort((a, b) => distance(a.xy, target) - distance(b.xy, target))[0];
    if (mouth && distance(mouth.xy, target) < 1.5) {
      mouth.shore = [];
      mouth.shore[side] = lip;
      world.isleStreams.push(Object.assign([mouth], { outletSide: side }));
    }
  }
  if (!island.bridge) return;
  const { a, b } = island.bridge;
  const shoreA: WorldScenePoint = [a.x / hexRadius, a.y / hexRadius],
    shoreB: WorldScenePoint = [b.x / hexRadius, b.y / hexRadius];
  const nearest = (point: WorldScenePoint) =>
    coasts
      .filter((c) => distance(c.lip, point) < 1.2)
      .sort((l, r) => distance(l.lip, point) - distance(r.lip, point))[0];
  const first = nearest(shoreA);
  if (!first) return;
  const last = nearest(shoreB);
  // The far side can belong to a different province. Only the local end
  // needs a host, while the span still uses both painted endpoints.
  world.encounterGeometry.islandCrossings?.push({
    start: first.cell,
    end: last?.cell ?? first.cell,
    span: last ? [first.gap, last.gap] : [first.gap],
    shoreA,
    shoreB,
  });
}
