import prisma from "../config/prisma";

export async function registerUser(name: string, email: string) {
  const user = await prisma.user.create({
    data: {
      name,
      email,
    },
  });

  return user;
}