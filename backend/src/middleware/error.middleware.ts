import type { NextFunction, Request, Response } from "express";

import { AppError } from "../types/app-error";

export function errorMiddleware(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction
): void {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      message: error.message,
    });

    return;
  }

  console.error(error);

  response.status(500).json({
    message: "Internal server error",
  });
}