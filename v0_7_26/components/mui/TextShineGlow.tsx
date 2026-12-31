import { useLayoutEffect, useRef } from 'react';
import { registerButtonShine, type ButtonShineRegistration } from './buttonShineRenderer';
import { createTextShineField } from './textShineField';

const padding = 18;

export function TextShineGlow({ text }: { text: string }) {
  const labelRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const label = labelRef.current;
    const canvas = canvasRef.current;
    if (!label || !canvas) return;
    let registration: ButtonShineRegistration | null = null;
    let disposed = false;

    const measure = () => {
      if (disposed) return;
      const node = label.firstChild;
      const width = label.offsetWidth;
      const height = label.offsetHeight;
      if (!node || !width || !height) return;
      const style = getComputedStyle(label);
      const pixelRatio = Math.max(3, window.devicePixelRatio || 1);
      const mask = document.createElement('canvas');
      mask.width = Math.ceil((width + padding * 2) * pixelRatio);
      mask.height = Math.ceil((height + padding * 2) * pixelRatio);
      const ctx = mask.getContext('2d');
      if (!ctx) return;
      ctx.scale(pixelRatio, pixelRatio);
      ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      ctx.letterSpacing = style.letterSpacing;
      ctx.fillStyle = '#fff';
      ctx.textBaseline = 'alphabetic';
      ctx.direction = style.direction === 'rtl' ? 'rtl' : 'ltr';
      ctx.textAlign = 'left';

      // Use the rendered line breaks, including translated labels and wrapping.
      // Range coordinates include ancestor transforms, so return to layout space.
      const bounds = label.getBoundingClientRect();
      const scaleX = bounds.width / width;
      const scaleY = bounds.height / height;
      const range = document.createRange();
      const lines: { text: string; left: number; top: number; height: number }[] = [];
      for (let i = 0; i < text.length; i++) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getBoundingClientRect();
        const previous = lines.at(-1);
        if (previous && Math.abs(previous.top - rect.top) < 1) {
          previous.text += text[i];
          previous.left = Math.min(previous.left, rect.left);
        } else {
          lines.push({ text: text[i], left: rect.left, top: rect.top, height: rect.height });
        }
      }
      for (const line of lines) {
        const metrics = ctx.measureText(line.text);
        const baseline =
          (line.height / scaleY - metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) /
            2 +
          metrics.fontBoundingBoxAscent;
        ctx.fillText(
          line.text,
          padding + (line.left - bounds.left) / scaleX,
          padding + (line.top - bounds.top) / scaleY + baseline,
        );
      }
      const field = createTextShineField(
        ctx.getImageData(0, 0, mask.width, mask.height),
        pixelRatio,
      );
      canvas.style.width = `${mask.width / pixelRatio}px`;
      canvas.style.height = `${mask.height / pixelRatio}px`;
      registration?.dispose();
      registration = registerButtonShine(
        canvas,
        mask.width,
        mask.height,
        [width / field.cssHeight, height / field.cssHeight],
        [1, 0.82, 0.35],
        'rect',
        0,
        field,
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(label);
    void document.fonts.ready.then(measure);
    document.fonts.addEventListener('loadingdone', measure);
    return () => {
      disposed = true;
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', measure);
      registration?.dispose();
    };
  }, [text]);

  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: 'absolute', left: -padding, top: -padding, pointerEvents: 'none' }}
      />
      <span
        ref={labelRef}
        style={{
          display: 'block',
          position: 'relative',
          color: 'inherit',
          textShadow:
            '-1px -1px 0 #000, 0 -1px 0 #000, 1px -1px 0 #000, -1px 0 0 #000, 1px 0 0 #000, -1px 1px 0 #000, 0 1px 0 #000, 1px 1px 0 #000',
        }}
      >
        {text}
      </span>
    </span>
  );
}
