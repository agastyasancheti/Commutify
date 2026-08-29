import prisma from "../config/prisma";

export async function createFamilyRequest(
  requesterId: number,
  targetId: number
) {
  if (requesterId === targetId) {
    throw new Error("You cannot request access to yourself");
  }

  const requester = await prisma.user.findUnique({
    where: { id: requesterId },
  });

  if (!requester) {
    throw new Error("Requester not found");
  }

  const target = await prisma.user.findUnique({
    where: { id: targetId },
  });

  if (!target) {
    throw new Error("Target user not found");
  }

  const existing = await prisma.familyAccess.findUnique({
    where: {
      requesterId_targetId: {
        requesterId,
        targetId,
      },
    },
  });

  if (existing) {
    throw new Error("Family access relationship already exists");
  }

  return prisma.familyAccess.create({
    data: {
      requesterId,
      targetId,
      status: "PENDING",
      remoteAccessEnabled: false,
    },
  });
}

export async function acceptFamilyRequest(
  requestId: number,
  targetId: number
) {
  const familyAccess = await prisma.familyAccess.findUnique({
    where: {
      id: requestId,
    },
  });

  if (!familyAccess) {
    throw new Error("Family access request not found");
  }

  if (familyAccess.targetId !== targetId) {
    throw new Error("You are not authorized to respond to this request");
  }

  if (familyAccess.status !== "PENDING") {
    throw new Error("Family access request is no longer pending");
  }

  return prisma.familyAccess.update({
    where: {
      id: requestId,
    },
    data: {
      status: "ACCEPTED",
      remoteAccessEnabled: false,
    },
  });
}

export async function rejectFamilyRequest(
  requestId: number,
  targetId: number
) {
  const familyAccess = await prisma.familyAccess.findUnique({
    where: {
      id: requestId,
    },
  });

  if (!familyAccess) {
    throw new Error("Family access request not found");
  }

  if (familyAccess.targetId !== targetId) {
    throw new Error("You are not authorized to respond to this request");
  }

  if (familyAccess.status !== "PENDING") {
    throw new Error("Family access request is no longer pending");
  }

  return prisma.familyAccess.update({
    where: {
      id: requestId,
    },
    data: {
      status: "REJECTED",
      remoteAccessEnabled: false,
    },
  });
}

export async function setRemoteAccess(
  requestId: number,
  targetId: number,
  enabled: boolean
) {
  const familyAccess = await prisma.familyAccess.findUnique({
    where: {
      id: requestId,
    },
  });

  if (!familyAccess) {
    throw new Error("Family access request not found");
  }

  if (familyAccess.targetId !== targetId) {
    throw new Error("Only the target user can change remote access");
  }

  if (familyAccess.status !== "ACCEPTED") {
    throw new Error("Family access request is not accepted");
  }

  return prisma.familyAccess.update({
    where: {
      id: requestId,
    },
    data: {
      remoteAccessEnabled: enabled,
    },
  });
}

export async function canAccessLocation(
  requesterId: number,
  targetId: number
): Promise<boolean> {
  const familyAccess = await prisma.familyAccess.findUnique({
    where: {
      requesterId_targetId: {
        requesterId,
        targetId,
      },
    },
  });

  if (!familyAccess) {
    return false;
  }

  return (
    familyAccess.status === "ACCEPTED" &&
    familyAccess.remoteAccessEnabled
  );
}