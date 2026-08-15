import prisma from "../config/prisma";

const TRIP_TIMEOUT_MINUTES = 15;

export async function getOrCreateTrip(
  userId: number,
  timestamp: Date
) {
  const latestTrip = await prisma.trip.findFirst({
    where: {
      userId,
    },
    orderBy: {
      startedAt: "desc",
    },
  });

  if (!latestTrip) {
    return prisma.trip.create({
      data: {
        userId,
        startedAt: timestamp,
      },
    });
  }

  const latestLocation = await prisma.locationHistory.findFirst({
    where: {
      userId,
    },
    orderBy: {
      timestamp: "desc",
    },
  });

  if (!latestLocation) {
    return latestTrip;
  }

  const elapsedMinutes =
    (timestamp.getTime() - latestLocation.timestamp.getTime()) /
    (1000 * 60);

  if (elapsedMinutes <= TRIP_TIMEOUT_MINUTES) {
    return latestTrip;
  }

  return prisma.trip.create({
    data: {
      userId,
      startedAt: timestamp,
    },
  });
}