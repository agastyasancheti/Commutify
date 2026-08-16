/*
  Migrate existing RoutePoint data into LearnedRoutePoint
  before removing the old RoutePoint model.
*/

-- Drop old foreign keys first
ALTER TABLE "LearnedRoute" DROP CONSTRAINT "LearnedRoute_homeId_fkey";

ALTER TABLE "RoutePoint" DROP CONSTRAINT "RoutePoint_routeId_fkey";

-- Remove the old Home relationship from LearnedRoute
ALTER TABLE "LearnedRoute" DROP COLUMN "homeId";

-- Create the new LearnedRoutePoint table
CREATE TABLE "LearnedRoutePoint" (
    "id" SERIAL NOT NULL,
    "learnedRouteId" INTEGER NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "sequence" INTEGER NOT NULL,

    CONSTRAINT "LearnedRoutePoint_pkey" PRIMARY KEY ("id")
);

-- Copy existing RoutePoint data
INSERT INTO "LearnedRoutePoint" (
    "learnedRouteId",
    "latitude",
    "longitude",
    "sequence"
)
SELECT
    "routeId",
    "latitude",
    "longitude",
    "sequence"
FROM "RoutePoint";

-- Now the old table can safely be removed
DROP TABLE "RoutePoint";

-- Prevent duplicate points at the same sequence position
CREATE UNIQUE INDEX "LearnedRoutePoint_learnedRouteId_sequence_key"
ON "LearnedRoutePoint"("learnedRouteId", "sequence");

-- Create the new relationship
ALTER TABLE "LearnedRoutePoint"
ADD CONSTRAINT "LearnedRoutePoint_learnedRouteId_fkey"
FOREIGN KEY ("learnedRouteId")
REFERENCES "LearnedRoute"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;