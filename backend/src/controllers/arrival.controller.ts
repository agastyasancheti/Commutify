import type { Request, Response } from "express";
import { calculateDistanceToHome, checkApproachingHome } from "../services/arrival.service";

export async function getDistanceToHome(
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

  const result = await calculateDistanceToHome(
    userId,
    latitude,
    longitude
  );

  response.status(200).json(result);
}

export async function checkArrival(
  request: Request,
  response: Response
): Promise<void> {
  const {
  userId,
  tripId,
  testLocation,
} = request.body;

  if (
    typeof userId !== "number" ||
    typeof tripId !== "number"
  ) {
    response.status(400).json({
      message: "userId and tripId are required",
    });

    return;
  }

  const result = await checkApproachingHome(
    userId,
    tripId,
    testLocation
  );

  response.status(200).json(result);
}