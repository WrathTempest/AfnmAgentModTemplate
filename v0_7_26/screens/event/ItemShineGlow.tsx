import React, { useEffect, useRef } from 'react';
import { registerItemShine, ShineRegistration } from './itemShineRenderer';

interface ItemShineGlowProps {
  itemSize: number;
  padding: number;
  rarityColor?: string;
}

function hexToVividRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex);
  if (!m) return [1, 1, 1];
  const r = parseInt(m[1], 16) / 255;
  const g = parseInt(m[2], 16) / 255;
  const b = parseInt(m[3], 16) / 255;
  const maxC = Math.max(r, g, b) || 1;
  return [r / maxC, g / maxC, b / maxC];
}

export const ItemShineGlow: React.FC<ItemShineGlowProps> = ({
  itemSize,
  padding,
  rarityColor,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const regRef = useRef<ShineRegistration | null>(null);
  const totalSize = itemSize + padding * 2;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const px = Math.round(totalSize * dpr);
    const itemHalf = itemSize / totalSize;
    const color = rarityColor ? hexToVividRgb(rarityColor) : ([1, 0.82, 0.35] as [number, number, number]);

    const reg = registerItemShine(canvas, px, itemHalf, color);
    regRef.current = reg;

    return () => {
      reg?.dispose();
      regRef.current = null;
    };
  }, [itemSize, padding, totalSize, rarityColor]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: -padding,
        left: -padding,
        width: totalSize,
        height: totalSize,
        pointerEvents: 'none',
      }}
    />
  );
};

export default ItemShineGlow;
