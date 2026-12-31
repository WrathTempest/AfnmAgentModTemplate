import { useId, type ReactNode } from 'react';
import type { QiSegment } from './FormationQiCanvas';

interface InscriptionProps {
  segments: QiSegment[];
  rim: QiSegment[];
  glyphs: { x: number; y: number; size: number; rotation: number; symbol: ReactNode }[];
  duration: number;
}

export const FormationInscription = ({ segments, rim, glyphs, duration }: InscriptionProps) => {
  const id = useId();
  // Follow the simulator's propagation order, lighting outgoing branches together.
  const depths = new Map<string, number>();
  const strokes = segments
    .filter((s) => s.connected)
    .map((s) => {
      const depth = depths.get(`${s.x1},${s.y1}`) ?? 0;
      const target = `${s.x2},${s.y2}`;
      depths.set(target, Math.max(depth + 1, depths.get(target) ?? 0));
      return { ...s, depth };
    });
  const step = (duration * 0.53) / Math.max(1, ...depths.values());
  const trace = ({ x1, y1, x2, y2 }: QiSegment, delay: number, travel: number) => {
    const length = Math.hypot(x2 - x1, y2 - y1);
    const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    return (
      <g transform={`translate(${x1} ${y1}) rotate(${angle})`}>
        <g style={{ animation: `inscriptionDraw ${travel}ms linear ${delay}ms both` }}>
          <path d={`M0 0 H${length}`} stroke="#ffae24" strokeOpacity=".45" strokeWidth="18" />
          <path d={`M0 0 H${length}`} stroke="#ffffdc" strokeWidth="5" />
        </g>
        <g
          style={{
            transform: `translateX(${length}px)`,
            animation: `inscriptionFlow ${travel}ms linear ${delay}ms both`,
          }}
        >
          <ellipse rx="92" ry="46" fill={`url(#${id})`} />
          <path fill="#fffde2" d="M-66 0 Q0 -3 0 -27 Q1 -4 18 0 Q0 4 0 27 Q-1 4 -66 0" />
        </g>
        <g transform={`translate(${length} 0)`}>
          <circle
            r="85"
            fill={`url(#${id})`}
            style={{ animation: `inscriptionFlash 290ms ease-out ${delay + travel}ms both` }}
          />
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 137.5}) scale(${0.55 + (i % 5) * 0.16})`}>
              <path
                fill={i % 2 ? '#fff5ad' : '#ffac31'}
                d="M0 -13 L2 0 0 7 -2 0Z"
                style={{
                  animation: `inscriptionEmber 310ms ease-out ${delay + travel + (i % 3) * 12}ms both`,
                }}
              />
            </g>
          ))}
        </g>
      </g>
    );
  };
  return (
    <svg
      aria-hidden
      width="100%"
      height="100%"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'visible',
        pointerEvents: 'none',
        zIndex: 30,
        animation: `inscriptionFade ${duration}ms linear forwards`,
      }}
    >
      <style>{`
        @keyframes inscriptionFade { 0%, 82% {opacity:1} 100% {opacity:0} }
        @keyframes inscriptionDraw { from {transform:scaleX(0)} to {transform:scaleX(1)} }
        @keyframes inscriptionFlow { 0% {transform:translateX(0);opacity:0} 8%,96% {opacity:1} 100% {opacity:0} }
        @keyframes inscriptionFlash { 0% {opacity:0} 10% {opacity:1} 100% {opacity:0} }
        @keyframes inscriptionEmber {
          0% {transform:translateY(-14px);opacity:0}
          14% {opacity:1}
          100% {transform:translateY(-113px) scale(.25);opacity:0}
        }
        @keyframes inscriptionGlyph {
          0% {transform:scale(1);opacity:0}
          36% {transform:scale(1.85);opacity:1}
          80%,100% {transform:scale(1);opacity:1}
        }
      `}</style>
      <defs>
        <radialGradient id={id}>
          <stop stopColor="#ffffef" />
          <stop offset=".22" stopColor="#ffe171" stopOpacity=".94" />
          <stop offset="1" stopColor="#fa8100" stopOpacity="0" />
        </radialGradient>
      </defs>
      {strokes.map((segment, i) => (
        <g key={i}>{trace(segment, segment.depth * step, step)}</g>
      ))}
      {rim.map((segment, i) => (
        <g key={i}>{trace(segment, duration * 0.54, duration * 0.18)}</g>
      ))}
      {glyphs.map(({ x, y, rotation, size, symbol }, i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rotation * 90})`}>
          <g
            style={{
              animation: `inscriptionGlyph ${duration * 0.43}ms ease-out ${duration * 0.49}ms both`,
            }}
          >
            <g
              transform={`scale(${size / 100}) translate(-50 -50)`}
              fill="none"
              stroke="#fffde4"
              strokeWidth="5"
              strokeLinejoin="round"
              strokeLinecap="round"
              style={{ filter: 'drop-shadow(0 0 3px #f29112) drop-shadow(0 0 9px #ffb730)' }}
            >
              {symbol}
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
};
