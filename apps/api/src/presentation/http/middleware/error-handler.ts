import type { NextFunction, Request, Response } from "express";

import { AppError } from "../../../application/errors/app-error.js";

export const errorHandler = (
  error: Error,
  _request: Request,
  response: Response,
  _next: NextFunction
) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      message: error.message
    });
    return;
  }

  response.status(500).json({
    message: "Unexpected server error."
  });
};

