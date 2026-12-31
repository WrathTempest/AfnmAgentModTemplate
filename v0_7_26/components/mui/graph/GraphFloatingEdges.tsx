// this helper function returns the intersection point

import { HistoryToggleOff } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { useCallback } from 'react';
import {
  EdgeLabelRenderer,
  getBezierPath,
  useStore,
  Node,
  EdgeProps,
  ConnectionLineComponentProps,
} from 'reactflow';
import { getEdgeParams, getMapWaypoints, catMullRomSpline } from './mapEdgeGeometry';
import { getMapRoutePoints } from './mapRoute';

function getDestinationLabelPosition(
  sourceNode: Node,
  targetNode: Node,
  source: { x: number; y: number },
  target: { x: number; y: number },
  id: string,
  waypoints: { x: number; y: number }[],
  destinationIsTarget: boolean,
): { x: number; y: number } {
  const destinationNode = destinationIsTarget ? targetNode : sourceNode;
  const routePoints = getMapRoutePoints(source, target, id, waypoints);
  const destination = destinationIsTarget ? target : source;
  const nodePosition = destinationNode.positionAbsolute;
  const nodeWidth = destinationNode.width ?? 0;
  const nodeHeight = destinationNode.height ?? nodeWidth;
  if (!nodePosition || nodeWidth === 0 || nodeHeight === 0) return destination;

  const locationName =
    destinationNode.data.location?.displayName ?? destinationNode.data.location?.name;
  const nameWidth =
    typeof locationName === 'string' ? Math.max(90, locationName.length * 14 + 30) : 140;
  let labelLeft = nodePosition.x + nodeWidth / 2 - nameWidth / 2;
  let labelRight = nodePosition.x + nodeWidth / 2 + nameWidth / 2;
  let labelTop = nodePosition.y + nodeHeight + 20;
  let labelBottom = labelTop + 38;
  const renderedNode = Array.from(document.querySelectorAll<HTMLElement>('.react-flow__node')).find(
    (element) => element.dataset.id === destinationNode.id,
  );
  const renderedLabel = renderedNode?.querySelector<HTMLElement>('#locationName');
  const renderedNodeBounds = renderedNode?.getBoundingClientRect();
  const renderedLabelBounds = renderedLabel?.getBoundingClientRect();
  if (renderedNodeBounds && renderedLabelBounds && nodeWidth > 0 && nodeHeight > 0) {
    const scaleX = renderedNodeBounds.width / nodeWidth;
    const scaleY = renderedNodeBounds.height / nodeHeight;
    if (scaleX > 0 && scaleY > 0) {
      labelLeft = nodePosition.x + (renderedLabelBounds.left - renderedNodeBounds.left) / scaleX;
      labelRight = nodePosition.x + (renderedLabelBounds.right - renderedNodeBounds.left) / scaleX;
      labelTop = nodePosition.y + (renderedLabelBounds.top - renderedNodeBounds.top) / scaleY;
      labelBottom = nodePosition.y + (renderedLabelBounds.bottom - renderedNodeBounds.top) / scaleY;
    }
  }
  labelLeft -= 26;
  labelRight += 26;
  labelTop -= 26;
  labelBottom += 26;
  const isClearOfLabel = (point: { x: number; y: number }): boolean =>
    point.x < labelLeft || point.x > labelRight || point.y < labelTop || point.y > labelBottom;

  const segmentCount = routePoints.length - 1;
  const segmentOrder = destinationIsTarget
    ? Array.from({ length: segmentCount }, (_, index) => segmentCount - 1 - index)
    : Array.from({ length: segmentCount }, (_, index) => index);
  let furthestPoint = destination;
  for (const segmentIndex of segmentOrder) {
    const start = routePoints[segmentIndex];
    const end = routePoints[segmentIndex + 1];
    for (let step = 1; step <= 12; step += 1) {
      const progress = step / 12;
      const point = destinationIsTarget
        ? {
            x: end.x + (start.x - end.x) * progress,
            y: end.y + (start.y - end.y) * progress,
          }
        : {
            x: start.x + (end.x - start.x) * progress,
            y: start.y + (end.y - start.y) * progress,
          };
      furthestPoint = point;
      if (isClearOfLabel(point)) return point;
    }
  }
  return furthestPoint;
}

