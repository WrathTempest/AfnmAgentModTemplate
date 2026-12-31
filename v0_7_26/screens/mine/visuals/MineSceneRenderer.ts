import { vaultArtwork } from './VaultArtwork';
import type { MineCanvasFrame } from '../MineCanvasTypes';
import { realmToName, realmToTier } from '../../../types/realm';
import { t } from '../../../util/translation';
import { createContinuousShadow } from './ContinuousShadow';
import { createContinuousFallback } from './ContinuousFallback';
import { createContinuousDetail } from './ContinuousDetail';
import { createNodeReveal } from './NodeReveal';
import { createEmissionField } from './EmissionField';
import type { EmissionSource } from './EmissionField';
import { createStoneDepth } from './StoneDepth';
import { createAtmosphere } from './Atmosphere';
import { mineralMaterial } from './MineralLight';
import { nodeLighting } from './NodeLighting';
import { createImageCache } from './ImageCache';
import { createSceneIndex } from './SceneIndex';
import { createMineNodePainter } from './MineNodePainter';
import { mineAssets } from './MineAssets';
import type { Bounds, MineTheme, SceneFrame, SceneNode, View } from './VisualTypes';

export interface MineSceneRenderer {
  render(frame: MineCanvasFrame): void;
  dispose(): void;
  diagnostics(): Record<string, string | number | boolean>;
}
const loaded = (image: HTMLImageElement | undefined): image is HTMLImageElement =>
  Boolean(image?.complete && image.naturalWidth);
const hash = (x: number, y: number, salt = 0): number => {
  let value =
    Math.imul(Math.floor(x), 374761393) +
    Math.imul(Math.floor(y), 668265263) +
    Math.imul(salt, 144269);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967295;
};

