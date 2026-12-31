/** SVG filter animations invalidate styles even when no element uses the filter. */
export function observeShardTextFilter(svg: SVGSVGElement): () => void {
  const tracked = new Set<Element>();
  const visible = new Set<Element>();
  let running = false;
  svg.pauseAnimations();

  const sync = () => {
    const next = visible.size > 0;
    if (running === next) return;
    running = next;
    if (running) svg.unpauseAnimations();
    else svg.pauseAnimations();
  };
  const intersections = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!tracked.has(entry.target)) continue;
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    sync();
  });
  const track = (element: Element) => {
    if (tracked.has(element)) return;
    tracked.add(element);
    intersections.observe(element);
  };
  const discover = (element: Element) => {
    if (element.matches('.tooltip-shard')) track(element);
    element.querySelectorAll('.tooltip-shard').forEach(track);
  };
  discover(document.body);
  const mutations = new MutationObserver((records) => {
    // Inspect new subtrees, rather than querying the whole game on every mount.
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof Element) discover(node);
      }
    }
    for (const element of tracked) {
      if (element.isConnected) continue;
      intersections.unobserve(element);
      tracked.delete(element);
      visible.delete(element);
    }
    sync();
  });
  mutations.observe(document.body, { childList: true, subtree: true });
  return () => {
    mutations.disconnect();
    intersections.disconnect();
    svg.pauseAnimations();
  };
}