export function MapFloatingEdgeLabel(props: EdgeProps) {
  return <MapFloatingEdge {...props} renderStroke={false} />;
}

export function MapFloatingEdge({
  id,
  source,
  target,
  label,
  data,
  renderStroke = true,
}: EdgeProps & { renderStroke?: boolean }) {
  const sourceNode = useStore(useCallback((store) => store.nodeInternals.get(source), [source]));
  const targetNode = useStore(useCallback((store) => store.nodeInternals.get(target), [target]));

  // Scale the badge width with the label's digit count so multi-digit
  // travel distances stay inside the circular background.
  const labelText = label === undefined || label === null ? '' : String(label);
  const labelDigits = Math.max(labelText.length, 1);
  const badgeWidth = `${50 + (labelDigits - 1) * 30}px`;

  if (!sourceNode || !targetNode) {
    return null;
  }

  const waypoints = getMapWaypoints(data);
  const { sx, sy, tx, ty, s: _s, t: _t } = getEdgeParams(sourceNode, targetNode, waypoints);
  const isConnected = sourceNode.data.isCurrent || targetNode.data.isCurrent;

  // Flow away from the current location. CSS shares one style update per frame,
  // instead of SVG SMIL forcing repeated updates for every connected route.
  const animationDirection = targetNode.data.isCurrent ? 'reverse' : 'normal';

  const connectedStroke = '#f6cf62';
  const unconnectedStroke = '#d6b263';
  const routeOutline = 'rgba(49, 32, 18, 0.9)';
  const routeDash = isConnected ? '22 20' : '18 20';

  const pathData = renderStroke
    ? catMullRomSpline({ x: sx, y: sy }, { x: tx, y: ty }, id, waypoints)
    : undefined;
  // Only connected routes render a distance badge. Measuring hidden badges on
  // every other edge forces layout while React Flow mounts visible routes.
  const destinationLabelPosition = isConnected
    ? getDestinationLabelPosition(
        sourceNode,
        targetNode,
        { x: sx, y: sy },
        { x: tx, y: ty },
        id,
        waypoints,
        Boolean(sourceNode.data.isCurrent),
      )
    : { x: 0, y: 0 };

  return (
    <>
      {/* Use the outline stroke for contrast. Per-path shadow filters are
          rasterized again whenever the route dashes animate. */}
      {renderStroke && (
        <>
          <path
            aria-hidden="true"
            className={isConnected ? 'map-route-flow' : undefined}
            style={isConnected ? { animationDirection } : undefined}
            d={pathData}
            stroke={routeOutline}
            strokeWidth={isConnected ? 13 : 11}
            strokeDasharray={routeDash}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            pointerEvents="none"
          />
          <path
            aria-hidden="true"
            className={isConnected ? 'map-route-flow' : undefined}
            style={isConnected ? { animationDirection } : undefined}
            id={id}
            d={pathData}
            stroke={isConnected ? connectedStroke : unconnectedStroke}
            strokeWidth={isConnected ? 8 : 6}
            strokeDasharray={routeDash}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            pointerEvents="none"
          />
        </>
      )}
      {sourceNode.data.isCurrent && (
        <EdgeLabelRenderer>
          <Box
            aria-hidden="true"
            style={{
              width: badgeWidth,
              left: destinationLabelPosition.x,
              top: destinationLabelPosition.y,
            }}
            sx={[
              {
                position: 'absolute',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              },
              (theme) => ({
                color: theme.palette.mode === 'dark' ? '#f4e4bc' : 'rgba(255, 239, 180, 1)',
                background:
                  theme.palette.mode === 'dark' ? 'rgba(139, 69, 19, 0.9)' : 'rgb(75,75,75)',
                height: '50px',
                borderRadius: '50%',
                transform: 'translate3d(-50%, -50%, 0)',
                border:
                  theme.palette.mode === 'dark' ? '2px solid rgba(212, 175, 55, 0.6)' : 'none',
              }),
            ]}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mb: '-5px',
                mr: '-2px',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '200%',
                  }}
                >
                  {label}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  mt: '-5px',
                }}
              >
                <HistoryToggleOff />
              </Box>
            </Box>
          </Box>
        </EdgeLabelRenderer>
      )}
      {targetNode.data.isCurrent && (
        <EdgeLabelRenderer>
          <Box
            aria-hidden="true"
            style={{
              width: badgeWidth,
              left: destinationLabelPosition.x,
              top: destinationLabelPosition.y,
            }}
            sx={[
              {
                position: 'absolute',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              },
              (theme) => ({
                background:
                  theme.palette.mode === 'dark' ? 'rgba(139, 69, 19, 0.9)' : 'rgb(75,75,75)',
                height: '50px',
                borderRadius: '50%',
                color: theme.palette.mode === 'dark' ? '#f4e4bc' : 'rgba(255, 239, 180, 1)',
                transform: 'translate3d(-50%, -50%, 0)',
                border:
                  theme.palette.mode === 'dark' ? '2px solid rgba(212, 175, 55, 0.6)' : 'none',
              }),
            ]}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mb: '-5px',
                mr: '-2px',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '200%',
                  }}
                >
                  {label}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  mt: '-5px',
                }}
              >
                <HistoryToggleOff />
              </Box>
            </Box>
          </Box>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export function ExpeditionFloatingEdge({ id, source, target, data }: EdgeProps) {
  const sourceNode = useStore(useCallback((store) => store.nodeInternals.get(source), [source]));
  const targetNode = useStore(useCallback((store) => store.nodeInternals.get(target), [target]));

  if (!sourceNode || !targetNode) {
    return null;
  }

  const { sx, sy, tx, ty } = getEdgeParams(sourceNode, targetNode);
  const pathData = catMullRomSpline({ x: sx, y: sy }, { x: tx, y: ty }, id);
  const dx = tx - sx;
  const dy = ty - sy;
  const pathGradientId = `${id}-path-fade-gradient`;
  const glowGradientId = `${id}-glow-fade-gradient`;
  const startPulseGradientId = `${id}-start-pulse-gradient`;
  const endPulseGradientId = `${id}-end-pulse-gradient`;

  return (
    <>
      <defs>
        <linearGradient
          id={pathGradientId}
          gradientUnits="userSpaceOnUse"
          x1={sx}
          y1={sy}
          x2={tx}
          y2={ty}
        >
          <stop offset="0%" stopColor={'white'} stopOpacity={0} />
          <stop offset="12%" stopColor={'white'} stopOpacity={1} />
          <stop offset="88%" stopColor={'white'} stopOpacity={1} />
          <stop offset="100%" stopColor={'white'} stopOpacity={0} />
        </linearGradient>
        <linearGradient
          id={glowGradientId}
          gradientUnits="userSpaceOnUse"
          x1={sx}
          y1={sy}
          x2={tx}
          y2={ty}
        >
          <stop offset="0%" stopColor={data.color} stopOpacity={0} />
          <stop offset="12%" stopColor={data.color} stopOpacity={1} />
          <stop offset="88%" stopColor={data.color} stopOpacity={1} />
          <stop offset="100%" stopColor={data.color} stopOpacity={0} />
        </linearGradient>
        <linearGradient
          id={startPulseGradientId}
          gradientUnits="userSpaceOnUse"
          x1={sx}
          y1={sy}
          x2={tx}
          y2={ty}
        >
          <stop offset="0%" stopColor={data.color} stopOpacity={0} />
          <stop offset="5%" stopColor={data.color} stopOpacity={0.85} />
          <stop offset="14%" stopColor={data.color} stopOpacity={0.65} />
          <stop offset="20%" stopColor={data.color} stopOpacity={0} />
          <animateTransform
            attributeName="gradientTransform"
            type="translate"
            from="0 0"
            to={`${dx / 2} ${dy / 2}`}
            dur="3.2s"
            repeatCount="indefinite"
          />
        </linearGradient>
        <linearGradient
          id={endPulseGradientId}
          gradientUnits="userSpaceOnUse"
          x1={sx}
          y1={sy}
          x2={tx}
          y2={ty}
        >
          <stop offset="80%" stopColor={data.color} stopOpacity={0} />
          <stop offset="86%" stopColor={data.color} stopOpacity={0.65} />
          <stop offset="95%" stopColor={data.color} stopOpacity={0.85} />
          <stop offset="100%" stopColor={data.color} stopOpacity={0} />
          <animateTransform
            attributeName="gradientTransform"
            type="translate"
            from="0 0"
            to={`${-dx / 2} ${-dy / 2}`}
            dur="3.2s"
            repeatCount="indefinite"
          />
        </linearGradient>
      </defs>
      <path
        aria-hidden="true"
        id={id}
        d={pathData}
        stroke={`url(#${glowGradientId})`}
        strokeWidth={15}
        fill="none"
        filter={'drop-shadow(0px 2px 4px rgba(0,0,0,0.8)) blur(3px) saturate(150%)'}
      ></path>
      <path
        aria-hidden="true"
        id={id}
        d={pathData}
        stroke={`url(#${pathGradientId})`}
        strokeWidth={7}
        fill="none"
        opacity={0.7}
        filter={'drop-shadow(0px 2px 4px rgba(0,0,0,0.8)) blur(2px)'}
      ></path>
      <path
        aria-hidden="true"
        d={pathData}
        stroke={`url(#${startPulseGradientId})`}
        strokeWidth={10}
        strokeLinecap="round"
        fill="none"
        filter={'blur(1px) saturate(110%)'}
      >
        <animate
          attributeName="opacity"
          values="0;1;1;0"
          keyTimes="0;0.08;0.82;1"
          dur="3.2s"
          repeatCount="indefinite"
        />
      </path>
      <path
        aria-hidden="true"
        d={pathData}
        stroke={`url(#${endPulseGradientId})`}
        strokeWidth={10}
        strokeLinecap="round"
        fill="none"
        filter={'blur(1px) saturate(110%)'}
      >
        <animate
          attributeName="opacity"
          values="0;1;1;0"
          keyTimes="0;0.08;0.82;1"
          dur="3.2s"
          repeatCount="indefinite"
        />
      </path>
    </>
  );
}

export function FloatingConnectionLine({
  toX,
  toY,
  fromPosition,
  toPosition,
  fromNode,
}: ConnectionLineComponentProps) {
  if (!fromNode) {
    return null;
  }

  const targetNode = {
    id: 'connection-target',
    width: 1,
    height: 1,
    position: { x: toX, y: toY },
    positionAbsolute: { x: toX, y: toY },
    data: { isCurrent: false },
  } as Node;

  const { sx, sy } = getEdgeParams(fromNode as Node, targetNode);
  const [edgePath] = getBezierPath({
    sourceX: sx,
    sourceY: sy,
    sourcePosition: fromPosition,
    targetPosition: toPosition,
    targetX: toX,
    targetY: toY,
  });

  return (
    <g>
      <path fill="none" stroke="#222" strokeWidth={1.5} className="animated" d={edgePath} />
      <circle cx={toX} cy={toY} fill="#fff" r={3} stroke="#222" strokeWidth={1.5} />
    </g>
  );
}
