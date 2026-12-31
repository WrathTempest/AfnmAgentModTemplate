import React from 'react';
import {
  FormationAbsorberMode,
  FormationAbsorberThreshold,
  FormationBlockerId,
  FormationChannelingNodeId,
  FormationGlyphId,
  FormationNode,
  FormationNodeId,
} from '../../types/formation';
import { tr } from '../../util/translation';
import type { Translatable } from '../../types/translatable';
import { portalNodes } from './portalNodes';

// Single source of truth for the formation node library. Each entry carries
// everything in one place: identity, ASCII grid symbol, simulator topology,
// AND its SVG renderer. No separate maps for icons, ports, or sigils.
//
// Role is computed from structure (see getNodeRole below):
//   output only          -> source (locked, pre-placed)
//   output + inputs      -> node (channeling shard, player pool)
//   inputs only          -> glyph (absorber, player pool / pre-placed)

// === Shared SVG helpers (only used by absorber renderer construction) ====

const polygonVertices = (
  n: number,
  radius: number,
  cx = 50,
  cy = 50,
): { x: number; y: number }[] => {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const angle = ((i * 360) / n - 90) * (Math.PI / 180);
    pts.push({
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    });
  }
  return pts;
};

const pointsString = (verts: { x: number; y: number }[]): string =>
  verts.map((v) => `${v.x.toFixed(2)},${v.y.toFixed(2)}`).join(' ');

// === Absorber-threshold seals ============================================

const sealOne = (): React.ReactNode => (
  <>
    {/* Concentric rings binding a solitary core. */}
    <circle cx={50} cy={50} r={28} />
    <circle cx={50} cy={50} r={14} />
    <circle cx={50} cy={50} r={4} />
    {/* Single cardinal tick marking the one open meridian. */}
    <line x1={50} y1={14} x2={50} y2={22} />
  </>
);

const sealTwo = (): React.ReactNode => (
  <>
    {/* Two opposing crescents drawn toward the centre. */}
    <path d="M 28 36 Q 50 50 28 64" />
    <path d="M 72 36 Q 50 50 72 64" />
    {/* Conjunction at the centre. */}
    <circle cx={50} cy={50} r={6} />
    {/* Anchor dots on either flank. */}
    <circle cx={20} cy={50} r={3} />
    <circle cx={80} cy={50} r={3} />
  </>
);

const sealThree = (): React.ReactNode => {
  const v = polygonVertices(3, 34);
  return (
    <>
      <polygon points={pointsString(v)} />
      {v.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={5} />
      ))}
      <circle cx={50} cy={50} r={9} />
      <circle cx={50} cy={50} r={3} />
    </>
  );
};

const sealFour = (): React.ReactNode => (
  <>
    {/* Cardinal cross spanning all four quarters. */}
    <line x1={50} y1={20} x2={50} y2={80} />
    <line x1={20} y1={50} x2={80} y2={50} />
    {/* Diamond binding the cardinal arms. */}
    <polygon points="50,30 70,50 50,70 30,50" />
    {/* Centre brilliance. */}
    <circle cx={50} cy={50} r={5} />
    {/* Terminus dots at each cardinal point. */}
    <circle cx={50} cy={20} r={3} />
    <circle cx={80} cy={50} r={3} />
    <circle cx={50} cy={80} r={3} />
    <circle cx={20} cy={50} r={3} />
  </>
);

const sealFive = (): React.ReactNode => (
  <>
    <polygon points="50,84 56,90 50,96 44,90" />
    <line x1={50} y1={70} x2={50} y2={84} />
    <line x1={32} y1={70} x2={68} y2={70} />
    <line x1={32} y1={66} x2={32} y2={74} />
    <line x1={68} y1={66} x2={68} y2={74} />
    <polygon points="50,8 56,68 44,68" />
    <line x1={50} y1={16} x2={50} y2={64} />
  </>
);

const sealSix = (): React.ReactNode => (
  <>
    <path d="M 14 50 Q 50 18 86 50 Q 50 82 14 50 Z" />
    <circle cx={50} cy={50} r={14} />
    <circle cx={50} cy={50} r={5} />
    <line x1={26} y1={26} x2={32} y2={34} />
    <line x1={50} y1={16} x2={50} y2={26} />
    <line x1={74} y1={26} x2={68} y2={34} />
    <line x1={26} y1={74} x2={32} y2={66} />
    <line x1={50} y1={84} x2={50} y2={74} />
    <line x1={74} y1={74} x2={68} y2={66} />
  </>
);

const sealSeven = (): React.ReactNode => (
  <>
    <path d="M 50 10 C 30 32, 22 52, 30 72 C 36 86, 50 90, 50 90 C 50 90, 64 86, 70 72 C 78 52, 70 32, 50 10 Z" />
    <path d="M 50 30 C 42 42, 38 56, 42 68 C 46 76, 50 80, 50 80 C 50 80, 54 76, 58 68 C 62 56, 58 42, 50 30 Z" />
    <circle cx={28} cy={86} r={3} />
    <circle cx={72} cy={86} r={3} />
    <circle cx={50} cy={62} r={3} />
  </>
);

const sealEight = (): React.ReactNode => (
  <>
    {/* Outer wheel rim. */}
    <circle cx={50} cy={50} r={36} />
    {/* Eight radial spokes from the hub to the rim. */}
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i * Math.PI) / 4;
      const r1 = 10;
      const r2 = 36;
      return (
        <line
          key={i}
          x1={50 + Math.cos(a) * r1}
          y1={50 + Math.sin(a) * r1}
          x2={50 + Math.cos(a) * r2}
          y2={50 + Math.sin(a) * r2}
        />
      );
    })}
    {/* Inner hub. */}
    <circle cx={50} cy={50} r={10} />
    {/* Centre brilliance. */}
    <circle cx={50} cy={50} r={3} />
  </>
);

const sealNine = (): React.ReactNode => (
  <>
    <circle cx={32} cy={50} r={14} />
    <circle cx={50} cy={40} r={16} />
    <circle cx={68} cy={50} r={14} />
    <path d="M 14 64 Q 30 78 50 72 Q 70 78 86 64" />
    <path d="M 22 70 Q 30 84 38 74" />
    <path d="M 62 74 Q 70 84 78 70" />
    <circle cx={50} cy={54} r={4} />
  </>
);

const customHexagon = (): React.ReactNode => (
  <>
    <polygon points="50,28 68,39 68,61 50,72 32,61 32,39" />
    <polygon points="50,40 60,46 60,58 50,64 40,58 40,46" />

    <path d="M50 28 V40" />
    <path d="M68 50 H60" />
    <path d="M50 72 V64" />
    <path d="M32 50 H40" />
  </>
);

const customTaiji = (): React.ReactNode => (
  <>
    <path d="M50 24 C70 24 76 40 62 50 C50 58 44 66 50 76" />
    <path d="M50 76 C30 76 24 60 38 50 C50 42 56 34 50 24" />
    <polygon points="62,50 68,47 66,54" />
    <polygon points="38,50 32,53 34,46" />
    <circle cx={58} cy={36} r={2.5} />
    <circle cx={42} cy={64} r={2.5} />
  </>
);

const customArtefact = (): React.ReactNode => (
  <>
    <circle cx={50} cy={24} r={4} />
    <path d="M38 38 H62" />
    <path d="M42 34 L58 42" />
    <path d="M58 34 L42 42" />
    <polygon points="50,38 58,72 50,88 42,72" />
    <path d="M50 48 V68" />
    <path d="M45 58 H55" />
  </>
);

const customGate = (): React.ReactNode => (
  <>
    <path d="M 24 70 L 50 30 L 76 70" />
    <path d="M 38 70 V 54 H 62 V 70" />
  </>
);

const customCauldron = (): React.ReactNode => (
  <>
    <path d="M 34 34 H 66 V 62 Q 66 74 50 74 Q 34 74 34 62 Z" />
    <path d="M 40 28 H 60" />
    <circle cx={50} cy={52} r={5} />
  </>
);

const customLightning = (): React.ReactNode => (
  <>
    <path d="M 58 24 L 42 50 H 54 L 42 76" />
  </>
);

const customDiagram = (): React.ReactNode => (
  <>
    <circle cx={50} cy={50} r={22} />
    <circle cx={50} cy={50} r={4} />
    <circle cx={50} cy={28} r={3} />
    <circle cx={72} cy={50} r={3} />
    <circle cx={50} cy={72} r={3} />
    <circle cx={28} cy={50} r={3} />
  </>
);

