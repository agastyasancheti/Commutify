import { Router } from "express";

import { getHealth } from "../controllers/health.controller";
import { createUser } from "../controllers/user.controller";

export const apiRouter = Router();

apiRouter.get("/", getHealth);
apiRouter.post("/user/register", createUser);