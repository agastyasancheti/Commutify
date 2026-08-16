import prisma from "../config/prisma";
import { AppError } from "../types/app-error";
import { calculateRouteSimilarity } from "../utils/route-similarity";

export async function compareTrips(
  userId: number,
  tripIdA: number,
  tripIdB: number
) {
  const trips = await prisma.trip.findMany({
    where: {
      id: {
        in: [tripIdA, tripIdB],
      },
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

  if (trips.length !== 2) {
    throw new AppError("One or both trips not found", 404);
  }

  const tripA = trips.find((trip) => trip.id === tripIdA);
  const tripB = trips.find((trip) => trip.id === tripIdB);

  if (!tripA || !tripB) {
    throw new AppError("One or both trips not found", 404);
  }

  const similarity = calculateRouteSimilarity(
    tripA.locations,
    tripB.locations
  );

  return {
    tripA: tripA.id,
    tripB: tripB.id,
    similarity,
    percentage: `${(similarity * 100).toFixed(2)}%`,
  };
}