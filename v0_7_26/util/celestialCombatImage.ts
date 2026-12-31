import type { Buff, FloatingCombatImage } from '../types/buff';
import sunBase from '../assets/vfx/persistent/celestial/eternal/sun-base.png';
import sunSun from '../assets/vfx/persistent/celestial/eternal/sun-sun.png';
import sunMoon from '../assets/vfx/persistent/celestial/eternal/sun-moon.png';
import sunBoth from '../assets/vfx/persistent/celestial/eternal/sun-both.png';
import moonBase from '../assets/vfx/persistent/celestial/eternal/moon-base.png';
import moonSun from '../assets/vfx/persistent/celestial/eternal/moon-sun.png';
import moonMoon from '../assets/vfx/persistent/celestial/eternal/moon-moon.png';
import moonBoth from '../assets/vfx/persistent/celestial/eternal/moon-both.png';
import eclipseBase from '../assets/vfx/persistent/celestial/eternal/eclipse-base.png';
import eclipseSun from '../assets/vfx/persistent/celestial/eternal/eclipse-sun.png';
import eclipseMoon from '../assets/vfx/persistent/celestial/eternal/eclipse-moon.png';
import eclipseBoth from '../assets/vfx/persistent/celestial/eternal/eclipse-both.png';

export const celestialCombatImages = {
  sun: [sunBase, sunSun, sunMoon, sunBoth],
  moon: [moonBase, moonSun, moonMoon, moonBoth],
  eclipse: [eclipseBase, eclipseSun, eclipseMoon, eclipseBoth],
};

export function isCelestialBodyBuff(name: string): boolean {
  return (
    name === 'Sunlight' ||
    name === 'Moonlight' ||
    name === 'Eternal Sunlight' ||
    name === 'Eternal Moonlight'
  );
}

/** One sky body per owner. Eternal light decorates the current ordinary light,
 * or supplies its own body when no ordinary light remains. Resolve old saves too. */
export function celestialCombatImage(
  buff: Buff,
  ownerBuffs: readonly Buff[],
): FloatingCombatImage | undefined {
  if (buff.stacks <= 0) return;
  const active = (name: string) =>
    ownerBuffs.some((entry) => entry.name === name && entry.stacks > 0);
  const sun = active('Sunlight');
  const moon = active('Moonlight');
  const eternalSun = active('Eternal Sunlight');
  const eternalMoon = active('Eternal Moonlight');
  const carrier = moon
    ? 'Moonlight'
    : sun
      ? 'Sunlight'
      : eternalMoon
        ? 'Eternal Moonlight'
        : 'Eternal Sunlight';
  if (buff.name !== carrier) return;
  const base =
    sun || moon
      ? sun && moon
        ? 'eclipse'
        : sun
          ? 'sun'
          : 'moon'
      : eternalSun && eternalMoon
        ? 'eclipse'
        : eternalSun
          ? 'sun'
          : 'moon';
  const modifier = Number(eternalSun) + Number(eternalMoon) * 2;
  return {
    position: 'floating',
    image: celestialCombatImages[base][modifier],
    entrance: 'rotate',
    stacksScale: 0.03,
    zIndex: 1,
  };
}
