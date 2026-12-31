import { heartbloodBlast } from './heartbloodBlast';
import { sanguineRestoration } from './sanguineRestoration';
import { heartbeatEcho } from './6/droplet/heartbeatEcho';
import { invocationOfGore } from './6/droplet/invocationOfGore';

export const spiritTechniques = [
  sanguineRestoration,
  heartbloodBlast,
  heartbeatEcho,
  invocationOfGore,
];
spiritTechniques.forEach((e) => {
  e.disableCrystalDrop = true;
});
