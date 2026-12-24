-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Project" (
    "id" UUID NOT NULL,
    "ownerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "blueprint" JSONB NOT NULL,
    "receipts" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GenerationUsage" (
    "scope" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "calls" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "GenerationUsage_pkey" PRIMARY KEY ("scope","period")
);

-- CreateIndex
CREATE INDEX "Project_ownerId_updatedAt_idx" ON "Project"("ownerId", "updatedAt");

-- Preserve storage invariants even when writes bypass application validation.
ALTER TABLE "Project"
    ADD CONSTRAINT "Project_revision_positive" CHECK ("revision" > 0),
    ADD CONSTRAINT "Project_blueprint_object" CHECK (jsonb_typeof("blueprint") = 'object'),
    ADD CONSTRAINT "Project_receipts_object" CHECK (jsonb_typeof("receipts") = 'object');

ALTER TABLE "GenerationUsage"
    ADD CONSTRAINT "GenerationUsage_calls_nonnegative" CHECK ("calls" >= 0);
