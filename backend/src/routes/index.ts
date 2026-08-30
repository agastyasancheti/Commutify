import { Router } from "express";

import { getHealth } from "../controllers/health.controller";
import { createUser } from "../controllers/user.controller";
import { createUserHome } from "../controllers/home.controller";
import { addLocation } from "../controllers/location.controller";
import { createRoute } from "../controllers/route.controller";
import { createRoutePoint } from "../controllers/route-point.controller";
import { compareTripRoutes } from "../controllers/route-comparison.controller";
import { findBestMatchingRoute,learnRoute } from "../controllers/route-learning.controller";
import { findBestLearnedRoute } from "../controllers/route-learning.controller";
import { getDistanceToHome, checkArrival } from "../controllers/arrival.controller";
import { requestFamilyAccess, acceptFamilyAccess, rejectFamilyAccess, toggleRemoteAccess, getFamilyLocation } from "../controllers/family.controller";
import { sendTestTrackingCommand } from "../controllers/fcm.controller";

export const apiRouter = Router();

apiRouter.get("/", getHealth);
apiRouter.post("/user/register", createUser);
apiRouter.post("/home", createUserHome);
apiRouter.post("/location", addLocation);
apiRouter.post("/route", createRoute);
apiRouter.post("/route/point", createRoutePoint);
apiRouter.post("/route/compare", compareTripRoutes);
apiRouter.post("/route/best-match", findBestMatchingRoute);
apiRouter.post("/route/learn", learnRoute);
apiRouter.post("/route/best-learned", findBestLearnedRoute);
apiRouter.post("/arrival/distance", getDistanceToHome);
apiRouter.post("/arrival/check", checkArrival);
apiRouter.post("/family/request", requestFamilyAccess);
apiRouter.post("/family/request", requestFamilyAccess);
apiRouter.post("/family/request/:id/accept", acceptFamilyAccess);
apiRouter.post("/family/request/:id/reject", rejectFamilyAccess);
apiRouter.post("/family/request/:id/remote-access", toggleRemoteAccess);
apiRouter.post("/family/location/:targetId", getFamilyLocation);
apiRouter.post("/fcm/test", sendTestTrackingCommand);