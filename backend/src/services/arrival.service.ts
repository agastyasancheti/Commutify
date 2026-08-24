import prisma from "../config/prisma";
import { AppError } from "../types/app-error";
import { calculateDistanceKm } from "../utils/distance";
import { findBestMatchingLearnedRoute, calculateRouteProgress } from "./route-learning.service";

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
        take: 2,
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
  const previousLocation =
  currentTrip.locations[1];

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
  let previousProgress: number | null = null;
let progressIncreasing = true;

if (
  previousLocation &&
  routeMatch.learnedRouteId !== null
) {
  const learnedRoute = await prisma.learnedRoute.findUnique({
    where: {
      id: routeMatch.learnedRouteId,
    },
    include: {
      points: {
        orderBy: {
          sequence: "asc",
        },
        select: {
          latitude: true,
          longitude: true,
        },
      },
    },
  });

  if (learnedRoute) {
    previousProgress = calculateRouteProgress(
      previousLocation.latitude,
      previousLocation.longitude,
      learnedRoute.points
    );

    progressIncreasing =
      routeMatch.progress >= previousProgress;
  }
}

  const followingLearnedRoute =
    routeMatch.similarity >= LEARNED_ROUTE_THRESHOLD;

  const approachingHome =
  moving &&
  withinHomeRadius &&
  followingLearnedRoute &&
  progressIncreasing;

  const notificationState =
  await updateArrivalNotificationState(
    userId,
    approachingHome,
    withinHomeRadius
  );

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
    previousProgress,
    progressIncreasing,
    shouldNotify: notificationState.shouldNotify,
    notificationSent: notificationState.notificationSent,
  };
}

export async function updateArrivalNotificationState(
  userId: number,
  approachingHome: boolean,
  withinHomeRadius: boolean
) {
  const state =
    await prisma.arrivalNotificationState.upsert({
      where: {
        userId,
      },
      create: {
        userId,
        notificationSent: false,
      },
      update: {},
    });

  // User has left the home radius.
  // Reset the notification lock.
  if (!withinHomeRadius) {
    if (state.notificationSent) {
      await prisma.arrivalNotificationState.update({
        where: {
          userId,
        },
        data: {
          notificationSent: false,
        },
      });
    }

    return {
      shouldNotify: false,
      notificationSent: false,
    };
  }

  // User is approaching home and has not been notified yet.
  if (approachingHome && !state.notificationSent) {
    await prisma.arrivalNotificationState.update({
      where: {
        userId,
      },
      data: {
        notificationSent: true,
      },
    });

    return {
      shouldNotify: true,
      notificationSent: true,
    };
  }

  // Already notified, so don't send another notification.
  return {
    shouldNotify: false,
    notificationSent: state.notificationSent,
  };
}