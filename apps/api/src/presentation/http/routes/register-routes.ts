import type { Express, RequestHandler } from "express";
import { Router } from "express";

import type { AppDependencies } from "../../../setup/dependencies.js";
import { workspaceController } from "../controllers/workspace-controller.js";
import { errorHandler } from "../middleware/error-handler.js";
import { notFoundHandler } from "../middleware/not-found-handler.js";
import { attachRequestContext } from "../middleware/request-context.js";

const asyncHandler = (handler: RequestHandler): RequestHandler => {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
};

export const registerRoutes = (app: Express, dependencies: AppDependencies) => {
  const apiRouter = Router();

  app.get("/", (_request, response) => {
    response.json({
      message: "Doctor visit workspace API",
      version: "v1"
    });
  });

  app.use(attachRequestContext);

  apiRouter.get(
    "/workspace",
    asyncHandler((request, response) =>
      workspaceController.getWorkspace(request, response, dependencies)
    )
  );
  apiRouter.post(
    "/drafts/generate",
    asyncHandler((request, response) =>
      workspaceController.generateDraft(request, response, dependencies)
    )
  );
  apiRouter.post(
    "/drafts/discard",
    asyncHandler((request, response) =>
      workspaceController.discardDraft(request, response, dependencies)
    )
  );
  apiRouter.post(
    "/notes",
    asyncHandler((request, response) =>
      workspaceController.saveFinalNote(request, response, dependencies)
    )
  );

  app.use("/api/v1", apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);
};