const customBeast = (): React.ReactNode => (
  <>
    <path d="M34 32 L24 20 L30 40" />
    <path d="M66 32 L76 20 L70 40" />
    <polygon points="50,26 68,42 62,68 50,82 38,68 32,42" />
    <polygon points="42,48 46,44 46,52" />
    <polygon points="58,48 54,44 54,52" />
    <path d="M44 66 L48 76" />
    <path d="M56 66 L52 76" />
  </>
);

const customLotus = (): React.ReactNode => (
  <>
    <path d="M 50 30 Q 58 42 50 54 Q 42 42 50 30" />
    <path d="M 36 44 Q 44 56 50 54" />
    <path d="M 64 44 Q 56 56 50 54" />
    <path d="M 30 58 Q 50 74 70 58" />
  </>
);

const THRESHOLD_SEALS: Record<FormationAbsorberThreshold, () => React.ReactNode> = {
  1: sealOne,
  2: sealTwo,
  3: sealThree,
  4: sealFour,
  5: sealFive,
  6: sealSix,
  7: sealSeven,
  8: sealEight,
  9: sealNine,
};

const CUSTOM_SEALS: Record<FormationAbsorberThreshold, () => React.ReactNode> = {
  1: customHexagon,
  2: customTaiji,
  3: customArtefact,
  4: customGate,
  5: customCauldron,
  6: customLightning,
  7: customDiagram,
  8: customBeast,
  9: customLotus,
};

const renderAbsorberBody = (
  mode: FormationAbsorberMode,
  threshold: FormationAbsorberThreshold,
  custom?: boolean,
): React.ReactNode => (
  <>
    {mode === 'All' && <circle cx={50} cy={50} r={42} />}
    {mode === 'Each' && !custom && (
      <>
        {/* Square outline marks the binding casing. */}
        <rect x={10} y={10} width={80} height={80} />
      </>
    )}
    {!custom && THRESHOLD_SEALS[threshold]()}

    {/** Handles custom seals */}
    {custom && (
      <>
        <>
          {/* Octagonal seal */}
          <polygon points="30,10 70,10 90,30 90,70 70,90 30,90 10,70 10,30" />
        </>

        {CUSTOM_SEALS[threshold]()}
      </>
    )}
  </>
);

// === Absorber factory ====================================================

const MODE_PREFIX: Record<FormationAbsorberMode, string> = { All: 'a', One: 'o', Each: 'e' };
const ABSORBER_THRESHOLDS: FormationAbsorberThreshold[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const ABSORBER_MODES: FormationAbsorberMode[] = ['All', 'One', 'Each'];

// Each threshold has its own carved iconography (see THRESHOLD_SEALS above).
// The display name references that icon so the player can tie the name to
// the seal they see in the grid.
const SIGIL_NAMES: Record<FormationAbsorberThreshold, Translatable> = {
  1: tr('Lone Beacon'),
  2: tr('Twin Crescent'),
  3: tr('Trine Flame'),
  4: tr('Cardinal Cross'),
  5: tr('Sword Mark'),
  6: tr('Watching Eye'),
  7: tr('Pyre Sigil'),
  8: tr('Spoked Wheel'),
  9: tr('Cloud Crown'),
};

const buildAbsorber = (
  mode: FormationAbsorberMode,
  threshold: FormationAbsorberThreshold,
): FormationNode => {
  const id: FormationGlyphId = `absorber${mode}${threshold}`;
  // Canonical orientation: One mode accepts from the bottom (beam enters
  // from below). Grid rotation picks the physical accepting side. Each mode
  // with no sides suffix defaults to all four sides open.
  const inputs: FormationNode['inputs'] =
    mode === 'One'
      ? { bottom: threshold }
      : { top: threshold, left: threshold, right: threshold, bottom: threshold };
  const sigil = SIGIL_NAMES[threshold];
  const displayName =
    mode === 'All'
      ? tr('Open {sigil}', { sigil })
      : mode === 'One'
        ? tr('Sealed {sigil}', { sigil })
        : tr('Bound {sigil}', { sigil });
  const description =
    mode === 'All'
      ? tr(
          'A {sigil} carved open on every side. Awakens when {threshold} qi reaches it from any one meridian.',
          { sigil, threshold },
        )
      : mode === 'One'
        ? tr(
            'A {sigil} sealed but for a single open mouth. Awakens when {threshold} qi flows in through that side alone.',
            { sigil, threshold },
          )
        : tr(
            'A {sigil} inscribed on all four faces. Awakens only when each of its four mouths receives {threshold} qi.',
            { sigil, threshold },
          );
  return {
    id,
    displayName,
    description,
    gridSymbol: `${MODE_PREFIX[mode]}${threshold}`,
    renderer: renderAbsorberBody(mode, threshold),
    inputs,
    anyInputSuffices: mode === 'All',
    complexity: 'special',
  };
};

// === Source factory ======================================================

type SourcePower = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
const SOURCE_POWERS: SourcePower[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const renderSource1 = (): React.ReactNode => (
  <>
    {/* Half-burst: five rays fanning across the upper arc only, suggesting
        a trickle that only sprays upward. */}
    {Array.from({ length: 5 }).map((_, i) => {
      const a = ((-160 + i * 35) * Math.PI) / 180;
      const r1 = 14;
      const r2 = 26;
      return (
        <line
          key={i}
          x1={50 + Math.cos(a) * r1}
          y1={50 + Math.sin(a) * r1}
          x2={50 + Math.cos(a) * r2}
          y2={50 + Math.sin(a) * r2}
        />
      );
    })}
    {/* Sealed basin at the bottom: a shallow arc closing off the source. */}
    <path d="M 28 64 Q 50 78 72 64" />
    <circle cx={50} cy={50} r={10} />
    <circle cx={50} cy={50} r={4} />
  </>
);

// Twin paired streams. Non-radial, distinctly two columns of qi.
const renderSource2 = (): React.ReactNode => (
  <>
    {/* Left rising stream */}
    <path d="M 32 82 Q 26 50 36 20" />
    <circle cx={36} cy={20} r={6} />
    {/* Right rising stream */}
    <path d="M 68 82 Q 74 50 64 20" />
    <circle cx={64} cy={20} r={6} />
    {/* Shared basin at the bottom */}
    <path d="M 22 82 Q 50 90 78 82" />
    {/* Source notches anchoring each column */}
    <circle cx={32} cy={82} r={3} />
    <circle cx={68} cy={82} r={3} />
  </>
);

// Triskelion: three curling arms. Spiral motif distinct from straight rays.
const renderSource3 = (): React.ReactNode => (
  <>
    {[0, 1, 2].map((i) => {
      const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
      const x1 = 50 + Math.cos(a) * 12;
      const y1 = 50 + Math.sin(a) * 12;
      const x2 = 50 + Math.cos(a) * 38;
      const y2 = 50 + Math.sin(a) * 38;
      const cx = 50 + Math.cos(a + 0.9) * 30;
      const cy = 50 + Math.sin(a + 0.9) * 30;
      return (
        <React.Fragment key={i}>
          <path d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} />
          <circle cx={x2} cy={y2} r={5} />
        </React.Fragment>
      );
    })}
    <circle cx={50} cy={50} r={9} />
    <circle cx={50} cy={50} r={4} />
  </>
);

// Cardinal cross with an inscribed diamond. Orthogonal, four-fold.
const renderSource4 = (): React.ReactNode => (
  <>
    {/* Cardinal arms reaching to the rim */}
    <line x1={50} y1={16} x2={50} y2={84} />
    <line x1={16} y1={50} x2={84} y2={50} />
    {/* Inscribed diamond binding the four arms */}
    <polygon points="50,28 72,50 50,72 28,50" />
    {/* Terminus knobs at each cardinal */}
    <circle cx={50} cy={16} r={4} />
    <circle cx={50} cy={84} r={4} />
    <circle cx={16} cy={50} r={4} />
    <circle cx={84} cy={50} r={4} />
    {/* Centre brilliance */}
    <circle cx={50} cy={50} r={5} />
  </>
);

// Inscribed pentagram. Five-pointed star with vertex knobs.
const renderSource5 = (): React.ReactNode => {
  const verts = [0, 1, 2, 3, 4].map((i) => {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    return { x: 50 + Math.cos(a) * 38, y: 50 + Math.sin(a) * 38 };
  });
  // Pentagram traversal: skip one each step.
  const starOrder = [verts[0], verts[2], verts[4], verts[1], verts[3]];
  return (
    <>
      <polygon points={starOrder.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')} />
      {verts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} />
      ))}
      <circle cx={50} cy={50} r={9} />
      <circle cx={50} cy={50} r={4} />
    </>
  );
};

