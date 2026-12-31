import { Box } from '@mui/material';
import { memo, useId } from 'react';
import bifang from '../../assets/item/flame/bifangFlame.png';
import celadon from '../../assets/item/flame/CeladonFlame.png';
import fallenSoul from '../../assets/item/flame/fallenSoulflame.png';
import discordance from '../../assets/item/flame/flameOfDiscordanceCalm.png';
import azureDepths from '../../assets/item/flame/FlameoftheAzureDepthsVI.png';
import lanternheart from '../../assets/item/flame/lanternheartFlame.png';
import nineFates from '../../assets/item/flame/NineFatesFlameII.png';
import disciple from '../../assets/item/flame/NineMountainDiscipleFlame.png';
import purifying from '../../assets/item/flame/purifyingFlame.png';
import singleThought from '../../assets/item/flame/Single-ThoughtFlame.png';
import stellar from '../../assets/item/flame/stellarFlame.png';
import flameSheet from '../../assets/ui/cauldronFlames.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';

// Upgrades share artwork. Colour the moving base to match the icon above it.
type Palette = [tip: string, body: string, core: string];
const palettes: Record<string, Palette> = {
  [purifying]: ['#f69bff', '#4827dd', '#22ceff'],
  [lanternheart]: ['#ffad21', '#f63c04', '#ffd039'],
  [disciple]: ['#ff3908', '#ff8c13', '#ffdb32'],
  [stellar]: ['#8036ff', '#3b0b9c', '#ff16ae'],
  [bifang]: ['#ff701b', '#2a37ec', '#32eeff'],
  [fallenSoul]: ['#b2fff9', '#035dff', '#46fff4'],
  [celadon]: ['#fff088', '#1e9167', '#f6ae27'],
  [nineFates]: ['#ffe58e', '#ef6500', '#ffeb91'],
  [azureDepths]: ['#8040ca', '#4e6cf8', '#ffc277'],
  [singleThought]: ['#ff5810', '#ffb334', '#79e6ff'],
  [discordance]: ['#ff852b', '#00bbff', '#ff7ad8'],
};

const frames = 42;

function Flame({ icon, index }: { icon: string; index: number }) {
  const id = useId();
  const [tip, body, core] = palettes[icon] ?? palettes[disciple];
  const channel = (offset: number) =>
    [body, tip, tip, body, core, '#fffde7']
      .map((colour) => parseInt(colour.slice(offset, offset + 2), 16) / 255)
      .join(' ');

  return (
    <Box sx={{ position: 'relative', flex: 1 }}>
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <filter id={id} colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="table" tableValues={channel(1)} />
              <feFuncG type="table" tableValues={channel(3)} />
              <feFuncB type="table" tableValues={channel(5)} />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: '93% -45% -24%',
          background: `radial-gradient(ellipse 45% 31% at 50% 66%, ${core}c0, transparent),
            radial-gradient(ellipse, ${body}ed, transparent 70%)`,
        }}
      />
      <Box
        style={{
          filter: `url(#${id})`,
          animationDelay: `${(-index * 13 * 2) / frames}s`,
          transform: index % 2 ? 'scaleX(-1)' : undefined,
        }}
        sx={{
          position: 'absolute',
          inset: '98% -19% -16%',
          background: `url(${safeUrlEncode(flameSheet)}) center top / 100% ${frames * 100}% no-repeat`,
          '@media (prefers-reduced-motion: no-preference)': {
            animation: `cauldronFire 2s steps(${frames}) infinite`,
          },
          // 100% aligns the last frame. The loop ends one step beyond it.
          '@keyframes cauldronFire': {
            to: { backgroundPositionY: `${(100 * frames) / (frames - 1)}%` },
          },
        }}
      />
      <Box
        style={{
          backgroundImage: `url(${safeUrlEncode(icon)})`,
          animationDelay: `${-index * 0.72}s`,
          // Lanternheart has more transparent padding around the illustration.
          height: icon === lanternheart ? '32%' : '25%',
          bottom: icon === lanternheart ? '-18%' : '-15%',
        }}
        sx={{
          position: 'absolute',
          left: '-20%',
          width: '140%',
          backgroundPosition: 'center',
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          filter: 'brightness(1.22)',
          mixBlendMode: 'screen',
          maskImage: 'linear-gradient(black 55%, transparent 100%)',
          transformOrigin: '50% 94%',
          '@media (prefers-reduced-motion: no-preference)': {
            animation: 'cauldronFlare 2s ease-in-out infinite',
          },
          '@keyframes cauldronFlare': {
            '0%, 100%': { opacity: 0.94, transform: 'scaleY(0.96) skewX(1deg)' },
            '21%': { opacity: 1, transform: 'scaleY(1.04) skewX(-2deg)' },
            '42%': { opacity: 0.91, transform: 'scaleY(0.99) skewX(1deg)' },
            '64%': { opacity: 1, transform: 'scaleY(1.06) skewX(2deg)' },
            '83%': { opacity: 0.93, transform: 'scaleY(0.98) skewX(-1deg)' },
          },
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '110% -10% -16%',
          background: `radial-gradient(ellipse 34% 17% at 50% 57%, #ffffffd0, transparent),
            radial-gradient(ellipse, ${core}e0, transparent 70%)`,
        }}
      />
    </Box>
  );
}

export const CauldronFlames = memo(function CauldronFlames({
  icons,
  size,
}: {
  icons: string[];
  size: string;
}) {
  return (
    <Box
      aria-hidden="true"
      style={{ width: size, height: size }}
      sx={{
        position: 'absolute',
        pointerEvents: 'none',
        zIndex: 21,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: '99% 6% -22%',
          background: 'radial-gradient(ellipse, #230c00e6 3%, #220a0050 44%, transparent 72%)',
        }}
      />
      <Box
        style={{ width: icons.length === 1 ? '30%' : '51%' }}
        sx={{ display: 'flex', height: '100%', mx: 'auto' }}
      >
        {icons.map((icon, index) => (
          <Flame key={index} icon={icon} index={index} />
        ))}
      </Box>
    </Box>
  );
});
