import prisma from "../config/prisma";
import { AppError } from "../types/app-error";

export async function createLocation(
  userId: number,
  latitude: number,
  longitude: number,
  speed: number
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

  const location = await prisma.locationHistory.create({
    data: {
      userId,
      latitude,
      longitude,
      speed,
    },
  });

  return {
    stored: true,
    location,
  };
}