// Six-petal flower: a ring of round petals, distinctly floral.
const renderSource6 = (): React.ReactNode => (
  <>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i * Math.PI * 2) / 6 - Math.PI / 2;
      const cx = 50 + Math.cos(a) * 24;
      const cy = 50 + Math.sin(a) * 24;
      return <circle key={i} cx={cx} cy={cy} r={10} />;
    })}
    <circle cx={50} cy={50} r={9} />
    <circle cx={50} cy={50} r={4} />
  </>
);

// Eight-fold star bursting through an outer ring. The rim is the signature.
const renderSource8 = (): React.ReactNode => (
  <>
    {/* Containing rim */}
    <circle cx={50} cy={50} r={36} />
    {/* Sixteen alternating rays. Major rays escape past the rim. */}
    {Array.from({ length: 16 }).map((_, i) => {
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      const major = i % 2 === 0;
      const r1 = 14;
      const r2 = major ? 46 : 30;
      return (
        <line
          key={i}
          x1={50 + Math.cos(a) * r1}
          y1={50 + Math.sin(a) * r1}
          x2={50 + Math.cos(a) * r2}
          y2={50 + Math.sin(a) * r2}
        />
      );
    })}
    <circle cx={50} cy={50} r={13} />
    <circle cx={50} cy={50} r={4} />
  </>
);

// Nine-fold mandala. The grandest source: double inner ring with nine majors and minors.
const renderSource9 = (): React.ReactNode => (
  <>
    {Array.from({ length: 9 }).map((_, i) => {
      const a = (i * Math.PI * 2) / 9 - Math.PI / 2;
      const r1 = 16;
      const r2 = 46;
      return (
        <line
          key={`M${i}`}
          x1={50 + Math.cos(a) * r1}
          y1={50 + Math.sin(a) * r1}
          x2={50 + Math.cos(a) * r2}
          y2={50 + Math.sin(a) * r2}
        />
      );
    })}
    {Array.from({ length: 9 }).map((_, i) => {
      const a = (i * Math.PI * 2) / 9 - Math.PI / 2 + Math.PI / 9;
      const r1 = 12;
      const r2 = 28;
      return (
        <line
          key={`m${i}`}
          x1={50 + Math.cos(a) * r1}
          y1={50 + Math.sin(a) * r1}
          x2={50 + Math.cos(a) * r2}
          y2={50 + Math.sin(a) * r2}
        />
      );
    })}
    <circle cx={50} cy={50} r={15} />
    <circle cx={50} cy={50} r={10} />
    <circle cx={50} cy={50} r={4} />
  </>
);

const SOURCE_NAMES: Record<SourcePower, { displayName: string; description: string }> = {
  1: {
    displayName: 'Seeping Spring',
    description: 'A faint seam where qi weeps from the carved stone, barely a trickle.',
  },
  2: {
    displayName: 'Welling Spring',
    description: 'A modest seep of qi swells from the stone, gathering into a steady welling flow.',
  },
  3: {
    displayName: 'Carved Spring',
    description: 'A steady wellspring of qi pulses up out of the inscribed channels.',
  },
  4: {
    displayName: 'Brimming Spring',
    description:
      'Qi brims up through the carved channels, the flow already too wide for any single sigil to contain.',
  },
  5: {
    displayName: 'Surging Spring',
    description: 'A vigorous current of qi rises in a thick column, eager to be shaped.',
  },
  6: {
    displayName: 'Rushing Spring',
    description:
      "Qi rushes from the formation's heart in a roiling pillar, the inscribed channels straining to direct it.",
  },
  7: {
    displayName: 'Tumbling Geyser',
    description:
      'A torrent of qi tumbles upward in pulsing arcs, the seven-fold lattice barely holding its shape.',
  },
  8: {
    displayName: 'Surging Geyser',
    description:
      'A surging geyser of qi erupts upward, the carved seals shuddering under the weight of the flow.',
  },
  9: {
    displayName: 'Roaring Geyser',
    description:
      "A torrent of qi erupts from the formation's heart, near impossible to contain by lesser sigils.",
  },
};

const renderSource7 = (): React.ReactNode => (
  <>
    {/* Seven major rays in a heptagonal star burst. */}
    {Array.from({ length: 7 }).map((_, i) => {
      const a = (i * Math.PI * 2) / 7 - Math.PI / 2;
      const r1 = 14;
      const r2 = 42;
      return (
        <line
          key={`m${i}`}
          x1={50 + Math.cos(a) * r1}
          y1={50 + Math.sin(a) * r1}
          x2={50 + Math.cos(a) * r2}
          y2={50 + Math.sin(a) * r2}
        />
      );
    })}
    {/* Seven minor rays offset between the majors. */}
    {Array.from({ length: 7 }).map((_, i) => {
      const a = (i * Math.PI * 2) / 7 - Math.PI / 2 + Math.PI / 7;
      const r1 = 14;
      const r2 = 30;
      return (
        <line
          key={`s${i}`}
          x1={50 + Math.cos(a) * r1}
          y1={50 + Math.sin(a) * r1}
          x2={50 + Math.cos(a) * r2}
          y2={50 + Math.sin(a) * r2}
        />
      );
    })}
    <circle cx={50} cy={50} r={13} />
    <circle cx={50} cy={50} r={9} />
    <circle cx={50} cy={50} r={4} />
  </>
);

const buildSource = (power: SourcePower): FormationNode => {
  let renderer: React.ReactNode;
  if (power === 1) renderer = renderSource1();
  else if (power === 2) renderer = renderSource2();
  else if (power === 3) renderer = renderSource3();
  else if (power === 4) renderer = renderSource4();
  else if (power === 5) renderer = renderSource5();
  else if (power === 6) renderer = renderSource6();
  else if (power === 7) renderer = renderSource7();
  else if (power === 8) renderer = renderSource8();
  else renderer = renderSource9();
  return {
    id: `source${power}`,
    displayName: SOURCE_NAMES[power].displayName,
    description: SOURCE_NAMES[power].description,
    gridSymbol: `s${power}`,
    output: { mode: 'flat', top: power, left: 0, right: 0, bottom: 0 },
    renderer,
    complexity: 'special',
  };
};

// === Channelling nodes ===================================================

