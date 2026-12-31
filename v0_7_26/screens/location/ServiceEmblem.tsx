import { buildingTypeIcon } from '../../data/locations/buildingTypeIcon';
import type { BuildingType } from '../../types/location';

export function ServiceEmblem({ kind }: { kind: BuildingType }) {
  return (
    <img
      src={buildingTypeIcon[kind]}
      alt=""
      aria-hidden="true"
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        display: 'block',
        pointerEvents: 'none',
      }}
    />
  );
}
