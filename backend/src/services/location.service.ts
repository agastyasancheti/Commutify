import prisma from "../config/prisma";
import { AppError } from "../types/app-error";
import { calculateDistanceKm } from "../utils/distance";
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
  
  const home = await prisma.home.findUnique({
  where: {
    userId,
  },
});

  if (!home) {
    throw new AppError("Home not found", 404);
    }
    
    const distanceFromHome = calculateDistanceKm(
  latitude,
  longitude,
  home.latitude,
  home.longitude
);

if (distanceFromHome > 1) {
  return {
    stored: false,
    reason: "Location is outside the home radius",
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