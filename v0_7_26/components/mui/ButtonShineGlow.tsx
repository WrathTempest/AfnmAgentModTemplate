import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  registerButtonShine,
  ButtonShineRegistration,
  ButtonShineShape,
  hexToVividRgb,
} from './buttonShineRenderer';

interface ButtonShineGlowProps {
  padding?: number;
  color?: string;
  shape?: ButtonShineShape;
}

export const ButtonShineGlow: React.FC<ButtonShineGlowProps> = ({
  padding = 18,
  color,
  shape = 'rect',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const regRef = useRef<ButtonShineRegistration | null>(null);
  const [size, setSize] = useState<{ w: number; h: number; radius: number } | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const el = canvas?.parentElement;
    if (!el) return;
    const measure = () => {
      // offsetWidth/Height returns the element's layout size IGNORING CSS
      // transforms. getBoundingClientRect would include them, which
      // double-scales the shine when the parent sits inside a transformed
      // ancestor (e.g. a zoomed ReactFlow viewport).
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w > 0 && h > 0) {
        const cssRadius = getComputedStyle(el).borderTopLeftRadius;
        const radiusValue = Number.parseFloat(cssRadius) || 0;
        const radius = Math.min(
          cssRadius.endsWith('%') ? (radiusValue / 100) * Math.min(w, h) : radiusValue,
          w / 2,
          h / 2,
        );
        setSize((prev) =>
          prev && Math.abs(prev.w - w) < 0.5 && Math.abs(prev.h - h) < 0.5 && prev.radius === radius
            ? prev
            : { w, h, radius },
        );
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!size) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const totalW = size.w + padding * 2;
    const totalH = size.h + padding * 2;
    const pxW = Math.round(totalW * dpr);
    const pxH = Math.round(totalH * dpr);
    const halfX = size.w / totalH;
    const halfY = size.h / totalH;
    // Shader coordinates span two units over the padded canvas height.
    const cornerRadius = (size.radius * 2) / totalH;
    const rgb = color ? hexToVividRgb(color) : ([1, 0.82, 0.35] as [number, number, number]);

    if (regRef.current) {
      regRef.current.update(pxW, pxH, [halfX, halfY], rgb, shape, cornerRadius);
    } else {
      regRef.current = registerButtonShine(
        canvas,
        pxW,
        pxH,
        [halfX, halfY],
        rgb,
        shape,
        cornerRadius,
      );
    }
  }, [size, padding, color, shape]);

  useEffect(
    () => () => {
      regRef.current?.dispose();
      regRef.current = null;
    },
    [],
  );

  const totalW = size ? size.w + padding * 2 : 0;
  const totalH = size ? size.h + padding * 2 : 0;
  return (
    <canvas
      ref={canvasRef}
      style={
        size
          ? {
              // Center on the parent's content/padding box. Avoids the
              // shift that `top: -padding` would introduce when the parent
              // has a border (absolute offsets are measured from the
              // padding box, not the border box).
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              // Shrink by 1 px each side to avoid sub pixel clipping on the
              // inner edge.
              width: totalW - 2,
              height: totalH - 2,
              pointerEvents: 'none',
              zIndex: 0,
            }
          : { position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }
      }
    />
  );
};

export default ButtonShineGlow;