/** Reviewed mine atmosphere over the supplied visible game graph. No generation/discovery occurs here. */
export function createMineSceneRenderer(
  canvas: HTMLCanvasElement,
  mineId: string,
  invalidate: () => void,
): MineSceneRenderer {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Mine canvas rendering is unavailable');
  const ctx: CanvasRenderingContext2D = context;
  const theme: MineTheme = mineId.toLowerCase().includes('yumai') ? 'yumai' : 'yinying';
  const assets = mineAssets(theme),
    images = createImageCache(invalidate),
    index = createSceneIndex();
  let gpu = createContinuousShadow(theme, invalidate, restoreGpu);
  const cpu = createContinuousFallback(theme),
    detail = createContinuousDetail();
  const reveal = createNodeReveal(),
    emission = createEmissionField(),
    depth = createStoneDepth(theme);
  const view: View = { x: 0, y: 0, scale: 1 };
  const repair = images.image(assets.grain),
    wall = images.image(assets.wall),
    materials = assets.materials.map((url) => images.image(url));
  const atmosphere = createAtmosphere({
    ctx,
    hash,
    nodeImage: (node) => images.image(node.icon),
    lightAt: (x, y) => emission.sample(x, y),
  });
  const vaultCanvas = document.createElement('canvas'),
    vaultPaint = vaultCanvas.getContext('2d');
  let vaultKey = '',
    vaultRevision = 0;
  const routeCanvas = document.createElement('canvas'),
    routes = routeCanvas.getContext('2d');
  const nodeCanvas = document.createElement('canvas'),
    nodePaint = nodeCanvas.getContext('2d');
  let disposed = false,
    sourceList: EmissionSource[] = [],
    emitters: readonly SceneNode[] = [],
    sourceEnabled = true;
  let pointerX = 0,
    pointerY = 0,
    pointerStrength = 0,
    lastTime = 0,
    routeKey = '',
    routeBuilds = 0,
    nodeKey = '',
    nodeBuilds = 0,
    drawnNodes = 0,
    deepestNodeY = 0,
    gpuActive = false;
  function restoreGpu(): void {
    if (disposed) return;
    gpu?.dispose();
    gpu = createContinuousShadow(theme, invalidate, restoreGpu);
    invalidate();
  }
  const drawNode = createMineNodePainter({ images, theme, lightAt: emission.sample });
  return {
    render(frame) {
      if (disposed || frame.width <= 0 || frame.height <= 0) return;
      const scale = Math.max(0.04, frame.viewport.zoom),
        width = frame.width,
        height = frame.height;
      view.x = -frame.viewport.x / scale;
      view.y = -frame.viewport.y / scale;
      view.scale = scale;
      const bounds: Bounds = {
        left: view.x,
        top: view.y,
        right: view.x + width / scale,
        bottom: view.y + height / scale,
      };
      const effects = frame.quality !== 'off',
        animated =
          effects && frame.motion && (frame.quality === 'medium' || frame.quality === 'high');
      const changed = index.update(frame.nodes, frame.edges, frame.vaults);
      if (changed)
        deepestNodeY = index
          .nodes()
          .reduce((deepest, node) => (node.signal ? deepest : Math.max(deepest, node.y - 27.5)), 0);
      // Keep undiscovered strata labels hidden without cutting off the atmosphere.
      const revealedStrata = deepestNodeY / 675 + 1;
      if (changed || sourceEnabled !== effects) {
        sourceEnabled = effects;
        emitters = index.nodes().filter((node) => nodeLighting(node, theme).role === 'source');
        sourceList = [];
        if (effects)
          for (const node of emitters) {
            const policy = nodeLighting(node, theme);
            if (policy.color)
              sourceList.push({
                key: node.key,
                x: node.x,
                y: node.y,
                radius: policy.radius,
                power: policy.power,
                ...policy.color,
              });
          }
      }
      const selected = index.select(bounds);
      const sceneFrame: SceneFrame = {
        bounds,
        scene: selected.scene,
        width,
        height,
        time: frame.time,
        motion: animated,
        effects,
        shadowMode: 'repel',
        formations: true,
        pointer: frame.pointer,
      };
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3000000 / (width * height)));
      const backingWidth = Math.max(1, Math.round(width * dpr)),
        backingHeight = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
        canvas.width = backingWidth;
        canvas.height = backingHeight;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = theme === 'yumai' ? '#020605' : '#030508';
      ctx.fillRect(0, 0, width, height);
      const delta = lastTime ? Math.max(0, Math.min(100, frame.time - lastTime)) : 100;
      lastTime = frame.time;
      const ease = animated ? 1 - Math.exp(-delta / 85) : 1;
      const targetX = frame.pointer ? (frame.pointer.x - view.x) * scale : width / 2,
        targetY = frame.pointer ? (frame.pointer.y - view.y) * scale : height / 2;
      pointerX += (targetX - pointerX) * ease;
      pointerY += (targetY - pointerY) * ease;
      const targetStrength =
        effects && frame.pointer?.active && scale > 0.27
          ? frame.pointer.dragging
            ? 0.44
            : 0.65
          : 0;
      pointerStrength +=
        (targetStrength - pointerStrength) *
        (animated ? 1 - Math.exp(-delta / (targetStrength ? 100 : 280)) : 1);
      const emissionField = emission.update(sceneFrame, view, sourceList),
        nodeReveal = effects ? reveal.update(sceneFrame, view) : undefined;
      const stone = depth.update(frame.strata, wall, materials),
        dirty = detail.update(repair);
      const vaultImages = selected.vaults.map((vault) => images.image(vault.image));
      const nextVaultKey = `${frame.viewport.x}|${frame.viewport.y}|${scale}|${backingWidth}|${backingHeight}|${selected.vaults.map((vault, i) => `${vault.x},${vault.y},${vault.image},${loaded(vaultImages[i])}`).join('|')}`;
      if (vaultPaint && vaultKey !== nextVaultKey) {
        vaultCanvas.width = backingWidth;
        vaultCanvas.height = backingHeight;
        vaultPaint.setTransform(
          dpr * scale,
          0,
          0,
          dpr * scale,
          dpr * frame.viewport.x,
          dpr * frame.viewport.y,
        );
        selected.vaults.forEach((vault, i) => {
          const art = vaultImages[i];
          if (!loaded(art)) return;
          const blended = vaultArtwork(art);
          if (blended)
            vaultPaint.drawImage(blended, vault.x * 675 - 10, vault.y * 675 - 10, 675, 675);
        });
        vaultKey = nextVaultKey;
        vaultRevision++;
      }
      const lighting = {
        width,
        height,
        time: frame.time,
        motion: animated && scale > 0.27,
        pointer: { x: pointerX, y: pointerY, strength: pointerStrength },
        lights: [],
        viewX: view.x,
        viewY: view.y,
        scale,
        nodeReveal,
        emissionField,
        stone,
        artwork:
          vaultPaint && vaultImages.some(loaded)
            ? { canvas: vaultCanvas, revision: vaultRevision }
            : undefined,
        shadowsEnabled: effects,
        formations: true,
        quality: frame.quality,
      };
      const backdrop = gpu?.render(detail.canvas, lighting, dirty);
      gpuActive = Boolean(backdrop);
      ctx.drawImage(backdrop ?? cpu.render(lighting), 0, 0, width, height);
      ctx.save();
      ctx.translate(frame.viewport.x, frame.viewport.y);
      ctx.scale(scale, scale);
      if (effects && scale > 0.27)
        for (const node of selected.scene.nodes) {
          if (nodeLighting(node, theme).role !== 'source') continue;
          const image = images.image(node.icon),
            material = loaded(image) ? mineralMaterial(image) : undefined;
          if (!material) continue;
          const size = node.size * 4.2;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = node.kind === 'spiritStone' ? 0.14 : 0.18;
          ctx.drawImage(material.bloom, node.x - size / 2, node.y - size / 2, size, size);
          ctx.restore();
        }
      const nextRoute = `${selected.scene.key}|${frame.viewport.x}|${frame.viewport.y}|${scale}|${backingWidth}|${backingHeight}`;
      if (routes) {
        if (routeKey !== nextRoute) {
          if (routeCanvas.width !== backingWidth || routeCanvas.height !== backingHeight) {
            routeCanvas.width = backingWidth;
            routeCanvas.height = backingHeight;
          } else {
            routes.setTransform(1, 0, 0, 1, 0, 0);
            routes.clearRect(0, 0, backingWidth, backingHeight);
          }
          routes.setTransform(
            dpr * scale,
            0,
            0,
            dpr * scale,
            frame.viewport.x * dpr,
            frame.viewport.y * dpr,
          );
          routes.lineJoin = 'round';
          routes.lineCap = 'round';
          routes.strokeStyle = 'rgb(50,50,50)';
          routes.lineWidth = 20;
          routes.stroke(selected.routes);
          routes.strokeStyle = 'orange';
          routes.lineWidth = 2;
          routes.stroke(selected.reached);
          routeKey = nextRoute;
          routeBuilds++;
        }
        ctx.drawImage(routeCanvas, bounds.left, bounds.top, width / scale, height / scale);
      }
      const visibleNodes = selected.nodes.filter((node) => {
        const margin = Math.max(120, node.size);
        return (
          node.x >= bounds.left - margin &&
          node.x <= bounds.right + margin &&
          node.y >= bounds.top - margin &&
          node.y <= bounds.bottom + margin
        );
      });
      drawnNodes = visibleNodes.length;
      const pointer = frame.pointer;
      // Mineral relief depends on the cursor, never on animation time. At
      // overview zoom only changing the hovered border invalidates this layer.
      const pointerKey =
        effects && scale > 0.38 && pointer?.active
          ? `${pointer.x}|${pointer.y}|${pointer.dragging}`
          : pointer?.active && !pointer.dragging
            ? visibleNodes
                .filter(
                  (node) =>
                    Math.abs(node.x - pointer.x) <= node.size / 2 &&
                    Math.abs(node.y - pointer.y) <= node.size / 2,
                )
                .map((node) => node.key)
                .join(',')
            : '';
      const nextNodes = `${nextRoute}|${images.revision()}|${effects}|${emissionField.revision}|${pointerKey}`;
      // Screen-blended mineral glows must blend against the actual backdrop.
      // Flattening them into a transparent cache changes their appearance.
      if (nodePaint && (!effects || scale <= 0.38)) {
        if (nodeKey !== nextNodes) {
          if (nodeCanvas.width !== backingWidth || nodeCanvas.height !== backingHeight) {
            nodeCanvas.width = backingWidth;
            nodeCanvas.height = backingHeight;
          } else {
            nodePaint.setTransform(1, 0, 0, 1, 0, 0);
            nodePaint.clearRect(0, 0, backingWidth, backingHeight);
          }
          nodePaint.setTransform(
            dpr * scale,
            0,
            0,
            dpr * scale,
            frame.viewport.x * dpr,
            frame.viewport.y * dpr,
          );
          for (const node of visibleNodes) drawNode(nodePaint, node, frame);
          nodeKey = nextNodes;
          nodeBuilds++;
        }
        ctx.drawImage(nodeCanvas, bounds.left, bounds.top, width / scale, height / scale);
      } else {
        for (const node of visibleNodes) drawNode(ctx, node, frame);
      }
      ctx.save();
      ctx.textAlign = 'left';
      for (
        let row = Math.max(0, Math.floor(bounds.top / 675));
        row <= Math.floor(bounds.bottom / 675);
        row++
      ) {
        if (row >= revealedStrata) break;
        const stratum = frame.strata[row];
        if (!stratum) continue;
        const y = row * 675 - 5;
        ctx.setLineDash([4 / scale, 7 / scale]);
        ctx.beginPath();
        ctx.moveTo(bounds.left, y);
        ctx.lineTo(bounds.right, y);
        ctx.strokeStyle = '#d8b96b88';
        ctx.lineWidth = 1 / scale;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = `${13 / scale}px normalFont, Georgia, serif`;
        ctx.fillStyle = '#b3a071b3';
        ctx.fillText(
          t(`${realmToName[stratum.realm]} (${realmToTier[stratum.realm]}) ${stratum.progress}`),
          bounds.left + 14 / scale,
          y + 20 / scale,
        );
      }
      ctx.restore();
      if (animated && frame.quality === 'high') atmosphere.draw(sceneFrame);
      ctx.restore();
    },
    diagnostics: () => ({
      theme,
      gpuActive,
      graphRevision: index.revision(),
      drawnNodes,
      routeBuilds,
      nodeBuilds,
      sourceCount: emitters.length,
      maskBuilds: reveal.builds(),
      ...gpu?.diagnostics(),
    }),
    dispose() {
      if (disposed) return;
      disposed = true;
      images.dispose();
      gpu?.dispose();
      cpu.dispose();
      index.dispose();
      reveal.dispose();
      emission.dispose();
      depth.dispose();
      atmosphere.dispose();
      sourceList = [];
      emitters = [];
      vaultCanvas.width = vaultCanvas.height = 1;
      routeCanvas.width = routeCanvas.height = 1;
      nodeCanvas.width = nodeCanvas.height = 1;
      detail.canvas.width = detail.canvas.height = 1;
    },
  };
}
