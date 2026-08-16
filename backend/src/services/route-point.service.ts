import prisma from "../config/prisma";
import { AppError } from "../types/app-error";

export async function addRoutePoint(
  userId: number,
  routeId: number,
  latitude: number,
  longitude: number,
  sequence: number
) {
  const route = await prisma.learnedRoute.findUnique({
    where: {
      id: routeId,
    },
  });

  if (!route || route.userId !== userId) {
    throw new AppError("Route not found", 404);
  }

  const point = await prisma.learnedRoutePoint.create({
    data: {
      learnedRouteId: routeId,
      latitude,
      longitude,
      sequence,
    },
  });

  return point;
}