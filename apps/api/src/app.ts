import cors from "cors";
import express from "express";

import { env } from "./config/env.js";
import { registerRoutes } from "./presentation/http/routes/register-routes.js";
import { createAppDependencies } from "./setup/dependencies.js";

const app = express();
const dependencies = createAppDependencies();

app.use(
  cors({
    origin: env.CLIENT_ORIGIN
  })
);
app.use(express.json({ limit: "1mb" }));

registerRoutes(app, dependencies);

export { app };
