import prisma from "../config/prisma";
import { AppError } from "../types/app-error";
import { calculateDistanceKm } from "../utils/distance";
import { findBestMatchingLearnedRoute } from "./route-learning.service";

const HOME_RADIUS_METERS = 300;
const MOVEMENT_SPEED_THRESHOLD = 10;
const LEARNED_ROUTE_THRESHOLD = 0.8;

export async function calculateDistanceToHome(
  userId: number,
  latitude: number,
  longitude: number
) {
  const home = await prisma.home.findUnique({
    where: {
      userId,
    },
  });

  if (!home) {
    throw new AppError("Home not found", 404);
  }

  const distanceToHome =
    calculateDistanceKm(
      latitude,
      longitude,
      home.latitude,
      home.longitude
    ) * 1000;

  return {
    distanceToHome,
    withinHomeRadius: distanceToHome <= HOME_RADIUS_METERS,
  };
}

export async function checkApproachingHome(
  userId: number,
  tripId: number,
  testLocation?: {
    latitude: number;
    longitude: number;
    speed: number;
  }
) {
  const currentTrip = await prisma.trip.findFirst({
    where: {
      id: tripId,
      userId,
    },
    include: {
      locations: {
        orderBy: {
          timestamp: "desc",
        },
        take: 1,
        select: {
          latitude: true,
          longitude: true,
          speed: true,
        },
      },
    },
  });

  if (!currentTrip) {
    throw new AppError("Trip not found", 404);
  }

  if (currentTrip.locations.length === 0) {
    throw new AppError(
      "Trip does not contain any location points",
      400
    );
  }

  const latestLocation =
  testLocation ?? currentTrip.locations[0];

  const home = await prisma.home.findUnique({
    where: {
      userId,
    },
  });

  if (!home) {
    throw new AppError("Home not found", 404);
  }

  const distanceToHome =
  calculateDistanceKm(
    latestLocation.latitude,
    latestLocation.longitude,
    home.latitude,
    home.longitude
  ) * 1000;

  const withinHomeRadius =
    distanceToHome <= HOME_RADIUS_METERS;

  const moving =
    latestLocation.speed > MOVEMENT_SPEED_THRESHOLD;

  const routeMatch = await findBestMatchingLearnedRoute(
  userId,
  tripId,
  undefined,
  testLocation
);

  const followingLearnedRoute =
    routeMatch.similarity >= LEARNED_ROUTE_THRESHOLD;

  const approachingHome =
    moving &&
    withinHomeRadius &&
    followingLearnedRoute;

  return {
    tripId,
    speed: latestLocation.speed,
    distanceToHome,
    withinHomeRadius,
    learnedRouteId: routeMatch.learnedRouteId,
    routeSimilarity: routeMatch.similarity,
    routeSimilarityPercentage: routeMatch.percentage,
    routeProgress: routeMatch.progress,
    routeProgressPercentage: routeMatch.progressPercentage,
    moving,
    followingLearnedRoute,
    approachingHome,
  };
}