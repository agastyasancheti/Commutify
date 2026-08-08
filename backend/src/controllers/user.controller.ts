import type { Request, Response } from "express";

import { registerUser } from "../services/user.service";

export async function createUser(
  request: Request,
  response: Response
): Promise<void> {
  const { name, email } = request.body;

  const user = await registerUser(name, email);

  response.status(201).json(user);
}