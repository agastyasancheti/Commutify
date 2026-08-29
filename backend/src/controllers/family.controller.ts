import { Request, Response, NextFunction } from "express";
import { getLatestLocation } from "../services/location.service";
import {
  createFamilyRequest,
  acceptFamilyRequest,
  rejectFamilyRequest,
  setRemoteAccess,
  canAccessLocation,
} from "../services/family.service";

export async function requestFamilyAccess(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { requesterId, targetId } = req.body;

    if (
      typeof requesterId !== "number" ||
      typeof targetId !== "number"
    ) {
      return res.status(400).json({
        message: "requesterId and targetId are required",
      });
    }

    const familyAccess = await createFamilyRequest(
      requesterId,
      targetId
    );

    return res.status(201).json({
      message: "Family access request created",
      familyAccess,
    });
  } catch (error) {
    next(error);
  }
}

export async function acceptFamilyAccess(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const requestId = Number(req.params.id);
    const { targetId } = req.body;

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({
        message: "Invalid request ID",
      });
    }

    if (typeof targetId !== "number") {
      return res.status(400).json({
        message: "targetId is required",
      });
    }

    const familyAccess = await acceptFamilyRequest(
      requestId,
      targetId
    );

    return res.status(200).json({
      message: "Family access request accepted",
      familyAccess,
    });
  } catch (error) {
    next(error);
  }
}

export async function rejectFamilyAccess(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const requestId = Number(req.params.id);
    const { targetId } = req.body;

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({
        message: "Invalid request ID",
      });
    }

    if (typeof targetId !== "number") {
      return res.status(400).json({
        message: "targetId is required",
      });
    }

    const familyAccess = await rejectFamilyRequest(
      requestId,
      targetId
    );

    return res.status(200).json({
      message: "Family access request rejected",
      familyAccess,
    });
  } catch (error) {
    next(error);
  }
}



export async function toggleRemoteAccess(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const requestId = Number(req.params.id);
    const { targetId, enabled } = req.body;

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({
        message: "Invalid request ID",
      });
    }

    if (typeof targetId !== "number") {
      return res.status(400).json({
        message: "targetId is required",
      });
    }

    if (typeof enabled !== "boolean") {
      return res.status(400).json({
        message: "enabled must be a boolean",
      });
    }

    const familyAccess = await setRemoteAccess(
      requestId,
      targetId,
      enabled
    );

    return res.status(200).json({
      message: "Remote access updated",
      familyAccess,
    });
  } catch (error) {
    next(error);
  }
}

export async function getFamilyLocation(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const targetId = Number(req.params.targetId);
    const { requesterId } = req.body;

    if (!Number.isInteger(targetId) || targetId <= 0) {
      return res.status(400).json({
        message: "Invalid target ID",
      });
    }

    if (typeof requesterId !== "number") {
      return res.status(400).json({
        message: "requesterId is required",
      });
    }

    const accessAllowed = await canAccessLocation(
      requesterId,
      targetId
    );

    if (!accessAllowed) {
      return res.status(403).json({
        message: "Location access denied",
      });
    }

    const location = await getLatestLocation(targetId);

    return res.status(200).json({
      message: "Location retrieved successfully",
      location,
    });
  } catch (error) {
    next(error);
  }
}