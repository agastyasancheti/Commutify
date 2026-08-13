import { Router } from "express";

import { getHealth } from "../controllers/health.controller";
import { createUser } from "../controllers/user.controller";
import { createUserHome } from "../controllers/home.controller";
import { addLocation } from "../controllers/location.controller";

export const apiRouter = Router();

apiRouter.get("/", getHealth);
apiRouter.post("/user/register", createUser);
apiRouter.post("/home", createUserHome);
apiRouter.post("/location", addLocation);