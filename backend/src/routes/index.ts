import { Router } from "express";

import { getHealth } from "../controllers/health.controller";
import { createUser } from "../controllers/user.controller";
import { createUserHome } from "../controllers/home.controller";
import { addLocation } from "../controllers/location.controller";
import { createRoute } from "../controllers/route.controller";
import { createRoutePoint } from "../controllers/route-point.controller";
export const apiRouter = Router();

apiRouter.get("/", getHealth);
apiRouter.post("/user/register", createUser);
apiRouter.post("/home", createUserHome);
apiRouter.post("/location", addLocation);
apiRouter.post("/route", createRoute);
apiRouter.post("/route/point", createRoutePoint);