const channelingNodes: FormationNode[] = [
  ...SOURCE_POWERS.map(buildSource),
  {
    id: 'multiplyForward',
    displayName: 'Meridian Vein',
    description:
      'A constricted channel. The rising qi is squeezed through and emerges twice as strong on the far side.',
    gridSymbol: 'V',
    inputs: { bottom: 1 },
    output: { mode: 'multiply', top: 2, left: 0, right: 0, bottom: 0 },
    complexity: 'advancedEnhance',
    renderer: (
      <>
        <line x1={50} y1={14} x2={50} y2={86} />
        <polyline points="42,22 50,14 58,22" />
        <polyline points="42,78 50,86 58,78" />
        <polygon points="50,38 60,50 50,62 40,50" />
      </>
    ),
  },
  {
    id: 'turnRight',
    displayName: 'Eastward Bend',
    description:
      'A carved kink in the meridian. Catches the rising qi and folds it a quarter-turn eastward.',
    gridSymbol: 'R',
    inputs: { bottom: 1 },
    output: { mode: 'multiply', right: 1, top: 0, left: 0, bottom: 0 },
    complexity: 'basicRouting',
    renderer: (
      <>
        <line x1={50} y1={84} x2={50} y2={50} />
        <line x1={50} y1={50} x2={84} y2={50} />
        <polyline points="42,76 50,84 58,76" />
        <polyline points="76,42 84,50 76,58" />
        <circle cx={50} cy={50} r={7} />
      </>
    ),
  },
  {
    id: 'turnLeft',
    displayName: 'Westward Bend',
    description:
      'A carved kink in the meridian. Catches the rising qi and folds it a quarter-turn westward.',
    gridSymbol: 'L',
    inputs: { bottom: 1 },
    output: { mode: 'multiply', left: 1, top: 0, right: 0, bottom: 0 },
    complexity: 'basicRouting',
    renderer: (
      <>
        <line x1={50} y1={84} x2={50} y2={50} />
        <line x1={50} y1={50} x2={16} y2={50} />
        <polyline points="42,76 50,84 58,76" />
        <polyline points="24,42 16,50 24,58" />
        <circle cx={50} cy={50} r={7} />
      </>
    ),
  },
  {
    id: 'splitTwo',
    displayName: 'Branching Vein',
    description:
      'A forked meridian sigil. Cleaves one strong current into two thinner streams, each carrying half the qi.',
    gridSymbol: 'B',
    inputs: { bottom: 2 },
    output: { mode: 'multiply', left: 0.5, right: 0.5, top: 0, bottom: 0 },
    complexity: 'basicRouting',
    renderer: (
      <>
        <line x1={50} y1={84} x2={50} y2={52} />
        <line x1={50} y1={52} x2={22} y2={24} />
        <line x1={50} y1={52} x2={78} y2={24} />
        <polyline points="42,76 50,84 58,76" />
        <polyline points="22,32 22,24 30,24" />
        <polyline points="70,24 78,24 78,32" />
        <circle cx={50} cy={52} r={6} />
      </>
    ),
  },
  {
    id: 'mergeTo5',
    displayName: 'Crucible of Confluence',
    description:
      'A pressing sigil. Where two qi currents collide, it weds them and pours the fused essence outward.',
    gridSymbol: 'A',
    inputs: { left: 2, right: 2 },
    output: { mode: 'flat', top: 5, left: 0, right: 0, bottom: 0 },
    complexity: 'basicEnhance',
    renderer: (
      <>
        <rect x={30} y={30} width={40} height={40} transform="rotate(45 50 50)" />
        <rect x={40} y={40} width={20} height={20} transform="rotate(45 50 50)" />
        {[45, 135, 225, 315].map((deg) => {
          const a = (deg * Math.PI) / 180;
          return (
            <line
              key={deg}
              x1={50 + Math.cos(a) * 30}
              y1={50 + Math.sin(a) * 30}
              x2={50 + Math.cos(a) * 44}
              y2={50 + Math.sin(a) * 44}
            />
          );
        })}
      </>
    ),
  },
  {
    id: 'splitThree',
    displayName: 'Lotus Dispersal',
    description:
      'Spends an incoming current in three directions at once, each emanation only a faint petal of the original.',
    gridSymbol: 'F',
    inputs: { bottom: 2 },
    output: { mode: 'multiply', top: 0.3, left: 0.3, right: 0.3, bottom: 0 },
    complexity: 'advancedRouting',
    renderer: (
      <>
        {/* Input rising from below into the spray head */}
        <line x1={50} y1={86} x2={50} y2={58} />
        <polyline points="42,78 50,86 58,78" />
        {/* Spray head bulb */}
        <circle cx={50} cy={56} r={7} />
        {/* Five upward-fanning droplet streams (sprinkler spray) */}
        {Array.from({ length: 5 }).map((_, i) => {
          const a = ((-150 + i * 30) * Math.PI) / 180;
          const r1 = 12;
          const r2 = 30;
          return (
            <line
              key={`r${i}`}
              x1={50 + Math.cos(a) * r1}
              y1={56 + Math.sin(a) * r1}
              x2={50 + Math.cos(a) * r2}
              y2={56 + Math.sin(a) * r2}
            />
          );
        })}
        {Array.from({ length: 5 }).map((_, i) => {
          const a = ((-150 + i * 30) * Math.PI) / 180;
          const r = 32;
          return <circle key={`d${i}`} cx={50 + Math.cos(a) * r} cy={56 + Math.sin(a) * r} r={3} />;
        })}
      </>
    ),
  },
  {
    id: 'mergeOpposite',
    displayName: 'Twin Confluence',
    description:
      'Draws two opposing currents together and binds them into a single onward stream, the joined essence flowing forward unbroken.',
    gridSymbol: 'M',
    inputs: { left: 1, right: 1 },
    output: { mode: 'multiply', top: 1, left: 0, right: 0, bottom: 0 },
    complexity: 'basicRouting',
    renderer: (
      <>
        {/* Two streams flowing diagonally down into a chalice */}
        <line x1={14} y1={32} x2={38} y2={60} />
        <line x1={86} y1={32} x2={62} y2={60} />
        {/* Chalice bowl receiving the streams */}
        <path d="M 30 60 Q 50 80 70 60" />
        <line x1={30} y1={60} x2={70} y2={60} />
        {/* Stem and output rising from the chalice */}
        <line x1={50} y1={70} x2={50} y2={20} />
        <polyline points="42,28 50,20 58,28" />
      </>
    ),
  },
  {
    id: 'mergeThree',
    displayName: 'Triune Convergence',
    description: 'Binds three converging currents into one.',
    gridSymbol: 'C',
    inputs: { left: 1, right: 1, bottom: 1 },
    output: { mode: 'multiply', top: 1, left: 0, right: 0, bottom: 0 },
    complexity: 'advancedRouting',
    renderer: (
      <>
        {/* Three converging streams meeting at the funnel base */}
        <line x1={14} y1={70} x2={32} y2={62} />
        <line x1={86} y1={70} x2={68} y2={62} />
        <line x1={50} y1={86} x2={50} y2={66} />
        {/* Inverted funnel/triangle channeling everything upward */}
        <polygon points="22,62 78,62 50,30" />
        {/* Output rising from the funnel apex */}
        <line x1={50} y1={30} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
      </>
    ),
  },
  {
    id: 'pivotHalve',
    displayName: 'Pivoting Confluence',
    description:
      'Two currents arriving from adjoining sides fold around a polished pivot and emerge halved, spilling along the opposing pair of meridians.',
    gridSymbol: 'X',
    inputs: { bottom: 1, right: 1 },
    output: { mode: 'multiply', top: 0.5, left: 0.5, right: 0, bottom: 0 },
    complexity: 'advancedRouting',
    renderer: (
      <>
        {/* Bottom input meridian into the diamond's south vertex */}
        <line x1={50} y1={86} x2={50} y2={70} />
        <polyline points="42,78 50,86 58,78" />
        {/* Right input meridian into the diamond's east vertex */}
        <line x1={86} y1={50} x2={70} y2={50} />
        <polyline points="78,42 86,50 78,58" />
        {/* Top output meridian from the diamond's north vertex */}
        <line x1={50} y1={30} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Left output meridian from the diamond's west vertex */}
        <line x1={30} y1={50} x2={14} y2={50} />
        <polyline points="24,42 14,50 24,58" />
        {/* Outer pivot crystal */}
        <polygon points="50,30 70,50 50,70 30,50" />
        {/* Inner faceted core */}
        <polygon points="50,42 58,50 50,58 42,50" />
        {/* Reflective axis along the SE-NW diagonal */}
        <line x1={62} y1={62} x2={38} y2={38} />
        {/* Brilliance at the heart */}
        <circle cx={50} cy={50} r={2} />
      </>
    ),
  },
  {
    id: 'crossHalve',
    displayName: 'Forked Spindle',
    description:
      'Two opposing currents collide against a vertical spindle at its equator, the joined essence forking halved through the perpendicular pair of meridians.',
    gridSymbol: 'Y',
    inputs: { left: 1, right: 1 },
    output: { mode: 'multiply', top: 0.5, bottom: 0.5, left: 0, right: 0 },
    complexity: 'advancedRouting',
    renderer: (
      <>
        {/* Left input meridian into the spindle's western flank */}
        <line x1={14} y1={50} x2={36} y2={50} />
        <polyline points="22,42 14,50 22,58" />
        {/* Right input meridian into the spindle's eastern flank */}
        <line x1={86} y1={50} x2={64} y2={50} />
        <polyline points="78,42 86,50 78,58" />
        {/* Top output meridian from the spindle's north pole */}
        <line x1={50} y1={28} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Bottom output meridian from the spindle's south pole */}
        <line x1={50} y1={72} x2={50} y2={86} />
        <polyline points="42,78 50,86 58,78" />
        {/* Vertical spindle body, a vesica oriented along the output axis */}
        <path d="M 50 28 Q 66 50 50 72 Q 34 50 50 28 Z" />
        {/* Equatorial impact line where the opposing currents strike */}
        <line x1={36} y1={50} x2={64} y2={50} />
        {/* Inner channel splitting the egress along the spindle's spine */}
        <line x1={50} y1={36} x2={50} y2={64} />
        {/* Brilliance at the heart */}
        <circle cx={50} cy={50} r={4} />
      </>
    ),
  },
  {
    id: 'crossEnhance',
    displayName: 'Forged Confluence',
    description:
      'Two opposing currents are pressed against an inscribed anvil, the joining stirring up enough latent qi to lend the fused stream a touch more weight as it rises.',
    gridSymbol: 'Z',
    inputs: { left: 2, right: 2 },
    output: { mode: 'add', top: 1, left: 0, right: 0, bottom: 0 },
    complexity: 'advancedEnhance',
    renderer: (
      <>
        {/* Left input meridian into the anvil's western flank */}
        <line x1={14} y1={50} x2={34} y2={50} />
        <polyline points="22,42 14,50 22,58" />
        {/* Right input meridian into the anvil's eastern flank */}
        <line x1={86} y1={50} x2={66} y2={50} />
        <polyline points="78,42 86,50 78,58" />
        {/* Top output stem rising from the anvil */}
        <line x1={50} y1={42} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Second chevron marking the added empowerment on egress */}
        <polyline points="42,32 50,24 58,32" />
        {/* Horizontal anvil body where the opposing currents meet */}
        <rect x={34} y={42} width={32} height={16} />
        {/* Plus sigil etched on the anvil face */}
        <line x1={44} y1={50} x2={56} y2={50} />
        <line x1={50} y1={46} x2={50} y2={54} />
        {/* Strike-points where the inputs meet the anvil */}
        <circle cx={34} cy={50} r={2} />
        <circle cx={66} cy={50} r={2} />
      </>
    ),
  },
  {
    id: 'flatSplit',
    displayName: 'Levelling Yoke',
    description:
      'A strong rising current strikes a levelling yoke and is sundered into two unwavering streams, each holding to a fixed measure no matter the pressure feeding it.',
    gridSymbol: 'T',
    inputs: { bottom: 3 },
    output: { mode: 'flat', left: 2, right: 2, top: 0, bottom: 0 },
    complexity: 'advancedEnhance',
    renderer: (
      <>
        {/* Bottom input rising into the yoke */}
        <line x1={50} y1={86} x2={50} y2={56} />
        <polyline points="42,78 50,86 58,78" />
        {/* Left output departing the yoke */}
        <line x1={28} y1={50} x2={14} y2={50} />
        <polyline points="24,42 14,50 24,58" />
        {/* Right output departing the yoke */}
        <line x1={72} y1={50} x2={86} y2={50} />
        <polyline points="76,42 86,50 76,58" />
        {/* Levelling yoke, a horizontal regulating beam */}
        <rect x={28} y={44} width={44} height={12} />
        {/* Plumb pin standing atop the yoke as a balance indicator */}
        <line x1={50} y1={44} x2={50} y2={28} />
        <circle cx={50} cy={26} r={4} />
        {/* Strike-points at the riser and the egress notches */}
        <circle cx={28} cy={50} r={2} />
        <circle cx={72} cy={50} r={2} />
        <circle cx={50} cy={56} r={2} />
      </>
    ),
  },
  {
    id: 'forkRight',
    displayName: 'Eastward Fork',
    description:
      'A skewed fork in the meridian. Cleaves the rising current in two: half continues straight on, half peels away eastward.',
    gridSymbol: 'E',
    inputs: { bottom: 2 },
    output: { mode: 'multiply', top: 0.5, right: 0.5, left: 0, bottom: 0 },
    complexity: 'basicRouting',
    renderer: (
      <>
        {/* Bottom riser into the knuckle */}
        <line x1={50} y1={86} x2={50} y2={50} />
        <polyline points="42,78 50,86 58,78" />
        {/* Forward branch continuing upward */}
        <line x1={50} y1={50} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Side branch peeling eastward */}
        <line x1={50} y1={50} x2={86} y2={50} />
        <polyline points="78,42 86,50 78,58" />
        {/* Branching knuckle */}
        <circle cx={50} cy={50} r={9} />
        {/* Cleaving wedge etched toward the side branch */}
        <polygon points="50,46 58,50 50,54" />
        {/* Centre brilliance */}
        <circle cx={50} cy={50} r={2} />
      </>
    ),
  },
  {
    id: 'forkLeft',
    displayName: 'Westward Fork',
    description:
      'A skewed fork in the meridian. Cleaves the rising current in two: half continues straight on, half peels away westward.',
    gridSymbol: 'W',
    inputs: { bottom: 2 },
    output: { mode: 'multiply', top: 0.5, left: 0.5, right: 0, bottom: 0 },
    complexity: 'basicRouting',
    renderer: (
      <>
        {/* Bottom riser into the knuckle */}
        <line x1={50} y1={86} x2={50} y2={50} />
        <polyline points="42,78 50,86 58,78" />
        {/* Forward branch continuing upward */}
        <line x1={50} y1={50} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Side branch peeling westward */}
        <line x1={50} y1={50} x2={14} y2={50} />
        <polyline points="24,42 14,50 24,58" />
        {/* Branching knuckle */}
        <circle cx={50} cy={50} r={9} />
        {/* Cleaving wedge etched toward the side branch */}
        <polygon points="50,46 42,50 50,54" />
        {/* Centre brilliance */}
        <circle cx={50} cy={50} r={2} />
      </>
    ),
  },
  {
    id: 'enhanceRight',
    displayName: 'Eastward Surge',
    description:
      'A carved kink etched with an empowering sigil. Catches the rising qi, folds it a quarter-turn eastward, and lends it a touch more weight as it goes.',
    gridSymbol: 'G',
    inputs: { bottom: 1 },
    output: { mode: 'add', right: 1, top: 0, left: 0, bottom: 0 },
    complexity: 'basicEnhance',
    renderer: (
      <>
        {/* Bottom riser into the junction */}
        <line x1={50} y1={86} x2={50} y2={50} />
        <polyline points="42,78 50,86 58,78" />
        {/* Right output departing the junction */}
        <line x1={50} y1={50} x2={86} y2={50} />
        <polyline points="78,42 86,50 78,58" />
        {/* Empowerment chevron stacked behind the endpoint chevron */}
        <polyline points="70,42 78,50 70,58" />
        {/* Junction knuckle with an empowering plus sigil etched in */}
        <circle cx={50} cy={50} r={9} />
        <line x1={44} y1={50} x2={56} y2={50} />
        <line x1={50} y1={44} x2={50} y2={56} />
      </>
    ),
  },
  {
    id: 'enhanceLeft',
    displayName: 'Westward Surge',
    description:
      'A carved kink etched with an empowering sigil. Catches the rising qi, folds it a quarter-turn westward, and lends it a touch more weight as it goes.',
    gridSymbol: 'H',
    inputs: { bottom: 1 },
    output: { mode: 'add', left: 1, top: 0, right: 0, bottom: 0 },
    complexity: 'basicEnhance',
    renderer: (
      <>
        {/* Bottom riser into the junction */}
        <line x1={50} y1={86} x2={50} y2={50} />
        <polyline points="42,78 50,86 58,78" />
        {/* Left output departing the junction */}
        <line x1={50} y1={50} x2={14} y2={50} />
        <polyline points="22,42 14,50 22,58" />
        {/* Empowerment chevron stacked behind the endpoint chevron */}
        <polyline points="30,42 22,50 30,58" />
        {/* Junction knuckle with an empowering plus sigil etched in */}
        <circle cx={50} cy={50} r={9} />
        <line x1={44} y1={50} x2={56} y2={50} />
        <line x1={50} y1={44} x2={50} y2={56} />
      </>
    ),
  },
  {
    id: 'enhanceExcessRight',
    displayName: 'Spillover Crucible (East)',
    description:
      'An inscribed crucible that floods the rising current with surplus qi as it climbs through. Pressure cracks the eastern seal, spilling a weaker echo out the side.',
    gridSymbol: 'S',
    inputs: { bottom: 1 },
    output: { mode: 'multiply', top: 1.5, right: 0.5, left: 0, bottom: 0 },
    complexity: 'overpowered',
    renderer: (
      <>
        {/* Bottom riser into the crucible */}
        <line x1={50} y1={86} x2={50} y2={64} />
        <polyline points="42,78 50,86 58,78" />
        {/* Top output: empowered stream rising */}
        <line x1={50} y1={36} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Second chevron marking the empowerment gain on the main output */}
        <polyline points="42,30 50,22 58,30" />
        {/* Right spillover: thinner side leak from the cracked seal */}
        <line x1={64} y1={50} x2={86} y2={50} />
        <polyline points="78,42 86,50 78,58" />
        {/* Central crucible body */}
        <rect x={36} y={36} width={28} height={28} />
        {/* Empowering plus sigil etched on the crucible face */}
        <line x1={44} y1={50} x2={56} y2={50} />
        <line x1={50} y1={44} x2={50} y2={56} />
        {/* Brilliance at the heart */}
        <circle cx={50} cy={50} r={3} />
      </>
    ),
  },
  {
    id: 'enhanceExcessLeft',
    displayName: 'Spillover Crucible (West)',
    description:
      'An inscribed crucible that floods the rising current with surplus qi as it climbs through. Pressure cracks the western seal, spilling a weaker echo out the side.',
    gridSymbol: 'Q',
    inputs: { bottom: 1 },
    output: { mode: 'multiply', top: 1.5, left: 0.5, right: 0, bottom: 0 },
    complexity: 'overpowered',
    renderer: (
      <>
        {/* Bottom riser into the crucible */}
        <line x1={50} y1={86} x2={50} y2={64} />
        <polyline points="42,78 50,86 58,78" />
        {/* Top output: empowered stream rising */}
        <line x1={50} y1={36} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Second chevron marking the empowerment gain on the main output */}
        <polyline points="42,30 50,22 58,30" />
        {/* Left spillover: thinner side leak from the cracked seal */}
        <line x1={36} y1={50} x2={14} y2={50} />
        <polyline points="22,42 14,50 22,58" />
        {/* Central crucible body */}
        <rect x={36} y={36} width={28} height={28} />
        {/* Empowering plus sigil etched on the crucible face */}
        <line x1={44} y1={50} x2={56} y2={50} />
        <line x1={50} y1={44} x2={50} y2={56} />
        {/* Brilliance at the heart */}
        <circle cx={50} cy={50} r={3} />
      </>
    ),
  },
  {
    id: 'flatForward',
    displayName: 'Tempering Sigil',
    description:
      'An inscribed tempering sigil. Any current striking it is reforged at its centre, departing upward at a fixed measure regardless of the strength feeding in.',
    gridSymbol: 'N',
    inputs: { bottom: 1 },
    output: { mode: 'flat', top: 3, left: 0, right: 0, bottom: 0 },
    complexity: 'advancedEnhance',
    renderer: (
      <>
        {/* Bottom riser into the tempering ring */}
        <line x1={50} y1={86} x2={50} y2={70} />
        <polyline points="42,78 50,86 58,78" />
        {/* Top output rising from the tempering ring */}
        <line x1={50} y1={30} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Central tempering ring */}
        <circle cx={50} cy={50} r={20} />
        {/* Inscribed triangle marking the fixed measure of three */}
        <polygon points="50,34 66,60 34,60" />
        {/* Brilliance at the heart */}
        <circle cx={50} cy={50} r={3} />
      </>
    ),
  },
  {
    id: 'flatForwardHigh',
    displayName: 'Apex Sigil',
    description:
      'An inscribed apex sigil. A roaring current pressed through it is honed to its sharpest measure, departing upward at the pinnacle of refinement.',
    gridSymbol: 'K',
    inputs: { bottom: 7 },
    output: { mode: 'flat', top: 9, left: 0, right: 0, bottom: 0 },
    complexity: 'advancedEnhance',
    renderer: (
      <>
        {/* Bottom riser into the apex ring */}
        <line x1={50} y1={86} x2={50} y2={74} />
        <polyline points="42,78 50,86 58,78" />
        {/* Top output rising from the apex ring */}
        <line x1={50} y1={26} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Outer apex ring */}
        <circle cx={50} cy={50} r={24} />
        {/* Three overlapping triangles forming a nine-fold star, three by three. */}
        {[0, 40, 80].map((offset, idx) => {
          const verts = [0, 120, 240].map((deg) => {
            const a = ((deg + offset - 90) * Math.PI) / 180;
            return {
              x: 50 + Math.cos(a) * 22,
              y: 50 + Math.sin(a) * 22,
            };
          });
          return (
            <polygon
              key={idx}
              points={verts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')}
            />
          );
        })}
        {/* Brilliance at the heart */}
        <circle cx={50} cy={50} r={3} />
      </>
    ),
  },
  {
    id: 'mergeCornerRight',
    displayName: 'Eastern Confluence',
    description:
      'A forge knuckle where the rising current meets a sister stream pressing in from the east, the two bound together into a single onward flow.',
    gridSymbol: 'I',
    inputs: { bottom: 1, right: 1 },
    output: { mode: 'multiply', top: 1, left: 0, right: 0, bottom: 0 },
    complexity: 'basicRouting',
    renderer: (
      <>
        {/* Bottom input riser into the knuckle */}
        <line x1={50} y1={86} x2={50} y2={50} />
        <polyline points="42,78 50,86 58,78" />
        {/* Right input pressing into the knuckle */}
        <line x1={86} y1={50} x2={50} y2={50} />
        <polyline points="78,42 86,50 78,58" />
        {/* Top output rising from the knuckle */}
        <line x1={50} y1={50} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Forge knuckle */}
        <circle cx={50} cy={50} r={9} />
        {/* Inscribed L-mark tracing the corner path */}
        <polyline points="42,58 42,42 58,42" />
        {/* Brilliance at the heart */}
        <circle cx={50} cy={50} r={2} />
      </>
    ),
  },
  {
    id: 'mergeCornerLeft',
    displayName: 'Western Confluence',
    description:
      'A forge knuckle where the rising current meets a sister stream pressing in from the west, the two bound together into a single onward flow.',
    gridSymbol: 'J',
    inputs: { bottom: 1, left: 1 },
    output: { mode: 'multiply', top: 1, left: 0, right: 0, bottom: 0 },
    complexity: 'basicRouting',
    renderer: (
      <>
        {/* Bottom input riser into the knuckle */}
        <line x1={50} y1={86} x2={50} y2={50} />
        <polyline points="42,78 50,86 58,78" />
        {/* Left input pressing into the knuckle */}
        <line x1={14} y1={50} x2={50} y2={50} />
        <polyline points="22,42 14,50 22,58" />
        {/* Top output rising from the knuckle */}
        <line x1={50} y1={50} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Forge knuckle */}
        <circle cx={50} cy={50} r={9} />
        {/* Inscribed mirrored L-mark tracing the corner path */}
        <polyline points="58,58 58,42 42,42" />
        {/* Brilliance at the heart */}
        <circle cx={50} cy={50} r={2} />
      </>
    ),
  },
  {
    id: 'splitTwoFull',
    displayName: 'Prism Branch',
    description:
      'An inscribed prism set across the channel. A vigorous current striking it refracts apart, full streams emerging unweakened from each side.',
    gridSymbol: 'O',
    inputs: { bottom: 2 },
    output: { mode: 'multiply', left: 1, right: 1, top: 0, bottom: 0 },
    complexity: 'overpowered',
    renderer: (
      <>
        {/* Bottom riser into the prism */}
        <line x1={50} y1={86} x2={50} y2={66} />
        <polyline points="42,78 50,86 58,78" />
        {/* Left output departing the prism */}
        <line x1={36} y1={50} x2={14} y2={50} />
        <polyline points="24,42 14,50 24,58" />
        {/* Right output departing the prism */}
        <line x1={64} y1={50} x2={86} y2={50} />
        <polyline points="78,42 86,50 78,58" />
        {/* Diamond prism body */}
        <polygon points="50,34 66,50 50,66 34,50" />
        {/* Inner facet emphasising the splitting plane */}
        <line x1={50} y1={36} x2={50} y2={64} />
        {/* Brilliance at the heart */}
        <circle cx={50} cy={50} r={3} />
      </>
    ),
  },
  {
    id: 'forkAsymmetricRight',
    displayName: 'Slanting Vein East',
    description:
      'A wedged kink in the meridian. Most of the rising current continues onward, the smaller share spilling off down the eastern channel.',
    gridSymbol: 'U',
    inputs: { bottom: 1 },
    output: { mode: 'multiply', top: 0.7, right: 0.3, left: 0, bottom: 0 },
    complexity: 'advancedRouting',
    renderer: (
      <>
        {/* Bottom riser into the wedge */}
        <line x1={50} y1={86} x2={50} y2={50} />
        <polyline points="42,78 50,86 58,78" />
        {/* Top output: the main onward stream */}
        <line x1={50} y1={50} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Right output: a thinner peel-off */}
        <line x1={50} y1={50} x2={86} y2={50} />
        <polyline points="78,46 86,50 78,54" />
        {/* Wedge tilted toward the main output direction */}
        <polygon points="42,62 58,62 58,42" />
        {/* Brilliance at the heart */}
        <circle cx={50} cy={50} r={2} />
      </>
    ),
  },
  {
    id: 'forkAsymmetricLeft',
    displayName: 'Slanting Vein West',
    description:
      'A wedged kink in the meridian. Most of the rising current continues onward, the smaller share spilling off down the western channel.',
    gridSymbol: '@',
    inputs: { bottom: 1 },
    output: { mode: 'multiply', top: 0.7, left: 0.3, right: 0, bottom: 0 },
    complexity: 'advancedRouting',
    renderer: (
      <>
        {/* Bottom riser into the wedge */}
        <line x1={50} y1={86} x2={50} y2={50} />
        <polyline points="42,78 50,86 58,78" />
        {/* Top output: the main onward stream */}
        <line x1={50} y1={50} x2={50} y2={14} />
        <polyline points="42,22 50,14 58,22" />
        {/* Left output: a thinner peel-off */}
        <line x1={50} y1={50} x2={14} y2={50} />
        <polyline points="22,46 14,50 22,54" />
        {/* Wedge tilted toward the main output direction */}
        <polygon points="58,62 42,62 42,42" />
        {/* Brilliance at the heart */}
        <circle cx={50} cy={50} r={2} />
      </>
    ),
  },
  {
    id: 'addOne',
    displayName: 'Empowering Sigil',
    description:
      "Stirs the formation's own latent qi into the passing current, lending it extra weight.",
    gridSymbol: 'D',
    inputs: { bottom: 1 },
    output: { mode: 'add', top: 1, left: 0, right: 0, bottom: 0 },
    complexity: 'basicEnhance',
    renderer: (
      <>
        <line x1={50} y1={86} x2={50} y2={14} />
        <polyline points="42,78 50,86 58,78" />
        <polyline points="42,22 50,14 58,22" />
        <polyline points="42,32 50,24 58,32" />
        <line x1={40} y1={50} x2={60} y2={50} />
        <line x1={50} y1={40} x2={50} y2={60} />
      </>
    ),
  },
  {
    id: 'addTwo',
    displayName: 'Greater Empowering Sigil',
    description:
      "Floods the passing current with the formation's reserves, lending it extra weight.",
    gridSymbol: 'P',
    inputs: { bottom: 1 },
    output: { mode: 'add', top: 2, left: 0, right: 0, bottom: 0 },
    complexity: 'basicEnhance',
    renderer: (
      <>
        <line x1={50} y1={86} x2={50} y2={14} />
        <polyline points="42,78 50,86 58,78" />
        <polyline points="42,22 50,14 58,22" />
        <line x1={28} y1={46} x2={72} y2={46} />
        <line x1={32} y1={54} x2={68} y2={54} />
      </>
    ),
  },
  {
    id: 'blocker',
    displayName: 'Warding Stone',
    description:
      'A dense carved slab. Any qi striking it dies on the surface. No current may pass through.',
    gridSymbol: '#',
    complexity: 'special',
    // No inputs and no output -- the simulator's traceBeam stops on every
    // placed node, so an inert node naturally functions as a wall.
    renderer: (
      <>
        {/* Thick outer square */}
        <rect x={14} y={14} width={72} height={72} />
        {/* Inner square */}
        <rect x={26} y={26} width={48} height={48} />
        {/* Diagonal cross-hatch suggesting solid stone */}
        <line x1={14} y1={14} x2={86} y2={86} />
        <line x1={86} y1={14} x2={14} y2={86} />
        {/* Centre boss */}
        <circle cx={50} cy={50} r={6} />
      </>
    ),
  },
];

