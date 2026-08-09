import type { Request, Response } from "express";

import { registerUser } from "../services/user.service";

export async function createUser(
  request: Request,
  response: Response
): Promise<void> {
  const { name, email } = request.body;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    name.trim() === "" ||
    email.trim() === ""
  ) {
    response.status(400).json({
      message: "Name and email are required",
    });

    return;
  }

  if (
    !email.includes("@") ||
    !email.includes(".")
  ) {
    response.status(400).json({
      message: "Invalid email format",
    });

    return;
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  const user = await registerUser(cleanName, cleanEmail);

  response.status(201).json(user);
}