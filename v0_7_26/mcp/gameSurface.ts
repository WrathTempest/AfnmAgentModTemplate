/** Match the game's native dialogs and custom modal surfaces without sending input. */
const visible = (entry: HTMLElement) =>
  !entry.closest('[aria-hidden="true"], [inert], [data-mcp-exclude]') &&
  entry.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true });
export function currentGameSurface(): HTMLElement {
  const native = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')]
    .filter(visible)
    .at(-1);
  const boundary = native ?? document.body;
  const overlays = [
    ...boundary.querySelectorAll<HTMLElement>('.MuiModal-root, [data-controller-modal]'),
  ].filter(visible);
  const top =
    overlays
      .map((entry, index) => ({
        entry,
        index,
        z: Number.parseInt(getComputedStyle(entry).zIndex, 10) || 1300,
      }))
      .sort((a, b) =>
        a.entry.contains(b.entry)
          ? -1
          : b.entry.contains(a.entry)
            ? 1
            : a.z - b.z || a.index - b.index,
      )
      .at(-1)?.entry ?? boundary;
  return top;
}
export function isGameSurfaceAvailable(element: HTMLElement): boolean {
  return visible(element) && currentGameSurface().contains(element);
}

/** Small, searchable visible-text rows complement domain data on every screen. */
export function currentScreenText(): { id: string; text: string; kind: string }[] {
  if (typeof document === 'undefined') return [];
  const surface = currentGameSurface();
  const selector =
    'h1,h2,h3,h4,h5,h6,p,li,label,button,[role="status"],[role="button"],.MuiTypography-root';
  const grouped = new Map<HTMLElement, string[]>();
  const walker = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parent = node.parentElement;
    if (!parent || parent.closest('script,style,noscript,svg,[role="tooltip"]') || !visible(parent))
      continue;
    const text = node.textContent ?? '';
    if (!text.trim()) continue;
    const owner = parent.closest<HTMLElement>(selector) ?? parent;
    const parts = grouped.get(owner) ?? [];
    parts.push(text);
    grouped.set(owner, parts);
  }
  const seen = new Set<string>();
  const rows: { id: string; text: string; kind: string }[] = [];
  for (const [element, parts] of grouped) {
    const text = (element.getAttribute('aria-label') ?? parts.join(' '))
      .replace(/\s+/g, ' ')
      .trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    for (let offset = 0; offset < text.length; offset += 1000) {
      rows.push({
        id: String(rows.length),
        text: text.slice(offset, offset + 1000),
        kind: element.tagName.toLowerCase(),
      });
    }
  }
  return rows;
}