// Each-mode base glyphs (All, One, plus the all-four-sides Each). Subset
// variants are registered manually in `eachSubsetAbsorbers` below so the
// pool of available glyphs only grows on demand.
const baseAbsorbers: FormationNode[] = ABSORBER_MODES.flatMap((mode) =>
  ABSORBER_THRESHOLDS.map((threshold) => buildAbsorber(mode, threshold)),
);

// Custom glyphs. Add entries here by hand as puzzle design needs
// `id` must be `custom{S}{N}` where {S} is the 'initials'
// and {N} is the uniform threshold (e.g. `customLR9` -> L=9, R=9)
// Per-side thresholds use the form `customSides{S}{Ns}` where {Ns} concatenates one
// digit per side in the same order as {S} (e.g. `customSidesLR68` -> L=6, R=8).
// Renderer uses threshold for choosing the image, and the final variable must be 'true' to get the octagon base
const eachSubsetAbsorbers: FormationNode[] = [
  {
    id: 'customSidesTLR266',
    displayName: tr('Cracked Taiji'),
    description: tr(
      'A damaged {sigil} inscription that accepts energy through three undamaged channels. The top channel awakens at {topThreshold} qi, and the left and right channels awaken at {threshold} qi.',
      { sigil: 'Taiji', topThreshold: 2, threshold: 6 },
    ),
    gridSymbol: 'eTLR266',
    renderer: renderAbsorberBody('Each', 2, true),
    inputs: {
      top: 2,
      left: 6,
      right: 6,
    },
    anyInputSuffices: false,
    complexity: 'special',
    custom: true,
  },
  {
    id: 'customSidesTB44',
    displayName: tr('Cracked Gate'),
    description: tr(
      'A damaged Gate inscription that accepts energy through two undamaged channels. The top channel awakens at {topThreshold} qi and the bottom channel awaken at {bottomThreshold} qi.',
      { topThreshold: 4, bottomThreshold: 4 },
    ),
    gridSymbol: 'eTB44',
    renderer: renderAbsorberBody('Each', 4, true),
    inputs: {
      top: 4,
      bottom: 4,
    },
    anyInputSuffices: false,
    complexity: 'special',
    custom: true,
  },
  {
    id: 'customSidesLRB448',
    displayName: tr('Cracked Lotus'),
    description: tr(
      "A damaged Lotus inscription that accepts energy through three undamaged channels. Only awakens when the bottom channel is supplied {bottomThreshold} qi, and it's side channels are supplied {threshold} qi.",
      { bottomThreshold: 8, threshold: 4 },
    ),
    gridSymbol: 'eLRB448',
    renderer: renderAbsorberBody('Each', 9, true),
    inputs: {
      left: 4,
      right: 4,
      bottom: 8,
    },
    anyInputSuffices: false,
    complexity: 'special',
    custom: true,
  },
  {
    id: 'customSidesLTRB3456',
    displayName: tr('Cracked Mask'),
    description: tr(
      "A damaged Mask inscription that accepts energy through it's damaged channels. The left channel awakens at {leftThreshold} qi, top channel at {topThreshold} qi, right channel at {rightThreshold}, and the bottom channel at {bottomThreshold}.",
      { leftThreshold: 3, topThreshold: 4, rightThreshold: 5, bottomThreshold: 6 },
    ),
    gridSymbol: 'eLTRB3456',
    renderer: renderAbsorberBody('Each', 8, true),
    inputs: {
      left: 3,
      top: 4,
      right: 5,
      bottom: 6,
    },
    anyInputSuffices: false,
    complexity: 'special',
    custom: true,
  },
  {
    id: 'customSidesLTRB4499',
    displayName: tr('Cracked Diagram'),
    description: tr(
      "A damaged Diagram inscription that accepts energy through it's damaged channels. The left channel awakens at {leftThreshold} qi, top channel at {topThreshold} qi, right channel at {rightThreshold}, and the bottom channel at {bottomThreshold}.",
      { leftThreshold: 4, topThreshold: 4, rightThreshold: 9, bottomThreshold: 9 },
    ),
    gridSymbol: 'eLTRB4499',
    renderer: renderAbsorberBody('Each', 7, true),
    inputs: {
      left: 4,
      top: 4,
      right: 9,
      bottom: 9,
    },
    anyInputSuffices: false,
    complexity: 'special',
    custom: true,
  },
  {
    id: 'customSidesLTRB4499',
    displayName: tr('Cracked Diagram'),
    description: tr(
      "A damaged Diagram inscription that accepts energy through it's damaged channels. The left channel awakens at {leftThreshold} qi, top channel at {topThreshold} qi, right channel at {rightThreshold}, and the bottom channel at {bottomThreshold}.",
      { leftThreshold: 4, topThreshold: 4, rightThreshold: 9, bottomThreshold: 9 },
    ),
    gridSymbol: 'eLTRB4499',
    renderer: renderAbsorberBody('Each', 7, true),
    inputs: {
      left: 4,
      top: 4,
      right: 9,
      bottom: 9,
    },
    anyInputSuffices: false,
    complexity: 'special',
    custom: true,
  },
  {
    id: 'customSidesLR34',
    displayName: tr('Cracked Cauldron'),
    description: tr(
      "A damaged Cauldron inscription that accepts energy through it's damaged channels. The left channel awakens at {leftThreshold} qi and right channel at {rightThreshold}.",
      { leftThreshold: 3, rightThreshold: 4 },
    ),
    gridSymbol: 'eLR34',
    renderer: renderAbsorberBody('Each', 5, true),
    inputs: {
      left: 3,
      right: 4,
    },
    anyInputSuffices: false,
    complexity: 'special',
    custom: true,
  },
  {
    id: 'customSidesTB78',
    displayName: tr('Cracked Lightning'),
    description: tr(
      "A damaged Lightning inscription that accepts energy through it's damaged channels. The top channel awakens at {topThreshold} qi and the bottom channel at {bottomThreshold}.",
      { topThreshold: 7, bottomThreshold: 8 },
    ),
    gridSymbol: 'eTB78',
    renderer: renderAbsorberBody('Each', 6, true),
    inputs: {
      top: 7,
      bottom: 8,
    },
    anyInputSuffices: false,
    complexity: 'special',
    custom: true,
  },
];

