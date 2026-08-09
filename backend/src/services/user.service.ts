import { Prisma } from "../generated/prisma/client";
import prisma from "../config/prisma";
import { AppError } from "../types/app-error";
export async function registerUser(name: string, email: string) {
  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
      },
    });

    return user;
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError("Email is already registered", 409);
    }

    throw error;
  }
}