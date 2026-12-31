/**
 * Shrinks a base64 image data URL before it is uploaded with a challenge seal.
 *
 * Custom combat images are read off disk at full resolution (multi-megabyte
 * PNGs are common at the recommended 1536x1536 size). Sent as-is, seven slots
 * of that easily blow the submission payload and the server's memory limit. We
 * re-encode each image to WebP, scaled so its longest side is at most
 * `maxDimension`, which typically cuts the size by an order of magnitude while
 * preserving transparency.
 *
 * Runs in the renderer via an offscreen canvas. Returns the original data URL
 * unchanged if the input is not a decodable image, the browser cannot encode
 * WebP, or re-encoding would not actually make it smaller.
 */
const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image decode failed'));
    img.src = src;
  });

export const compressSubmissionImage = async (
  dataUrl: string,
  maxDimension = 1536,
  quality = 0.82,
): Promise<string> => {
  if (!dataUrl.startsWith('data:image/')) return dataUrl;

  try {
    const img = await loadImage(dataUrl);
    const longest = Math.max(img.width, img.height);
    if (longest === 0) return dataUrl;

    const scale = longest > maxDimension ? maxDimension / longest : 1;
    const width = Math.round(img.width * scale);
    const height = Math.round(img.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return dataUrl;
    ctx.drawImage(img, 0, 0, width, height);

    const encoded = canvas.toDataURL('image/webp', quality);
    // Browsers that cannot encode WebP silently fall back to PNG (or an empty
    // 'data:,'), which can be larger than the source. Only take the result when
    // it is genuinely WebP and smaller.
    if (!encoded.startsWith('data:image/webp')) return dataUrl;
    return encoded.length < dataUrl.length ? encoded : dataUrl;
  } catch {
    return dataUrl;
  }
};

/**
 * Compress every slot of a custom-image submission map. Slots are processed
 * concurrently; any slot that fails to compress keeps its original data URL.
 */
export const compressSubmissionImages = async (
  images: Record<string, string>,
): Promise<Record<string, string>> => {
  const entries = await Promise.all(
    Object.entries(images).map(
      async ([slot, dataUrl]): Promise<[string, string]> => [
        slot,
        await compressSubmissionImage(dataUrl),
      ],
    ),
  );
  return Object.fromEntries(entries);
};
