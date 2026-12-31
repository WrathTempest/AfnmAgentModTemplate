import { useStore } from 'reactflow';

// Map actors are at most 117 world pixels wide, with a maximum zoom of 1.5.
// 384px covers that size at 2x pixel density without decoding 1536px artwork.
// Resolve by the imported full-size URL so overrides keep their correct image,
// and custom/mod images without a generated variant pass through unchanged.
// Skip event poses in all three globs so Vite never builds map thumbnails for them.
const originals = import.meta.glob<string>(
  [
    '../../assets/npc/*.{png,jpg,jpeg,webp}',
    '!../../assets/npc/*-{afraid,angry,blushing,bowing,examining,flushed,hushing,laughing,offering,pointing,sad,sensuous,serious,shouting,shrugging,smiling,smug,startled,stern,thoughtful,weary,worried}.png',
    '../../assets/player/**/idle.{png,jpg,jpeg,webp}',
    '../../assets/player/{male,female}/[0-9][0-9].png',
    '../../assets/item/mount/*.{png,jpg,jpeg,webp}',
  ],
  {
    eager: true,
    import: 'default',
  },
);
const thumbnails = import.meta.glob<string>(
  [
    '../../assets/npc/*.{png,jpg,jpeg,webp}',
    '!../../assets/npc/*-{afraid,angry,blushing,bowing,examining,flushed,hushing,laughing,offering,pointing,sad,sensuous,serious,shouting,shrugging,smiling,smug,startled,stern,thoughtful,weary,worried}.png',
    '../../assets/player/**/idle.{png,jpg,jpeg,webp}',
    '../../assets/player/{male,female}/[0-9][0-9].png',
    '../../assets/item/mount/*.{png,jpg,jpeg,webp}',
  ],
  {
    eager: true,
    import: 'default',
    query: '?w=384&h=384&fit=inside',
  },
);

const smallThumbnails = import.meta.glob<string>(
  [
    '../../assets/npc/*.{png,jpg,jpeg,webp}',
    '!../../assets/npc/*-{afraid,angry,blushing,bowing,examining,flushed,hushing,laughing,offering,pointing,sad,sensuous,serious,shouting,shrugging,smiling,smug,startled,stern,thoughtful,weary,worried}.png',
    '../../assets/player/**/idle.{png,jpg,jpeg,webp}',
    '../../assets/player/{male,female}/[0-9][0-9].png',
    '../../assets/item/mount/*.{png,jpg,jpeg,webp}',
  ],
  {
    eager: true,
    import: 'default',
    query: '?w=128&h=128&fit=inside',
  },
);

const mapImages = new Map<string, string>();
const smallMapImages = new Map<string, string>();
for (const [path, original] of Object.entries(originals)) {
  const thumbnail = thumbnails[path];
  if (thumbnail) mapImages.set(original, thumbnail);
  const smallThumbnail = smallThumbnails[path];
  if (smallThumbnail) smallMapImages.set(original, smallThumbnail);
}

export function canUseSmallMapSprite(zoom: number, pixelRatio: number): boolean {
  return 117 * zoom * pixelRatio <= 128;
}

export function useSmallMapSprites(): boolean {
  // Subscribe to the resolution boundary, not to every camera transform.
  return useStore((state) => canUseSmallMapSprite(state.transform[2], window.devicePixelRatio));
}

export function getMapSpriteImage(source: string, small = false): string {
  return (small ? smallMapImages : mapImages).get(source) ?? source;
}