const absorbers: FormationNode[] = [...baseAbsorbers, ...eachSubsetAbsorbers];

// === Registry + indices ==================================================

export const formationNodes = Object.fromEntries(
  [...channelingNodes, ...absorbers, ...portalNodes].map((n) => [n.id, n]),
) as Record<FormationNodeId, FormationNode>;

// Reverse index: gridSymbol -> node. Built once at module load; throws on
// duplicate symbols so collisions surface immediately.
export const formationNodesByGridSymbol: Record<string, FormationNode> = (() => {
  const map: Record<string, FormationNode> = {};
  for (const node of Object.values(formationNodes)) {
    if (map[node.gridSymbol]) {
      throw new Error(
        `Duplicate formation gridSymbol '${node.gridSymbol}' (${map[node.gridSymbol].id} vs ${node.id})`,
      );
    }
    map[node.gridSymbol] = node;
  }
  return map;
})();

export const getFormationNode = (id: string): FormationNode | undefined => formationNodes[id];

export type FormationNodeRole = 'source' | 'node' | 'glyph' | 'blocker';

export const getNodeRole = (node: FormationNode): FormationNodeRole => {
  if (node.portal) return 'node';
  const hasOutput = !!node.output;
  const hasInputs = !!node.inputs;
  if (hasOutput && !hasInputs) return 'source';
  if (hasOutput && hasInputs) return 'node';
  if (hasInputs) return 'glyph';
  return 'blocker';
};

