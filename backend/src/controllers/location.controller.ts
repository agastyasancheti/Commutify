import type { Request, Response } from "express";

import { createLocation } from "../services/location.service";

export async function addLocation(
  request: Request,
  response: Response
): Promise<void> {
  const { userId, latitude, longitude, speed, timestamp } = request.body;

  if (
    typeof userId !== "number" ||
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    typeof speed !== "number"
  ) {
    response.status(400).json({
      message: "userId, latitude, longitude and speed are required",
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
  
  let locationTimestamp: Date | undefined;

if (timestamp !== undefined) {
  locationTimestamp = new Date(timestamp);

  if (isNaN(locationTimestamp.getTime())) {
    response.status(400).json({
      message: "Invalid timestamp",
    });

    return;
  }
}

  const result = await createLocation(
  userId,
  latitude,
  longitude,
  speed,
  locationTimestamp
);

if (!result.stored) {
  response.status(200).json(result);

  return;
}

response.status(201).json(result);
}