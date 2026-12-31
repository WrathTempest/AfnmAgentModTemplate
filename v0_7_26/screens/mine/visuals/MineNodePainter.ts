import type { MineCanvasFrame } from '../MineCanvasTypes';
import type { MineTheme, SceneNode } from './VisualTypes';
import type { createImageCache } from './ImageCache';
import { mineralMaterial } from './MineralLight';
import { nodeLighting } from './NodeLighting';
import { t } from '../../../util/translation';

interface NodePainterEnvironment {
  images: ReturnType<typeof createImageCache>;
  theme: MineTheme;
  lightAt(x: number, y: number): number;
}
const loaded = (image: HTMLImageElement | undefined): image is HTMLImageElement =>
  Boolean(image?.complete && image.naturalWidth);

/** Node bodies, borders and mineral relief share the same world transform. */
export function createMineNodePainter({ images, theme, lightAt }: NodePainterEnvironment) {
  function drawNode(ctx: CanvasRenderingContext2D, node: SceneNode, frame: MineCanvasFrame): void {
    const scale = Math.max(0.04, frame.viewport.zoom),
      effects = frame.quality !== 'off';
    function circle(x: number, y: number, radius: number, color: string, width: number): void {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    const radius = node.size / 2,
      image = images.image(node.icon),
      policy = nodeLighting(node, theme);
    const size = node.size * (!node.reached || node.name === 'Mine Entrance' ? 1.2 : 1),
      spent = node.reached && node.kind !== 'vein';
    const hovered = Boolean(
      frame.pointer?.active &&
      !frame.pointer.dragging &&
      Math.abs(node.x - frame.pointer.x) <= radius &&
      Math.abs(node.y - frame.pointer.y) <= radius,
    );
    const double = node.extracting || node.reached || node.kind === 'vein';
    const borderRadius = node.kind === 'vein' ? size / 2 + 5 / scale : radius;
    const border = node.extracting
      ? 'gold'
      : node.kind === 'vein' && !node.reached
        ? hovered
          ? '#b4ecff'
          : '#8be9fd'
        : node.reached
          ? 'orange'
          : hovered
            ? 'rgb(50,50,50)'
            : 'rgb(10,10,10)';
    const incidentCursor =
      effects && frame.pointer?.active
        ? Math.max(
            0,
            1 - Math.hypot(node.x - frame.pointer.x, node.y - frame.pointer.y) / (260 / scale),
          )
        : 0;
    const mineral =
      effects &&
      scale > 0.38 &&
      (policy.role === 'source' || policy.role === 'reflector') &&
      loaded(image)
        ? mineralMaterial(image)
        : undefined;
    if (mineral) {
      const dx = frame.pointer?.active ? node.x - frame.pointer.x : 1,
        dy = frame.pointer?.active ? node.y - frame.pointer.y : 2;
      const length = Math.max(1, Math.hypot(dx, dy)),
        offset = 2 + incidentCursor * 3;
      ctx.save();
      ctx.globalAlpha = 0.38;
      ctx.drawImage(
        mineral.shadow,
        node.x - size * 0.625 + (dx / length) * offset,
        node.y - size * 0.625 + (dy / length) * offset,
        size * 1.25,
        size * 1.25,
      );
      ctx.restore();
      if (!spent) {
        const incident = Math.min(1, incidentCursor + lightAt(node.x, node.y) * 3);
        const alpha =
          policy.role === 'source' ? 0.065 + incidentCursor * 0.04 : incident * policy.reflection;
        if (alpha > 0.002) {
          const extent = node.size * (node.kind === 'vein' ? 3.6 : 2.8);
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = alpha;
          ctx.drawImage(mineral.bloom, node.x - extent / 2, node.y - extent / 2, extent, extent);
          ctx.restore();
        }
      }
    }
    if (node.signal) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      circle(node.x, node.y, radius, '#8be9fd99', 1.8);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = hovered && !node.reached ? 'rgb(25,25,25)' : 'black';
      ctx.fill();
      if (double) {
        circle(node.x, node.y, borderRadius - 0.5, border, 1);
        circle(node.x, node.y, borderRadius - 2.5, border, 1);
      } else circle(node.x, node.y, borderRadius - 1.5, border, 3);
    }
    if (loaded(image) && scale > 0.19 && !node.signal) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(node.x, node.y, size / 2, 0, Math.PI * 2);
      ctx.clip();
      if (node.size <= 60)
        ctx.drawImage(
          images.sprite(image, spent),
          node.x - size / 2,
          node.y - size / 2,
          size,
          size,
        );
      else {
        const ratio = Math.min(size / image.naturalWidth, size / image.naturalHeight),
          w = image.naturalWidth * ratio,
          h = image.naturalHeight * ratio;
        ctx.drawImage(image, node.x - w / 2, node.y - h / 2, w, h);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = spent ? '#101516' : '#202a28';
      ctx.beginPath();
      ctx.arc(node.x, node.y, Math.max(radius * 0.65, 1.5 / scale), 0, Math.PI * 2);
      ctx.fill();
    }
    if (scale > 0.3 && node.signal) {
      ctx.save();
      const maxFontSize = node.kind === 'goldwalker' ? 11 : 14;
      ctx.font = `${Math.min(maxFontSize, node.size / 3)}px normalFont,serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#a9dfdf';
      ctx.fillText(t(node.name), node.x, node.y);
      ctx.restore();
    } else if (
      scale > 0.3 &&
      !loaded(image) &&
      !node.signal &&
      (node.kind === 'unknown' || node.kind === 'locked' || !node.icon)
    ) {
      ctx.save();
      ctx.font = `${node.size * 0.48}px normalFont,serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#b3b8b1';
      ctx.fillText('?', node.x, node.y);
      ctx.restore();
    }
    if (node.prompt) circle(node.x, node.y, radius + 5 / scale, '#dbc58e9c', 1.2 / scale);
  }
  return drawNode;
}
