import type { NextFunction, Request, Response } from "express";

import { isUserRole } from "../../../domain/models/role.js";

declare module "express-serve-static-core" {
  interface Request {
    context: {
      userRole: "doctor" | "non-clinical";
    };
  }
}

export const attachRequestContext = (
  request: Request,
  _response: Response,
  next: NextFunction
) => {
  const candidate = String(request.header("x-user-role") ?? "doctor");

  request.context = {
    userRole: isUserRole(candidate) ? candidate : "non-clinical"
  };

  next();
};

