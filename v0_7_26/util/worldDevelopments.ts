import type { WorldProvince, WorldShapingState } from '../types/worldShaping';
import type { WorldAspect } from '../types/worldAspect';

/** Pass a proposed aspect to preview the new region before spending or repainting. */
export function connectedRegion(
  start: WorldProvince,
  state: WorldShapingState,
  aspectId: WorldAspect['id'],
  pillar?: WorldProvince,
) {
  const region = [start];
  const visited = new Set([start.id]);
  if (pillar) visited.add(pillar.id);
  for (const province of region) {
    for (const neighbor of province.neighbors) {
      if (visited.has(neighbor.id)) continue;
      const entry = state.provinces[neighbor.id];
      if (entry?.status !== 'claimed' || entry.aspectId !== aspectId) continue;
      visited.add(neighbor.id);
      region.push(neighbor);
    }
  }
  return region;
}

/** Visit each developed region once. The pillar displays an aspect but never
 * contributes a province or connects two regions. */
export function* worldDevelopments(
  provinces: Iterable<WorldProvince>,
  pillar: WorldProvince,
  state: WorldShapingState,
) {
  const visited = new Set([pillar.id]);
  for (const start of provinces) {
    const site = state.provinces[start.id];
    if (site?.status !== 'claimed' || !site.development || visited.has(start.id)) continue;
    const { aspectId } = site;
    const region = connectedRegion(start, state, aspectId, pillar);
    for (const { id } of region) {
      visited.add(id);
      const entry = state.provinces[id];
      if (entry?.status === 'claimed' && entry.development)
        yield { provinceId: id, development: entry.development, aspectId, count: region.length };
    }
  }
}
