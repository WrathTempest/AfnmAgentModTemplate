import { elementToColourRaw, elementToColour } from '../types/element';
import { Technique } from '../types/technique';
import { getTechniqueTypes, isOriginTechnique } from './techniqueTypes';

export const getTechniqueBackgroundGradient = (technique: Technique): string => {
  if (isOriginTechnique(technique)) {
    return 'radial-gradient(cyan 10%, white 60%, black)';
  }

  const types = getTechniqueTypes(technique);
  const schools = types.filter((t) => t !== 'none');

  if (schools.length >= 2) {
    const sorted = [...schools].sort();
    if (sorted.length >= 3) {
      // SVG paths antialias the segment edges without blending the school colours.
      const radius = 100;
      const startAngle = Math.PI / 4;
      const startX = 50 + radius * Math.sin(startAngle);
      const startY = 50 - radius * Math.cos(startAngle);
      const paths = sorted
        .slice(0, -1)
        .reverse()
        .map((school, index) => {
          const angle = ((sorted.length - 1 - index) * 2 * Math.PI) / sorted.length;
          const endX = 50 + radius * Math.sin(startAngle + angle);
          const endY = 50 - radius * Math.cos(startAngle + angle);
          return `<path fill="${elementToColourRaw[school]}" d="M50 50 L${startX} ${startY} A${radius} ${radius} 0 ${angle > Math.PI ? 1 : 0} 1 ${endX} ${endY} Z"/>`;
        });
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${elementToColourRaw[sorted[sorted.length - 1]]}"/>${paths.join('')}</svg>`;
      return `radial-gradient(transparent 40%, black), url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    }
    const stops = sorted.map(
      (school, index) =>
        `${elementToColourRaw[school]} ${(index * 100) / sorted.length}% ${((index + 1) * 100) / sorted.length}%`,
    );
    return `radial-gradient(transparent 40%, black), linear-gradient(to bottom right, ${stops.join(', ')})`;
  }

  if (schools.length === 0 && technique.type === 'none' && technique.colour) {
    return technique.colour;
  }

  return elementToColour[schools[0] ?? technique.type];
};
