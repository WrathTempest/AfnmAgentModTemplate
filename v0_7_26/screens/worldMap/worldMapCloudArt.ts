import cloudAtlas from '../../assets/worldMap/fog/cloud-atlas.png?w=640';
export const cloudLayerSize = 512;
export const cloudLayerCount = 4;
const cloudCropPadding = 88;
interface CloudCrop {
  height: number;
  seedX: number;
  seedY: number;
  width: number;
  x: number;
  y: number;
}

const cloudCrops: readonly CloudCrop[] = [
  { x: 0, y: 24, width: 1240, height: 300, seedX: 600, seedY: 180 },
  { x: 0, y: 453, width: 912, height: 447, seedX: 300, seedY: 650 },
  { x: 582, y: 823, width: 651, height: 184, seedX: 900, seedY: 900 },
  { x: 15, y: 954, width: 1042, height: 284, seedX: 500, seedY: 1120 },
];
const sourceAtlasSize = 1254;

function createCloudComponentMask(
  source: ImageData,
  seedX: number,
  seedY: number,
): HTMLCanvasElement {
  const alphaThreshold = 8;
  const pixelCount = source.width * source.height;
  const visited = new Uint8Array(pixelCount);
  const stack = new Int32Array(pixelCount);
  const output = new Uint8ClampedArray(pixelCount * 4);
  const startX = Math.round((seedX / sourceAtlasSize) * (source.width - 1));
  const startY = Math.round((seedY / sourceAtlasSize) * (source.height - 1));
  let stackLength = 1;
  stack[0] = startY * source.width + startX;
  visited[stack[0]] = 1;

  while (stackLength > 0) {
    stackLength -= 1;
    const pixel = stack[stackLength];
    if (source.data[pixel * 4 + 3] < alphaThreshold) continue;
    const x = pixel % source.width;
    const y = Math.floor(pixel / source.width);
    const outputOffset = pixel * 4;
    output[outputOffset] = 255;
    output[outputOffset + 1] = 255;
    output[outputOffset + 2] = 255;
    output[outputOffset + 3] = 255;

    const neighbours = [
      x > 0 ? pixel - 1 : -1,
      x + 1 < source.width ? pixel + 1 : -1,
      y > 0 ? pixel - source.width : -1,
      y + 1 < source.height ? pixel + source.width : -1,
    ];
    for (const neighbour of neighbours) {
      if (neighbour < 0 || visited[neighbour] === 1) continue;
      visited[neighbour] = 1;
      if (source.data[neighbour * 4 + 3] < alphaThreshold) continue;
      stack[stackLength] = neighbour;
      stackLength += 1;
    }
  }

  const mask = document.createElement('canvas');
  mask.width = source.width;
  mask.height = source.height;
  const context = mask.getContext('2d');
  if (!context) throw new Error('World map fog could not isolate a cloud texture.');
  context.putImageData(new ImageData(output, source.width, source.height), 0, 0);
  return mask;
}

function featherCloudCrop(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  context.save();
  context.globalCompositeOperation = 'destination-in';
  const horizontal = context.createLinearGradient(x, 0, x + width, 0);
  horizontal.addColorStop(0, 'rgba(255,255,255,0)');
  horizontal.addColorStop(0.06, 'white');
  horizontal.addColorStop(0.94, 'white');
  horizontal.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = horizontal;
  context.fillRect(x, y, width, height);

  const vertical = context.createLinearGradient(0, y, 0, y + height);
  vertical.addColorStop(0, 'rgba(255,255,255,0)');
  vertical.addColorStop(0.08, 'white');
  vertical.addColorStop(0.92, 'white');
  vertical.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = vertical;
  context.fillRect(x, y, width, height);
  context.restore();
}

/** Match the previous ImageBitmap flipY/premultiply options without GPU readback on upload. */
export function cloudUploadPixels(image: ImageData): Uint8Array {
  const pixels = new Uint8Array(image.data.length);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const source = (y * image.width + x) * 4;
      const target = ((image.height - y - 1) * image.width + x) * 4;
      const alpha = image.data[source + 3];
      for (let channel = 0; channel < 3; channel++) {
        pixels[target + channel] = Math.round((image.data[source + channel] * alpha) / 255);
      }
      pixels[target + 3] = alpha;
    }
  }
  return pixels;
}

async function prepareLayers(image: HTMLImageElement): Promise<readonly Uint8Array[]> {
  const layers: Uint8Array[] = [];
  const sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = image.naturalWidth;
  sourceCanvas.height = image.naturalHeight;
  const sourceContext = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!sourceContext) throw new Error('Cloud preparation unavailable.');
  sourceContext.drawImage(image, 0, 0);
  const sourcePixels = sourceContext.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
  const layerCanvas = document.createElement('canvas');
  layerCanvas.width = cloudLayerSize;
  layerCanvas.height = cloudLayerSize;
  const context = layerCanvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Cloud preparation unavailable.');
  for (const crop of cloudCrops) {
    context.clearRect(0, 0, cloudLayerSize, cloudLayerSize);
    context.globalCompositeOperation = 'source-over';
    const sourceX = (crop.x / sourceAtlasSize) * image.naturalWidth;
    const sourceY = (crop.y / sourceAtlasSize) * image.naturalHeight;
    const sourceWidth = (crop.width / sourceAtlasSize) * image.naturalWidth;
    const sourceHeight = (crop.height / sourceAtlasSize) * image.naturalHeight;
    const availableSize = cloudLayerSize - cloudCropPadding * 2;
    const scale = Math.min(availableSize / sourceWidth, availableSize / sourceHeight);
    const destinationWidth = sourceWidth * scale;
    const destinationHeight = sourceHeight * scale;
    const destinationX = (cloudLayerSize - destinationWidth) / 2;
    const destinationY = (cloudLayerSize - destinationHeight) / 2;
    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      destinationX,
      destinationY,
      destinationWidth,
      destinationHeight,
    );
    const componentMask = createCloudComponentMask(sourcePixels, crop.seedX, crop.seedY);
    context.save();
    context.globalCompositeOperation = 'destination-in';
    context.drawImage(
      componentMask,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      destinationX,
      destinationY,
      destinationWidth,
      destinationHeight,
    );
    context.restore();
    featherCloudCrop(context, destinationX, destinationY, destinationWidth, destinationHeight);
    layers.push(cloudUploadPixels(context.getImageData(0, 0, cloudLayerSize, cloudLayerSize)));
    // Keep preparation out of a single screen-transition task.
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  }
  return layers;
}

let prepared: Promise<readonly Uint8Array[]> | undefined;
/** Four immutable layers survive map remounts, rather than rebuilding and reading back canvases. */
export function prepareWorldMapCloudLayers(): Promise<readonly Uint8Array[]> {
  if (!prepared) {
    const image = new Image();
    image.decoding = 'async';
    image.src = cloudAtlas;
    prepared = image
      .decode()
      .then(() => prepareLayers(image))
      .catch((error: unknown) => {
        prepared = undefined;
        throw error;
      });
  }
  return prepared;
}
