-- CreateTable
CREATE TABLE "ArrivalNotificationState" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "notificationSent" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ArrivalNotificationState_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ArrivalNotificationState_userId_key" ON "ArrivalNotificationState"("userId");

-- AddForeignKey
ALTER TABLE "ArrivalNotificationState" ADD CONSTRAINT "ArrivalNotificationState_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
