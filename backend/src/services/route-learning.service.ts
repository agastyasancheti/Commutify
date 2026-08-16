import prisma from "../config/prisma";
import { AppError } from "../types/app-error";
import {
  calculateRouteSimilarity,
  sampleRoute,
} from "../utils/route-similarity";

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