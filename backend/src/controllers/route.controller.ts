import type { Request, Response } from "express";

import { createLearnedRoute } from "../services/route.service";

export async function createRoute(
  request: Request,
  response: Response
): Promise<void> {
  const { userId, homeId } = request.body;

  if (
    typeof userId !== "number" ||
    typeof homeId !== "number"
  ) {
    response.status(400).json({
      message: "userId and homeId are required",
    });

    return;
  }

  const route = await createLearnedRoute(userId, homeId);

  response.status(201).json(route);
}