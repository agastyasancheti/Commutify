import type { Request, Response } from "express";

import { findBestMatchingTrip } from "../services/route-learning.service";

export async function findBestMatchingRoute(
  request: Request,
  response: Response
): Promise<void> {
  const { userId, tripId } = request.body;

  if (
    typeof userId !== "number" ||
    typeof tripId !== "number"
  ) {
    response.status(400).json({
      message: "userId and tripId are required",
    });

    return;
  }

  const result = await findBestMatchingTrip(
    userId,
    tripId
  );

  response.status(200).json(result);
}