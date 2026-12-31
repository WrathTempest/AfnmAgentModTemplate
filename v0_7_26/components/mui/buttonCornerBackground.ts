import creationCorner from '../../screens/newGame/creationCorner.svg?raw';

const paths = creationCorner.slice(
  creationCorner.indexOf('>') + 1,
  creationCorner.lastIndexOf('</svg>'),
);

// Rotate the original artwork without scaling it through a nine-slice border.
export const buttonCornerBackground = {
  backgroundImage: [0, 90, 180, 270]
    .map((angle) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g transform="rotate(${angle} 12 12)">${paths}</g></svg>`;
      return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    })
    .join(', '),
  // Follow button height while preserving the artwork's square proportions.
  backgroundSize: 'auto min(24px, 28%)',
  backgroundPosition:
    'left 3px top 3px, right 3px top 3px, right 3px bottom 3px, left 3px bottom 3px',
  backgroundRepeat: 'no-repeat',
  backgroundOrigin: 'border-box',
};
