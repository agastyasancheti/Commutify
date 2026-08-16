import { calculateDistanceKm } from "./distance";

const MATCH_DISTANCE_KM = 0.05; // 50 meters
const SAMPLE_INTERVAL_KM = 0.01; // 10 meters

type RoutePoint = {
  latitude: number;
  longitude: number;
};

function calculateCumulativeDistances(
  route: RoutePoint[]
): number[] {
  const distances = [0];

  for (let i = 1; i < route.length; i++) {
    const segmentDistance = calculateDistanceKm(
      route[i - 1].latitude,
      route[i - 1].longitude,
      route[i].latitude,
      route[i].longitude
    );

    distances.push(
      distances[i - 1] + segmentDistance
    );
  }

  return distances;
}

function interpolatePoint(
  pointA: RoutePoint,
  pointB: RoutePoint,
  ratio: number
): RoutePoint {
  return {
    latitude:
      pointA.latitude +
      (pointB.latitude - pointA.latitude) * ratio,

    longitude:
      pointA.longitude +
      (pointB.longitude - pointA.longitude) * ratio,
  };
}

export function sampleRoute(
  route: RoutePoint[]
): RoutePoint[] {
  if (route.length === 0) {
    return [];
  }

  if (route.length === 1) {
    return [route[0]];
  }

  const cumulativeDistances =
    calculateCumulativeDistances(route);

  const totalDistance =
    cumulativeDistances[cumulativeDistances.length - 1];

  const sampledPoints: RoutePoint[] = [];

  for (
    let targetDistance = 0;
    targetDistance <= totalDistance;
    targetDistance += SAMPLE_INTERVAL_KM
  ) {
    let segmentIndex = 0;

    while (
      segmentIndex < cumulativeDistances.length - 1 &&
      cumulativeDistances[segmentIndex + 1] <
        targetDistance
    ) {
      segmentIndex++;
    }

    const startDistance =
      cumulativeDistances[segmentIndex];

    const endDistance =
      cumulativeDistances[segmentIndex + 1];

    const segmentLength =
      endDistance - startDistance;

    if (segmentLength === 0) {
      sampledPoints.push(route[segmentIndex]);
      continue;
    }

    const ratio =
      (targetDistance - startDistance) /
      segmentLength;

    sampledPoints.push(
      interpolatePoint(
        route[segmentIndex],
        route[segmentIndex + 1],
        Math.max(0, Math.min(1, ratio))
      )
    );
  }

  return sampledPoints;
}

export function calculateRouteSimilarity(
  routeA: RoutePoint[],
  routeB: RoutePoint[]
): number {
  if (routeA.length === 0 || routeB.length === 0) {
    return 0;
  }

  const sampledRouteA = sampleRoute(routeA);
  const sampledRouteB = sampleRoute(routeB);

  const matchedRouteBPoints = new Set<number>();

  let matchedPoints = 0;

  for (const pointA of sampledRouteA) {
    let bestMatchIndex = -1;
    let bestDistance = MATCH_DISTANCE_KM;

    for (let i = 0; i < sampledRouteB.length; i++) {
      if (matchedRouteBPoints.has(i)) {
        continue;
      }

      const pointB = sampledRouteB[i];

      const distance = calculateDistanceKm(
        pointA.latitude,
        pointA.longitude,
        pointB.latitude,
        pointB.longitude
      );

      if (distance <= bestDistance) {
        bestDistance = distance;
        bestMatchIndex = i;
      }
    }

    if (bestMatchIndex !== -1) {
      matchedRouteBPoints.add(bestMatchIndex);
      matchedPoints++;
    }
  }

  return (
    matchedPoints /
    Math.max(
      sampledRouteA.length,
      sampledRouteB.length
    )
  );
}