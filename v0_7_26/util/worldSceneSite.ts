import type {
  WorldScenePoint,
  WorldSceneCell,
  WorldSceneSurvey,
  WorldSceneSite,
} from '../types/worldSceneSite';

export const scenePitch = 28.16 / ((49.65 * Math.sqrt(3)) / 2);
export const hexRadius = 18;
/** Standing height in hex radii, shared by staged residents and road traffic. */
export const residentHeight = 0.16;

/** Bind an encounter to the actual selected cells. The terrain supplies any
 * irregular coastline, streams, crossing endpoints and other painted landmarks.
 * A river bank is inset from the centre of its water cell, a lake ends at the edge. */
export function worldSceneSite(
  survey: WorldSceneSurvey,
  cell: WorldSceneCell,
  feature?: WorldSceneCell,
  shoreline?: 'river' | 'lake',
): WorldSceneSite {
  const [cx, cy] = cell.xy,
    cz = cy / scenePitch;
  const fx = feature?.xy[0] ?? cx + 1,
    fz = feature ? feature.xy[1] / scenePitch : cz;
  const distance = Math.hypot(fx - cx, fz - cz) || 1;
  const dx = (fx - cx) / distance,
    dz = (fz - cz) / distance;
  const lip = distance * (shoreline === 'river' ? 0.77 : 0.5);
  const span = shoreline ? lip : feature ? 0.51 : 0;
  const x = cx + dx * span,
    z = cz + dz * span;
  const point = (u: number, v: number): WorldScenePoint => [
    x + dx * u - dz * v,
    z + dz * u + dx * v,
  ];
  const bank = shoreline
    ? { water: (along: number, t: number) => point(0.012 + t * 0.22, along * 0.018) }
    : undefined;
  const rim: WorldScenePoint = [cx + dx * lip, cz + dz * lip];
  return {
    x,
    z,
    dx,
    dz,
    cell,
    feature,
    bank,
    survey,
    focus: feature ? (feature.terrain === 'crevasse' ? rim : [fx, fz]) : undefined,
    fateRim: () => ({ x: rim[0], z: rim[1], nx: dx, nz: dz }),
    project(forward, lateral, swim) {
      if (bank)
        return swim
          ? bank.water(lateral * 12, 0.34 + forward * 0.24)
          : point(-0.035 - (0.61 - forward) * 0.39, lateral * 0.39);
      return feature
        ? point(forward * 0.63, lateral * 0.83)
        : point(forward * 1.09, lateral * 1.07);
    },
  };
}
