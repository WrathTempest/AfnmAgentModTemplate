import { Box } from '@mui/material';
import { ControlButton } from 'reactflow';
import 'reactflow/dist/base.css';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { GameButton } from '../mui/GameButton';
import { t } from '../../util/translation';

/** A single freehand/shape stroke drawn over the screenshot. Coordinates are
 *  stored in the screenshot's natural pixel space so the exported image matches
 *  the capture resolution regardless of how the canvas is scaled on screen. */
interface Point {
  x: number;
  y: number;
}

type AnnotationTool = 'pen' | 'arrow' | 'rect';

interface Stroke {
  tool: AnnotationTool;
  color: string;
  width: number;
  /** Pen strokes carry every sampled point; arrow/rect carry [start, end]. */
  points: Point[];
}

/** Colours offered in the annotator toolbar. Red first because it is the
 *  natural "look here" highlight for a bug. */
const COLORS = ['#ff3b30', '#ffd60a', '#34c759', '#0a84ff', '#ffffff', '#000000'];

/** Selectable line thicknesses (in natural-image pixels). */
const WIDTHS: { label: string; value: number }[] = [
  { label: 'S', value: 4 },
  { label: 'M', value: 8 },
  { label: 'L', value: 14 },
];

const TOOLS: { tool: AnnotationTool; label: string }[] = [
  { tool: 'pen', label: 'Pen' },
  { tool: 'arrow', label: 'Arrow' },
  { tool: 'rect', label: 'Box' },
];

/** Imperative handle exposed to the parent dialog so it can pull the composited
 *  (screenshot + drawings) image when the player submits. */
export interface ScreenshotAnnotatorHandle {
  /** Returns the composited WebP bytes, or null if the canvas is unavailable. */
  exportImage: () => Promise<Uint8Array | null>;
}

interface ScreenshotAnnotatorProps {
  /** Raw JPEG bytes captured from the renderer. */
  image: Uint8Array;
}

/** Format and quality of the exported composite. The screenshot is the largest
 *  part of an uploaded report, and the player waits on every byte of it. WebP
 *  lands well under half the size of the equivalent JPEG and holds up better on
 *  the small UI text that spelling reports are pointing at. */
const EXPORT_TYPE = 'image/webp';
const EXPORT_QUALITY = 0.8;
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.25;

/** An in-dialog drawing surface: the captured screenshot with pen / arrow / box
 *  tools so the player can point at whatever is wrong. Exposes `exportImage`
 *  via ref; it renders no submit buttons of its own (the dialog owns those). */
