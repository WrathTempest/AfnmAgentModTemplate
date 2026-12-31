import { describe, expect, it } from 'vitest';
import { convertToObjectURL, convertUploadedEntityImage } from './customImageUrl';

describe('custom image URLs', () => {
  it.each([
    '/src/assets/npc/disciple.png',
    './disciple-abc123.webp',
    '../assets/disciple.webp',
    'data:image/png;base64,abc',
    'https://example.com/disciple.webp',
    'customimg://disciple.webp',
  ])('preserves a renderable URL: %s', (url) => {
    expect(convertToObjectURL(url)).toBe(url);
  });

  it('still resolves stored upload filenames through the custom image protocol', () => {
    expect(convertToObjectURL('uploaded-disciple.webp')).toBe('customimg://uploaded-disciple.webp');
  });

  it('preserves bundled poses and variants while resolving uploaded poses', () => {
    expect(
      convertUploadedEntityImage({
        idle: './disciple.webp',
        hit: '/src/assets/npc/disciple-hit.png',
        variants: [{ condition: 'hp < 10', idle: 'uploaded-wounded.webp' }],
      }),
    ).toEqual({
      idle: './disciple.webp',
      hit: '/src/assets/npc/disciple-hit.png',
      variants: [{ condition: 'hp < 10', idle: 'customimg://uploaded-wounded.webp' }],
    });
  });
});
