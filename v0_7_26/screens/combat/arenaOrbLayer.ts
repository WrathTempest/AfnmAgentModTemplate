/** Find the actor's DOM orb overlay beside the combat canvas. */
export function findArenaOrbGroup(
  canvas: HTMLCanvasElement,
  actorId: string,
): HTMLDivElement | undefined {
  const layer = canvas.closest<HTMLElement>('[data-combat-arena-layer]');
  const groups = layer?.querySelectorAll<HTMLDivElement>('[data-arena-orbs]');
  return Array.from(groups ?? []).find((group) => group.dataset.arenaOrbs === actorId);
}
