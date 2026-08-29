import prisma from "../config/prisma";
import { AppError } from "../types/app-error";
import { getOrCreateTrip } from "./trip.service";

export async function createLocation(
  userId: number,
  latitude: number,
  longitude: number,
  speed: number,
  timestamp?: Date
) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (speed <= 10) {
    return {
      stored: false,
      reason: "Speed below movement threshold",
    };
  }

const locationTime = timestamp ?? new Date();

const trip = await getOrCreateTrip(userId, locationTime);

  const location = await prisma.locationHistory.create({
    data: {
      userId,
      tripId: trip.id,
      latitude,
      longitude,
      speed,
      timestamp: locationTime,
    },
  });

  return {
    stored: true,
    location,
  };
}

export async function getLatestLocation(userId: number) {
  const location = await prisma.locationHistory.findFirst({
    where: {
      userId,
    },
    orderBy: {
      timestamp: "desc",
    },
    select: {
      latitude: true,
      longitude: true,
      speed: true,
      timestamp: true,
    },
  });

  if (!location) {
    throw new AppError("No location history found", 404);
  }

  return location;
}