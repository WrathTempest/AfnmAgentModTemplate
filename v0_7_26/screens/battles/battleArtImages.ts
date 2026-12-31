// Match the map's thumbnail lookup: resolve imported URLs so mod images pass through.
// 192px covers the art chips and tooltips at twice their displayed size.
const originals = import.meta.glob<string>('../../assets/battleArts/**/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
});
const thumbnails = import.meta.glob<string>('../../assets/battleArts/**/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
  query: '?w=192&h=192&fit=inside',
});

const icons = new Map<string, string>();
for (const [path, original] of Object.entries(originals)) {
  const thumbnail = thumbnails[path];
  if (thumbnail) icons.set(original, thumbnail);
}

export function getBattleArtImage(source: string): string {
  return icons.get(source) ?? source;
}
