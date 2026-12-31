import type { FormationNode, FormationPortalColour } from '../../types/formation';
import { tr } from '../../util/translation';

const portalColours: { name: FormationPortalColour; colour: string }[] = [
  { name: 'Vermillion', colour: '#d96448' },
  { name: 'Azure', colour: '#56a9e0' },
  { name: 'Jade', colour: '#5caf79' },
  { name: 'Violet', colour: '#b48bdf' },
  { name: 'Golden', colour: '#dfb952' },
  { name: 'Silver', colour: '#c3cbd5' },
  { name: 'Obsidian', colour: '#827d92' },
  { name: 'Ember', colour: '#e89445' },
  { name: 'Teal', colour: '#4cb9ad' },
];

// Colours and numbered centres identify matching channels. The arrows distinguish
// entrances from exits even when colour is unavailable.
export const portalNodes: FormationNode[] = portalColours.flatMap(({ name, colour }, channel): FormationNode[] => [
  {
    id: `portalEntrance${name}`,
    displayName: tr('{colour} Portal Entrance', { colour: name }),
    description: tr('Receives qi from any side and sends it to matching {colour} exits. All entrances of this colour combine their power. Multiple exits divide that power equally.', { colour: name }),
    gridSymbol: `pi${channel + 1}`,
    portal: { type: 'entrance', channel },
    inputs: { top: 1, bottom: 1, left: 1, right: 1 },
    anyInputSuffices: true,
    complexity: 'special',
    renderer: (
      <g stroke={colour}>
        <circle cx={50} cy={50} r={25} />
        {[0, 90, 180, 270].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 50 50)`}>
            <path d="M50 8 V24 M42 16 L50 24 L58 16" />
          </g>
        ))}
        <text x={50} y={59} textAnchor="middle" fill={colour} stroke="none" fontSize={28} fontFamily="serif">{channel + 1}</text>
      </g>
    ),
  },
  {
    id: `portalExit${name}`,
    displayName: tr('{colour} Portal Exit', { colour: name }),
    description: tr('Emits the qi received by matching {colour} entrances in the arrow direction. Multiple exits of this colour divide the combined power equally.', { colour: name }),
    gridSymbol: `po${channel + 1}`,
    portal: { type: 'exit', channel },
    output: { mode: 'multiply', top: 1, left: 0, right: 0, bottom: 0 },
    complexity: 'special',
    renderer: (
      <g stroke={colour}>
        <circle cx={50} cy={56} r={25} />
        <path d="M50 32 V8 M40 18 L50 8 L60 18" />
        <text x={50} y={65} textAnchor="middle" fill={colour} stroke="none" fontSize={28} fontFamily="serif">{channel + 1}</text>
      </g>
    ),
  },
]);