// === Pool display ordering ===============================================
//
// The bank shows a flat grid of nodes per role. Without a deliberate sort
// the entries appear in whatever order the puzzle author listed them, which
// reads as random. The comparator below uses a hand-curated order that
// groups channeling shards by their on-screen shape so the player can scan
// the bank predictably. Reorder `FORMATION_NODE_ORDER` to shuffle the bank
// by hand; the comparator signature and any external consumers stay the
// same.
//
// Shape categories (in display order):
//   1. Straight pass-through     (input bottom -> output top)
//   2. L-bend redirects          (input bottom -> output one side)
//   3. Forks                     (input bottom -> output up + one side)
//   4. Splitters                 (multi-way, no main upward continuation)
//   5. Corner merges             (input bottom + one side -> output top)
//   6. Opposite merges           (input two/three sides -> output top)
//   7. Cross / pivots            (perpendicular or diagonal routing)
//   8. Special                   (blocker)

// Hand-curated order of channeling shard ids. Within each shape group the
// related nodes sit adjacent (east/west mirror pairs, basic before advanced,
// etc.) so the bank reads as a deliberate visual catalog instead of a flat
// list. Edit this list to reshuffle the bank.
const FORMATION_NODE_ORDER: readonly (FormationChannelingNodeId | FormationBlockerId)[] = [
  // === 1. Straight pass-through (input bottom, output top) ===
  'addOne',          // Empowering Sigil (+1)
  'addTwo',          // Greater Empowering Sigil (+2)
  'multiplyForward', // Meridian Vein (x2)
  'flatForward',     // Tempering Sigil (flat 3)
  'flatForwardHigh', // Apex Sigil (flat 9)

  // === 2. L-bend redirects (input bottom, output one side) ===
  'turnRight',           // Eastward Bend
  'turnLeft',            // Westward Bend
  'enhanceRight',        // Eastward Surge (+1)
  'enhanceLeft',         // Westward Surge (+1)
  'enhanceExcessRight',  // Spillover Crucible (East)
  'enhanceExcessLeft',   // Spillover Crucible (West)

  // === 3. Forks (input bottom, output up + one side) ===
  'forkRight',           // Eastward Fork (0.5/0.5)
  'forkLeft',            // Westward Fork (0.5/0.5)
  'forkAsymmetricRight', // Slanting Vein East (0.7/0.3)
  'forkAsymmetricLeft',  // Slanting Vein West (0.7/0.3)

  // === 4. Splitters (multi-way, no main upward continuation) ===
  'splitTwo',       // Branching Vein (up-left + up-right, 0.5/0.5)
  'splitTwoFull',   // Prism Branch (left + right, full 1/1)
  'splitThree',     // Lotus Dispersal (3-way fan)
  'flatSplit',      // Levelling Yoke (left + right, flat 2/2)

  // === 5. Corner merges (input bottom + one side, output top) ===
  'mergeCornerRight',  // Eastern Confluence
  'mergeCornerLeft',   // Western Confluence

  // === 6. Opposite merges (input two/three opposite sides, output top) ===
  'mergeOpposite',  // Twin Confluence (L+R)
  'mergeThree',     // Triune Convergence (L+R+B)
  'mergeTo5',       // Crucible of Confluence (L+R with add)

  // === 7. Cross / pivots (perpendicular or diagonal routing) ===
  'pivotHalve',     // Pivoting Confluence (B+R -> T+L, diagonal)
  'crossHalve',     // Forked Spindle (L+R -> T+B)
  'crossEnhance',   // Forged Confluence (L+R -> T+B with add)

  // === 8. Special ===
  'blocker',        // Warding Stone
];

