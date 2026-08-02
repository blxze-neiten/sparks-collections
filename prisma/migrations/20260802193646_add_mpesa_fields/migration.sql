/*
  Warnings:

  - A unique constraint covering the columns `[mpesaRequestId]` on the table `Sale` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `sale` ADD COLUMN `mpesaPhone` VARCHAR(191) NULL,
    ADD COLUMN `mpesaRequestId` VARCHAR(191) NULL,
    ADD COLUMN `mpesaStatus` VARCHAR(191) NULL DEFAULT 'PENDING',
    MODIFY `status` VARCHAR(191) NOT NULL DEFAULT 'PENDING';

-- CreateIndex
CREATE UNIQUE INDEX `Sale_mpesaRequestId_key` ON `Sale`(`mpesaRequestId`);
