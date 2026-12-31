import { Box, keyframes } from '@mui/material';

const pulseGlow = keyframes`
  0%, 100% {
    box-shadow: 0 0 20px rgba(255, 215, 0, 0.6),
                0 0 40px rgba(255, 215, 0, 0.4),
                0 0 60px rgba(255, 215, 0, 0.2),
                inset 0 0 20px rgba(255, 215, 0, 0.3);
    background: radial-gradient(circle, rgba(255, 215, 0, 0.15) 0%, rgba(139, 69, 19, 0.1) 70%, transparent 100%);
  }
  50% {
    box-shadow: 0 0 30px rgba(255, 215, 0, 0.8),
                0 0 60px rgba(255, 215, 0, 0.6),
                0 0 90px rgba(255, 215, 0, 0.3),
                inset 0 0 30px rgba(255, 215, 0, 0.4);
    background: radial-gradient(circle, rgba(255, 215, 0, 0.25) 0%, rgba(139, 69, 19, 0.15) 70%, transparent 100%);
  }
`;

interface ParticleConfig {
  x: number;
  y: number;
  size: number;
  pulseDelay: number;
  pulseDuration: number;
  anim: ReturnType<typeof keyframes>;
}

const PARTICLE_CONFIGS: ParticleConfig[] = Array.from({ length: 25 }, (_, i) => {
  const seed = i * 137.508;
  const angle = (seed % 360) * (Math.PI / 180);
  const distance = 30 + (i % 5) * 5;
  const x = Math.cos(angle) * distance;
  const y = Math.sin(angle) * distance;
  const size = 1.5 + (i % 3) * 0.5;
  const pulseDelay = (i % 8) * 0.3;
  const pulseDuration = 2 + (i % 3) * 0.5;
  const anim = keyframes`
    0% { opacity: 0.3; transform: translate(-50%, -50%) translate(${x}px, ${y}px) scale(0.7); }
    50% { opacity: 1; transform: translate(-50%, -50%) translate(${x}px, ${y}px) scale(1.3); }
    100% { opacity: 0.3; transform: translate(-50%, -50%) translate(${x}px, ${y}px) scale(0.7); }
  `;
  return { x, y, size, pulseDelay, pulseDuration, anim };
});

export const PremiumItemWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Box
    sx={{
      position: 'relative',
      width: '75px',
      height: '75px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        borderRadius: '8px',
        zIndex: 0,
      }}
      style={{
        animation: `${pulseGlow} 2s ease-in-out infinite`,
      }}
    />
    {PARTICLE_CONFIGS.map((p, i) => (
      <Box
        key={`particle-${i}`}
        sx={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          background: 'rgba(255, 215, 0, 0.8)',
          borderRadius: '50%',
          boxShadow: '0 0 4px rgba(255, 215, 0, 0.8)',
          pointerEvents: 'none',
        }}
        style={{
          width: `${p.size}px`,
          height: `${p.size}px`,
          transform: `translate(-50%, -50%) translate(${p.x}px, ${p.y}px)`,
          animation: `${p.anim} ${p.pulseDuration}s infinite ease-in-out`,
          animationDelay: `${p.pulseDelay}s`,
        }}
      />
    ))}
    <Box sx={{ position: 'relative', zIndex: 1 }}>{children}</Box>
  </Box>
);
