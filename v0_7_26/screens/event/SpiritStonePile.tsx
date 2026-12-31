import React, { useEffect, useRef } from 'react';
import {
  registerSpiritStonePile,
  PileRegistration,
  PileTextureKind,
} from './spiritStoneRenderer';

interface SpiritStonePileProps {
  count: number;
  flyT: number;
  pileCenter: [number, number];
  target: [number, number];
  stoneSize?: number;
  pileRadius?: number;
  burstRadius?: number;
  rarityColor?: [number, number, number];
  textureKind?: PileTextureKind;
  glowFilter?: string;
  crumble?: boolean;
}

const DEFAULT_RARITY: [number, number, number] = [0.43, 0.72, 1.0];
const DEFAULT_GLOW =
  'drop-shadow(0 0 6px rgba(255,220,110,0.9)) drop-shadow(0 0 14px rgba(255,220,110,0.7)) drop-shadow(0 0 26px rgba(80,170,255,0.6))';

const toLocalPoint = (
  point: [number, number],
  pileCenter: [number, number],
  padding: number,
  dpr: number,
): [number, number] => [
  (point[0] - pileCenter[0] + padding) * dpr,
  (point[1] - pileCenter[1] + padding) * dpr,
];

export const SpiritStonePile: React.FC<SpiritStonePileProps> = ({
  count,
  flyT,
  pileCenter,
  target,
  stoneSize = 70,
  pileRadius = 70,
  burstRadius = 240,
  rarityColor = DEFAULT_RARITY,
  textureKind = 'spiritStone',
  glowFilter = DEFAULT_GLOW,
  crumble = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const regRef = useRef<PileRegistration | null>(null);
  const renderPadding = pileRadius + stoneSize;
  const renderSize = renderPadding * 2;
  const canvasLeft = pileCenter[0] - renderPadding;
  const canvasTop = pileCenter[1] - renderPadding;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.round(renderSize * dpr);
    const height = Math.round(renderSize * dpr);

    const reg = registerSpiritStonePile(canvas, {
      width,
      height,
      count,
      flyT,
      pileCenter: toLocalPoint(pileCenter, pileCenter, renderPadding, dpr),
      target: toLocalPoint(target, pileCenter, renderPadding, dpr),
      stoneSize: stoneSize * dpr,
      pileRadius: pileRadius * dpr,
      burstRadius: burstRadius * dpr,
      rarityColor,
      textureKind,
      crumble,
    });
    regRef.current = reg;
    return () => {
      reg?.dispose();
      regRef.current = null;
    };
  }, []);

  useEffect(() => {
    const dpr = window.devicePixelRatio || 1;
    regRef.current?.update({
      width: Math.round(renderSize * dpr),
      height: Math.round(renderSize * dpr),
      count,
      flyT,
      pileCenter: toLocalPoint(pileCenter, pileCenter, renderPadding, dpr),
      target: toLocalPoint(target, pileCenter, renderPadding, dpr),
      stoneSize: stoneSize * dpr,
      pileRadius: pileRadius * dpr,
      burstRadius: burstRadius * dpr,
      rarityColor,
      textureKind,
      crumble,
    });
  }, [
    count,
    flyT,
    pileCenter,
    target,
    renderSize,
    canvasLeft,
    canvasTop,
    stoneSize,
    pileRadius,
    burstRadius,
    renderPadding,
    rarityColor,
    textureKind,
    crumble,
  ]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: canvasTop,
        left: canvasLeft,
        width: renderSize,
        height: renderSize,
        pointerEvents: 'none',
        zIndex: 1198,
        filter: glowFilter,
      }}
    />
  );
};

export default SpiritStonePile;
