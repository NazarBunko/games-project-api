/*
  Warnings:

  - You are about to drop the column `precisionDtop` on the `daily_challenges` table. All the data in the column will be lost.
  - You are about to drop the column `stopTheDifference` on the `daily_challenges` table. All the data in the column will be lost.
  - Added the required column `precisionDrop` to the `daily_challenges` table without a default value. This is not possible if the table is not empty.
  - Added the required column `spotTheDifference` to the `daily_challenges` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "daily_challenges" DROP COLUMN "precisionDtop",
DROP COLUMN "stopTheDifference",
ADD COLUMN     "precisionDrop" INTEGER NOT NULL,
ADD COLUMN     "spotTheDifference" INTEGER NOT NULL;
