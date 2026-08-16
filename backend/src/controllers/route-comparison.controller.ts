import type { Request, Response } from "express";

import { compareTrips } from "../services/route-comparison.service";

export async function compareTripRoutes(
  request: Request,
  response: Response
): Promise<void> {
  const { userId, tripIdA, tripIdB } = request.body;

  if (
    typeof userId !== "number" ||
    typeof tripIdA !== "number" ||
    typeof tripIdB !== "number"
  ) {
    response.status(400).json({
      message: "userId, tripIdA and tripIdB are required",
    });

    return;
  }

  const result = await compareTrips(
    userId,
    tripIdA,
    tripIdB
  );

  response.status(200).json(result);
}