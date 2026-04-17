/*
  Warnings:

  - A unique constraint covering the columns `[joinCode]` on the table `study_rooms` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "study_rooms" ADD COLUMN     "joinCode" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "study_rooms_joinCode_key" ON "study_rooms"("joinCode");
