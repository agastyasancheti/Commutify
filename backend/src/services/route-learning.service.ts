import prisma from "../config/prisma";
import { AppError } from "../types/app-error";
import { calculateRouteSimilarity } from "../utils/route-similarity";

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