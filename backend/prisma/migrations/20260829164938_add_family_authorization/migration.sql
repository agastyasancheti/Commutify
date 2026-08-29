-- CreateEnum
CREATE TYPE "FamilyAccessStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');

-- CreateTable
CREATE TABLE "FamilyAccess" (
    "id" SERIAL NOT NULL,
    "requesterId" INTEGER NOT NULL,
    "targetId" INTEGER NOT NULL,
    "status" "FamilyAccessStatus" NOT NULL DEFAULT 'PENDING',
    "remoteAccessEnabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FamilyAccess_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FamilyAccess_targetId_status_idx" ON "FamilyAccess"("targetId", "status");

-- CreateIndex
CREATE INDEX "FamilyAccess_requesterId_status_idx" ON "FamilyAccess"("requesterId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "FamilyAccess_requesterId_targetId_key" ON "FamilyAccess"("requesterId", "targetId");

-- AddForeignKey
ALTER TABLE "FamilyAccess" ADD CONSTRAINT "FamilyAccess_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FamilyAccess" ADD CONSTRAINT "FamilyAccess_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
