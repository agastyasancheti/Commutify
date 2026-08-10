import type { Request, Response } from "express";

import { createHome } from "../services/home.service";

export async function createUserHome(
  request: Request,
  response: Response
): Promise<void> {
  const { userId, latitude, longitude } = request.body;

  if (
  typeof userId !== "number" ||
  typeof latitude !== "number" ||
  typeof longitude !== "number"
) {
  response.status(400).json({
    message: "userId, latitude and longitude are required",
  });

  return;
}

if (latitude < -90 || latitude > 90) {
  response.status(400).json({
    message: "Invalid latitude",
  });

  return;
}

if (longitude < -180 || longitude > 180) {
  response.status(400).json({
    message: "Invalid longitude",
  });

  return;
}

  const home = await createHome(userId, latitude, longitude);

  response.status(201).json(home);
}