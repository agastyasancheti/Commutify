import prisma from "../config/prisma";
import { AppError } from "../types/app-error";
import {
  calculateRouteSimilarity,
  sampleRoute,
} from "../utils/route-similarity";
import { calculateDistanceKm } from "../utils/distance";

const LEARNED_ROUTE_THRESHOLD = 0.8;

export async function findBestMatchingTrip(
  userId: number,
  tripId: number
) {
  const currentTrip = await prisma.trip.findFirst({
    where: {
      id: tripId,
      userId,
    },
    include: {
      locations: {
        orderBy: {
          timestamp: "asc",
        },
        select: {
          latitude: true,
          longitude: true,
        },
      },
    },
  });

  if (!currentTrip) {
    throw new AppError("Trip not found", 404);
  }

  const previousTrips = await prisma.trip.findMany({
    where: {
      userId,
      id: {
        not: tripId,
      },
    },
    include: {
      locations: {
        orderBy: {
          timestamp: "asc",
        },
        select: {
          latitude: true,
          longitude: true,
        },
      },
    },
  });

  let bestTripId: number | null = null;
  let bestSimilarity = 0;

  for (const trip of previousTrips) {
    if (trip.locations.length === 0) {
      continue;
    }

    const similarity = calculateRouteSimilarity(
      currentTrip.locations,
      trip.locations
    );

    if (similarity > bestSimilarity) {
      bestSimilarity = similarity;
      bestTripId = trip.id;
    }
  }

  return {
    tripId,
    bestMatchTripId: bestTripId,
    similarity: bestSimilarity,
    percentage: `${(bestSimilarity * 100).toFixed(2)}%`,
  };
}

export async function learnRouteFromTrip(
  userId: number,
  tripId: number
) {
  const trip = await prisma.trip.findFirst({
    where: {
      id: tripId,
      userId,
    },
    include: {
      locations: {
        orderBy: {
          timestamp: "asc",
        },
        select: {
          latitude: true,
          longitude: true,
        },
      },
    },
  });

  if (!trip) {
    throw new AppError("Trip not found", 404);
  }

  if (trip.locations.length < 2) {
    throw new AppError(
      "Trip does not contain enough location points",
      400
    );
  }

  const learnedRoutes = await prisma.learnedRoute.findMany({
    where: {
      userId,
    },
    include: {
      points: {
        orderBy: {
          sequence: "asc",
        },
        select: {
          latitude: true,
          longitude: true,
          sequence: true
        },
      },
    },
  });

  let bestRoute:
    (typeof learnedRoutes)[number] | null = null;

  let bestSimilarity = 0;

  for (const route of learnedRoutes) {
    if (route.points.length === 0) {
      continue;
    }

    const similarity = calculateRouteSimilarity(
      trip.locations,
      route.points
    );

    if (similarity > bestSimilarity) {
      bestSimilarity = similarity;
      bestRoute = route;
    }
  }

  if (
    bestRoute &&
    bestSimilarity >= LEARNED_ROUTE_THRESHOLD
  ) {
    await prisma.learnedRoute.update({
      where: {
        id: bestRoute.id,
      },
      data: {
        frequency: {
          increment: 1,
        },
        lastUsedAt: new Date(),
      },
    });

    return {
      action: "updated",
      learnedRouteId: bestRoute.id,
      similarity: bestSimilarity,
      percentage: `${(bestSimilarity * 100).toFixed(2)}%`,
    };
  }

  const sampledRoute = sampleRoute(trip.locations);

  const learnedRoute = await prisma.learnedRoute.create({
    data: {
      userId,
      points: {
        create: sampledRoute.map((point, index) => ({
          latitude: point.latitude,
          longitude: point.longitude,
          sequence: index,
        })),
      },
    },
    include: {
      points: {
        orderBy: {
          sequence: "asc",
        },
      },
    },
  });

  return {
    action: "created",
    learnedRouteId: learnedRoute.id,
    similarity: bestSimilarity,
    percentage: `${(bestSimilarity * 100).toFixed(2)}%`,
  };
}

export async function findBestMatchingLearnedRoute(
  userId: number,
  tripId: number,
  pointsToUse?: number,
  currentLocation?: {
    latitude: number;
    longitude: number;
    speed: number;
  }
) {
  const currentTrip = await prisma.trip.findFirst({
    where: {
      id: tripId,
      userId,
    },
    include: {
      locations: {
        orderBy: {
          timestamp: "asc",
        },
        select: {
          latitude: true,
          longitude: true,
        },
      },
    },
  });
  
  if (!currentTrip) {
  throw new AppError("Trip not found", 404);
  }

const currentLocations = pointsToUse
  ? currentTrip.locations.slice(0, pointsToUse)
  : currentTrip.locations;


if (currentLocations.length < 2) {
  throw new AppError(
    "Trip does not contain enough location points",
    400
  );
}

  const learnedRoutes = await prisma.learnedRoute.findMany({
    where: {
      userId,
    },
    include: {
      points: {
        orderBy: {
          sequence: "asc",
        },
        select: {
          latitude: true,
          longitude: true,
        },
      },
    },
  });

  if (learnedRoutes.length === 0) {
    return {
      tripId,
      learnedRouteId: null,
      similarity: 0,
      percentage: "0.00%",
    };
  }

  let bestRouteId: number | null = null;
  let bestSimilarity = 0;
  let bestProgress = 0;

  for (const route of learnedRoutes) {
    if (route.points.length < 2) {
      continue;
    }

    const similarity = calculateRouteSimilarity(
  currentLocations,
  route.points
);

if (similarity > bestSimilarity) {
  bestSimilarity = similarity;
  bestRouteId = route.id;

  const progressLocation =
    currentLocation ??
    currentLocations[currentLocations.length - 1];

  bestProgress = calculateRouteProgress(
    progressLocation.latitude,
    progressLocation.longitude,
    route.points
  );
}
  }

  return {
  tripId,
  learnedRouteId: bestRouteId,
  similarity: bestSimilarity,
  percentage: `${(bestSimilarity * 100).toFixed(2)}%`,
  progress: bestProgress,
  progressPercentage: `${(bestProgress * 100).toFixed(2)}%`,
};
}

export function calculateRouteProgress(
  latitude: number,
  longitude: number,
  routePoints: {
    latitude: number;
    longitude: number;
  }[]
): number {
  if (routePoints.length < 2) {
    return 0;
  }

  let nearestIndex = 0;
  let nearestDistance = Infinity;

  for (let i = 0; i < routePoints.length; i++) {
    const distance = calculateDistanceKm(
      latitude,
      longitude,
      routePoints[i].latitude,
      routePoints[i].longitude
    );

    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = i;
    }
  }

  return nearestIndex / (routePoints.length - 1);
}