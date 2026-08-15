import prisma from "../config/prisma";
import { AppError } from "../types/app-error";

export async function createLearnedRoute(
  userId: number,
  homeId: number
) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const home = await prisma.home.findUnique({
    where: {
      id: homeId,
    },
  });

  if (!home || home.userId !== userId) {
    throw new AppError("Home not found", 404);
  }

  const route = await prisma.learnedRoute.create({
    data: {
      userId,
      homeId,
    },
  });

  return route;
}