export const ScreenshotAnnotator = forwardRef<ScreenshotAnnotatorHandle, ScreenshotAnnotatorProps>(
  ({ image }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const viewportRef = useRef<HTMLDivElement | null>(null);
    const panRef = useRef<Point | null>(null);
    const zoomRef = useRef(MIN_ZOOM);
    const pendingScrollRef = useRef<Point | null>(null);
    const imageElRef = useRef<HTMLImageElement | null>(null);
    const activeStrokeRef = useRef<Stroke | null>(null);

    const [strokes, setStrokes] = useState<Stroke[]>([]);
    const [tool, setTool] = useState<AnnotationTool>('pen');
    const [color, setColor] = useState<string>(COLORS[0]!);
    const [width, setWidth] = useState<number>(WIDTHS[1]!.value);
    const [zoom, setZoom] = useState(MIN_ZOOM);
    const [aspectRatio, setAspectRatio] = useState(1);
    const [ready, setReady] = useState(false);

    const changeZoom = useCallback((nextZoom: number, anchor?: Point) => {
      const viewport = viewportRef.current;
      const current = zoomRef.current;
      const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
      if (!viewport || next === current) return;
      const point = anchor ?? {
        x: viewport.clientWidth / 2,
        y: viewport.clientHeight / 2,
      };
      pendingScrollRef.current = {
        x: (viewport.scrollLeft + point.x) * (next / current) - point.x,
        y: (viewport.scrollTop + point.y) * (next / current) - point.y,
      };
      zoomRef.current = next;
      setZoom(next);
    }, []);

    useLayoutEffect(() => {
      const viewport = viewportRef.current;
      const scroll = pendingScrollRef.current;
      if (!viewport || !scroll) return;
      viewport.scrollLeft = zoom === MIN_ZOOM ? 0 : scroll.x;
      viewport.scrollTop = zoom === MIN_ZOOM ? 0 : scroll.y;
      pendingScrollRef.current = null;
    }, [zoom]);

    useEffect(() => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const handleWheel = (event: WheelEvent) => {
        event.preventDefault();
        event.stopPropagation();
        if (event.deltaY === 0) return;
        const rect = viewport.getBoundingClientRect();
        changeZoom(zoomRef.current + (event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP), {
          x: event.clientX - rect.left - viewport.clientLeft,
          y: event.clientY - rect.top - viewport.clientTop,
        });
      };
      viewport.addEventListener('wheel', handleWheel, { passive: false });
      return () => viewport.removeEventListener('wheel', handleWheel);
    }, [changeZoom]);

    // Draw the screenshot plus a list of strokes onto the canvas context.
    const paint = useCallback((all: Stroke[]) => {
      const canvas = canvasRef.current;
      const img = imageElRef.current;
      if (!canvas || !img) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const toDraw = activeStrokeRef.current ? [...all, activeStrokeRef.current] : all;
      for (const stroke of toDraw) {
        ctx.strokeStyle = stroke.color;
        ctx.fillStyle = stroke.color;
        ctx.lineWidth = stroke.width;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        if (stroke.tool === 'pen') {
          if (stroke.points.length < 2) continue;
          ctx.beginPath();
          ctx.moveTo(stroke.points[0]!.x, stroke.points[0]!.y);
          for (let i = 1; i < stroke.points.length; i++) {
            ctx.lineTo(stroke.points[i]!.x, stroke.points[i]!.y);
          }
          ctx.stroke();
        } else if (stroke.tool === 'rect') {
          const [a, b] = stroke.points;
          if (!a || !b) continue;
          ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
        } else if (stroke.tool === 'arrow') {
          const [a, b] = stroke.points;
          if (!a || !b) continue;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          // Arrowhead: two short lines rotated off the main heading.
          const angle = Math.atan2(b.y - a.y, b.x - a.x);
          const head = Math.max(18, stroke.width * 3);
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(
            b.x - head * Math.cos(angle - Math.PI / 6),
            b.y - head * Math.sin(angle - Math.PI / 6),
          );
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(
            b.x - head * Math.cos(angle + Math.PI / 6),
            b.y - head * Math.sin(angle + Math.PI / 6),
          );
          ctx.stroke();
        }
      }
    }, []);

    // Load the captured JPEG into an off-DOM image and size the canvas to it.
    useEffect(() => {
      const bytes = new Uint8Array(image);
      const blob = new Blob([bytes], { type: 'image/jpeg' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        imageElRef.current = img;
        setAspectRatio(img.naturalWidth / img.naturalHeight);
        const canvas = canvasRef.current;
        if (canvas) {
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
        }
        setReady(true);
        paint([]);
      };
      img.src = url;
      return () => {
        URL.revokeObjectURL(url);
      };
    }, [image, paint]);

    // Map a pointer event to canvas (natural-image) coordinates.
    const toCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!ready) return;
      if (e.button !== 0 && e.button !== 1 && e.button !== 2) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      if (e.button === 1 || e.button === 2) {
        panRef.current = { x: e.clientX, y: e.clientY };
        return;
      }
      const point = toCanvasPoint(e);
      activeStrokeRef.current = { tool, color, width, points: [point, point] };
      paint(strokes);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const pan = panRef.current;
      const viewport = viewportRef.current;
      if (pan && viewport) {
        viewport.scrollLeft += pan.x - e.clientX;
        viewport.scrollTop += pan.y - e.clientY;
        panRef.current = { x: e.clientX, y: e.clientY };
        return;
      }
      const active = activeStrokeRef.current;
      if (!active) return;
      const point = toCanvasPoint(e);
      if (active.tool === 'pen') {
        active.points.push(point);
      } else {
        // Shapes only track their end point.
        active.points[1] = point;
      }
      paint(strokes);
    };

    const commitStroke = () => {
      panRef.current = null;
      const active = activeStrokeRef.current;
      if (!active) return;
      activeStrokeRef.current = null;
      // Discard zero-length taps so a stray click doesn't add an empty stroke.
      const [a, b] = [active.points[0], active.points[active.points.length - 1]];
      if (a && b && a.x === b.x && a.y === b.y && active.points.length <= 2) {
        paint(strokes);
        return;
      }
      setStrokes((prev) => [...prev, active]);
    };

    // Repaint whenever the committed strokes change (undo/clear/new stroke).
    useEffect(() => {
      if (ready) paint(strokes);
    }, [strokes, ready, paint]);

    const undo = () => setStrokes((prev) => prev.slice(0, -1));
    const clear = () => setStrokes([]);

    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (!e.ctrlKey && !e.metaKey) return;
        if (e.shiftKey || e.altKey) return;
        if (e.key.toLowerCase() !== 'z') return;
        e.preventDefault();
        setStrokes((prev) => (prev.length === 0 ? prev : prev.slice(0, -1)));
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        exportImage: () =>
          new Promise<Uint8Array | null>((resolve) => {
            const canvas = canvasRef.current;
            if (!canvas) {
              resolve(null);
              return;
            }
            // Make sure the final frame has no in-progress stroke lingering.
            activeStrokeRef.current = null;
            paint(strokes);
            canvas.toBlob(
              (blob) => {
                if (!blob) {
                  resolve(null);
                  return;
                }
                blob
                  .arrayBuffer()
                  .then((buf) => resolve(new Uint8Array(buf)))
                  .catch(() => resolve(null));
              },
              EXPORT_TYPE,
              EXPORT_QUALITY,
            );
          }),
      }),
      [paint, strokes],
    );

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          width: '100%',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              gap: 0.5,
            }}
          >
            {TOOLS.map((option) => (
              <GameButton
                size="small"
                sx={{ minWidth: 32, px: 1, py: 0.25, fontSize: '0.875rem' }}
                key={option.tool}
                onClick={() => setTool(option.tool)}
                data-selected={tool === option.tool}
              >
                {t(option.label)}
              </GameButton>
            ))}
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
            }}
          >
            {COLORS.map((c) => (
              <Box
                key={c}
                role="button"
                aria-label={t('Select colour')}
                onClick={() => setColor(c)}
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  cursor: 'pointer',
                  boxSizing: 'border-box',
                }}
                style={{
                  background: c,
                  border: color === c ? '3px solid #f0e6d2' : '2px solid rgba(255,255,255,0.4)',
                }}
              />
            ))}
          </Box>

          <Box
            sx={{
              display: 'flex',
              gap: 0.5,
            }}
          >
            {WIDTHS.map((w) => (
              <GameButton
                size="small"
                sx={{ minWidth: 32, px: 1, py: 0.25, fontSize: '0.875rem' }}
                key={w.value}
                onClick={() => setWidth(w.value)}
                data-selected={width === w.value}
              >
                {w.label}
              </GameButton>
            ))}
          </Box>

          <Box
            sx={{
              display: 'flex',
              gap: 0.5,
            }}
          >
            <GameButton
              size="small"
              sx={{ minWidth: 32, px: 1, py: 0.25, fontSize: '0.875rem' }}
              onClick={undo}
              disabled={strokes.length === 0}
            >
              {t('Undo')}
            </GameButton>
            <GameButton
              size="small"
              sx={{ minWidth: 32, px: 1, py: 0.25, fontSize: '0.875rem' }}
              onClick={clear}
              disabled={strokes.length === 0}
            >
              {t('Clear')}
            </GameButton>
          </Box>
        </Box>

        <Box
          sx={{
            position: 'relative',
            width: '100%',
          }}
          style={{
            aspectRatio: aspectRatio,
          }}
        >
          <Box
            ref={viewportRef}
            sx={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'flex-start',
              border: '1px solid rgba(255,255,255,0.3)',
              background: 'rgba(0,0,0,0.3)',
              width: '100%',
              position: 'absolute',
              inset: 0,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                flexShrink: 0,
              }}
              style={{
                width: `${zoom * 100}%`,
              }}
            >
              <canvas
                ref={canvasRef}
                onContextMenu={(event) => event.preventDefault()}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={commitStroke}
                onPointerCancel={commitStroke}
                onLostPointerCapture={commitStroke}
                style={{
                  width: '100%',
                  maxWidth: 'none',
                  height: 'auto',
                  touchAction: 'none',
                  cursor: 'crosshair',
                  display: 'block',
                }}
              />
            </Box>
          </Box>
          <Box
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              display: 'flex',
              flexDirection: 'column',
              '.react-flow__controls-button': {
                background: 'rgba(230,220,200,0.6)',
              },
            }}
          >
            <ControlButton
              aria-label={t('Zoom in')}
              title={t('Zoom in')}
              onClick={() => changeZoom(zoomRef.current + ZOOM_STEP)}
              disabled={zoom >= MAX_ZOOM}
            >
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M32 18.133H18.133V32h-4.266V18.133H0v-4.266h13.867V0h4.266v13.867H32z" />
              </svg>
            </ControlButton>
            <ControlButton
              aria-label={t('Zoom out')}
              title={t('Zoom out')}
              onClick={() => changeZoom(zoomRef.current - ZOOM_STEP)}
              disabled={zoom <= MIN_ZOOM}
            >
              <svg viewBox="0 0 32 5" aria-hidden="true">
                <path d="M0 0h32v4.2H0z" />
              </svg>
            </ControlButton>
            <ControlButton
              aria-label={t('Reset zoom')}
              title={`${Math.round(zoom * 100)}%`}
              onClick={() => changeZoom(MIN_ZOOM)}
              disabled={zoom === MIN_ZOOM}
            >
              <svg viewBox="0 0 32 30" aria-hidden="true">
                <path d="M3.692 4.63c0-.53.4-.938.939-.938h5.215V0H4.708C2.13 0 0 2.054 0 4.63v5.216h3.692V4.631zM27.354 0h-5.2v3.692h5.17c.53 0 .984.4.984.939v5.215H32V4.631A4.624 4.624 0 0027.354 0zm.954 24.83c0 .532-.4.94-.939.94h-5.215v3.768h5.215c2.577 0 4.631-2.13 4.631-4.707v-5.139h-3.692v5.139zm-23.677.94c-.531 0-.939-.4-.939-.94v-5.138H0v5.139c0 2.577 2.13 4.707 4.708 4.707h5.138V25.77H4.631z" />
              </svg>
            </ControlButton>
          </Box>
        </Box>
      </Box>
    );
  },
);

ScreenshotAnnotator.displayName = 'ScreenshotAnnotator';
