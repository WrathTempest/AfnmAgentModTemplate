const originals = import.meta.glob<string>(
  [
    '../../assets/locations/icon/**/*.{png,jpg,jpeg,webp}',
    '../../assets/monster/*.{png,jpg,jpeg,webp}',
    '!../../assets/monster/*-*.{png,jpg,jpeg,webp}',
  ],
  {
    eager: true,
    import: 'default',
  },
);
const thumbnails = import.meta.glob<string>(
  [
    '../../assets/locations/icon/**/*.{png,jpg,jpeg,webp}',
    '../../assets/monster/*.{png,jpg,jpeg,webp}',
    '!../../assets/monster/*-*.{png,jpg,jpeg,webp}',
  ],
  {
    eager: true,
    import: 'default',
    query: '?w=256&h=256&fit=inside',
  },
);

const mapIcons = new Map<string, string>();
for (const [path, original] of Object.entries(originals)) {
  const thumbnail = thumbnails[path];
  if (thumbnail) mapIcons.set(original, thumbnail);
}

/** Keep the original artwork whenever the displayed physical pixels need it. */
export function canUseMapIconThumbnail(size: number, zoom: number, pixelRatio: number): boolean {
  return size * zoom * pixelRatio <= 256;
}

export function getMapLocationIcon(source: string, thumbnail: boolean): string {
  return thumbnail ? (mapIcons.get(source) ?? source) : source;
}