const FORMATION_NODE_INDEX: Map<string, number> = new Map(
  FORMATION_NODE_ORDER.map((id, i) => [id, i]),
);

const ROLE_ORDER: Record<FormationNodeRole, number> = {
  source: 0,
  node: 1,
  blocker: 2,
  glyph: 3,
};

const ABSORBER_MODE_RANK: Record<FormationAbsorberMode, number> = {
  All: 0,
  One: 1,
  Each: 2,
};

// Returns [modeRank, threshold] for a glyph. Standard absorbers carry their
// mode/threshold in the id; custom glyphs sort after them by id.
const glyphSortKey = (node: FormationNode): [number, number, string] => {
  for (const mode of ['All', 'One', 'Each'] as FormationAbsorberMode[]) {
    const prefix = `absorber${mode}`;
    if (node.id.startsWith(prefix)) {
      const threshold = Number(node.id.slice(prefix.length));
      return [ABSORBER_MODE_RANK[mode], Number.isFinite(threshold) ? threshold : 0, node.id];
    }
  }
  return [ABSORBER_MODE_RANK.Each + 1, 0, node.id];
};

const sourcePower = (id: string): number => {
  const power = Number(id.slice('source'.length));
  return Number.isFinite(power) ? power : 0;
};

export const compareFormationNodes = (a: FormationNode, b: FormationNode): number => {
  const roleA = getNodeRole(a);
  const roleB = getNodeRole(b);
  if (roleA !== roleB) return ROLE_ORDER[roleA] - ROLE_ORDER[roleB];
  if (roleA === 'source') return sourcePower(a.id) - sourcePower(b.id);
  if (roleA === 'glyph') {
    const [ma, ta, ia] = glyphSortKey(a);
    const [mb, tb, ib] = glyphSortKey(b);
    if (ma !== mb) return ma - mb;
    if (ta !== tb) return ta - tb;
    return ia.localeCompare(ib);
  }
  if (a.portal && b.portal) {
    const channelOrder = (a.portal.channel ?? 0) - (b.portal.channel ?? 0);
    if (channelOrder !== 0) return channelOrder;
    if (a.portal.type !== b.portal.type) return a.portal.type === 'entrance' ? -1 : 1;
    return a.id.localeCompare(b.id);
  }
  if (a.portal || b.portal) return a.portal ? 1 : -1;
  // Channeling shards (and the blocker): hand-curated order from
  // FORMATION_NODE_ORDER. Unknown ids fall through to the end so newly
  // added nodes still surface in the bank without crashing.
  const ia = FORMATION_NODE_INDEX.get(a.id) ?? Number.MAX_SAFE_INTEGER;
  const ib = FORMATION_NODE_INDEX.get(b.id) ?? Number.MAX_SAFE_INTEGER;
  if (ia !== ib) return ia - ib;
  return a.id.localeCompare(b.id);
};
