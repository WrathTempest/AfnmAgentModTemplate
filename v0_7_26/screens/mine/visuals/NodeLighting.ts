import type { MineTheme, SceneNode } from './VisualTypes';

interface NodeLighting {
  role: 'source' | 'reflector' | 'spent' | 'none';
  power: number;
  radius: number;
  reflection: number;
  color?: { r: number; g: number; b: number };
}
const spent: NodeLighting = { role: 'spent', power: 0, radius: 0, reflection: 0 };
const none: NodeLighting = { role: 'none', power: 0, radius: 0, reflection: 0 };
const seam: NodeLighting = { role: 'reflector', power: 0, radius: 100, reflection: 0.19 };
const deposit: NodeLighting = { role: 'reflector', power: 0, radius: 70, reflection: 0.13 };
const stone: Record<MineTheme, NodeLighting> = {
  yinying: {
    role: 'source',
    power: 0.22,
    radius: 190,
    reflection: 0.1,
    color: { r: 0.76, g: 0.68, b: 0.44 },
  },
  yumai: {
    role: 'source',
    power: 0.2,
    radius: 190,
    reflection: 0.1,
    color: { r: 0.6, g: 0.77, b: 0.48 },
  },
};
const qi: Record<MineTheme, NodeLighting> = {
  yinying: {
    role: 'source',
    power: 0.28,
    radius: 250,
    reflection: 0.1,
    color: { r: 0.38, g: 0.66, b: 0.77 },
  },
  yumai: {
    role: 'source',
    power: 0.26,
    radius: 250,
    reflection: 0.1,
    color: { r: 0.44, g: 0.78, b: 0.65 },
  },
};
/** Only canonical game sources emit. Ordinary deposits and veins receive existing light. */
export function nodeLighting(node: SceneNode, theme: MineTheme): NodeLighting {
  if (node.signal) return none;
  const vein = node.kind === 'vein';
  const source =
    node.kind === 'spiritStone' ||
    node.name === (theme === 'yumai' ? 'Bloom-Touched Qi Pool' : 'Unrefined Qi Pool');
  const mineral = vein || node.kind === 'ore';
  if (node.reached && !vein && (source || mineral)) return spent;
  if (source) return node.kind === 'spiritStone' ? stone[theme] : qi[theme];
  if (mineral) return vein ? seam : deposit;
  return none;
}
