-- Migration: Replace fixed College schema with EAV dynamic schema
-- Drops Stream, Ranking, Cutoff tables.
-- Strips old College columns, keeps id / createdAt / updatedAt.
-- Adds ColColumn and ColCell tables.

-- ── 1. Drop child tables (FK constraints cascade automatically) ──────────────
DROP TABLE IF EXISTS "Cutoff";
DROP TABLE IF EXISTS "Ranking";
DROP TABLE IF EXISTS "Stream";

-- ── 2. Drop old College columns ──────────────────────────────────────────────
ALTER TABLE "College"
  DROP COLUMN IF EXISTS "name",
  DROP COLUMN IF EXISTS "location",
  DROP COLUMN IF EXISTS "state",
  DROP COLUMN IF EXISTS "types",
  DROP COLUMN IF EXISTS "established",
  DROP COLUMN IF EXISTS "status",
  DROP COLUMN IF EXISTS "featured",
  DROP COLUMN IF EXISTS "description",
  DROP COLUMN IF EXISTS "coverImage",
  DROP COLUMN IF EXISTS "galleryImages",
  DROP COLUMN IF EXISTS "approvals",
  DROP COLUMN IF EXISTS "amenities",
  DROP COLUMN IF EXISTS "avgPackage",
  DROP COLUMN IF EXISTS "highestPackage",
  DROP COLUMN IF EXISTS "placementPct",
  DROP COLUMN IF EXISTS "topRecruiters",
  DROP COLUMN IF EXISTS "admissionInfo",
  DROP COLUMN IF EXISTS "documentsRequired",
  DROP COLUMN IF EXISTS "contactPhone",
  DROP COLUMN IF EXISTS "contactEmail",
  DROP COLUMN IF EXISTS "website",
  DROP COLUMN IF EXISTS "views";

-- ── 3. Add new College column ────────────────────────────────────────────────
ALTER TABLE "College"
  ADD COLUMN "rowOrder" INTEGER NOT NULL DEFAULT 0;

-- ── 4. Create ColColumn ──────────────────────────────────────────────────────
CREATE TABLE "ColColumn" (
  "id"        SERIAL          NOT NULL,
  "name"      TEXT            NOT NULL,
  "type"      TEXT            NOT NULL,
  "options"   JSONB,
  "order"     INTEGER         NOT NULL DEFAULT 0,
  "width"     INTEGER         NOT NULL DEFAULT 200,
  "createdAt" TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ColColumn_pkey" PRIMARY KEY ("id")
);

-- ── 5. Create ColCell ────────────────────────────────────────────────────────
CREATE TABLE "ColCell" (
  "id"        SERIAL          NOT NULL,
  "collegeId" INTEGER         NOT NULL,
  "columnId"  INTEGER         NOT NULL,
  "value"     JSONB,
  CONSTRAINT "ColCell_pkey" PRIMARY KEY ("id")
);

-- ── 6. ColCell indexes + FK constraints ──────────────────────────────────────
CREATE UNIQUE INDEX "ColCell_collegeId_columnId_key"
  ON "ColCell"("collegeId", "columnId");

CREATE INDEX "ColCell_collegeId_idx" ON "ColCell"("collegeId");
CREATE INDEX "ColCell_columnId_idx"  ON "ColCell"("columnId");

ALTER TABLE "ColCell"
  ADD CONSTRAINT "ColCell_collegeId_fkey"
    FOREIGN KEY ("collegeId") REFERENCES "College"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ColCell"
  ADD CONSTRAINT "ColCell_columnId_fkey"
    FOREIGN KEY ("columnId") REFERENCES "ColColumn"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
