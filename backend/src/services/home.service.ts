import prisma from "../config/prisma";
import { AppError } from "../types/app-error";

export async function createHome(
  userId: number,
  latitude: number,
  longitude: number
) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const existingHome = await prisma.home.findUnique({
    where: {
      userId,
    },
  });

  if (existingHome) {
    throw new AppError("Home already exists for this user", 409);
  }

  const home = await prisma.home.create({
    data: {
      userId,
      latitude,
      longitude,
    },
  });

  return home;
}