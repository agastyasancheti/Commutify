import type { Request, Response } from "express";

import { addRoutePoint } from "../services/route-point.service";

export async function createRoutePoint(
  request: Request,
  response: Response
): Promise<void> {
  const {
    userId,
    routeId,
    latitude,
    longitude,
    sequence,
  } = request.body;

  if (
    typeof userId !== "number" ||
    typeof routeId !== "number" ||
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    typeof sequence !== "number"
  ) {
    response.status(400).json({
      message:
        "userId, routeId, latitude, longitude and sequence are required",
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

  if (sequence < 1 || !Number.isInteger(sequence)) {
    response.status(400).json({
      message: "Sequence must be a positive integer",
    });

    return;
  }

  const point = await addRoutePoint(
    userId,
    routeId,
    latitude,
    longitude,
    sequence
  );

  response.status(201).json(point);
}