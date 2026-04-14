-- Re-add relational child tables alongside EAV schema
-- Stream, Ranking, Cutoff were dropped in EAV migration; recreating them.
-- Scholarship is brand new.

-- ── Stream ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "Stream" (
    "id"        SERIAL  NOT NULL,
    "collegeId" INTEGER NOT NULL,
    "name"      TEXT    NOT NULL,
    "duration"  TEXT,
    "courses"   TEXT[],
    "feeMin"    INTEGER NOT NULL,
    "feeMax"    INTEGER NOT NULL,
    CONSTRAINT "Stream_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Stream"
  ADD CONSTRAINT "Stream_collegeId_fkey"
    FOREIGN KEY ("collegeId") REFERENCES "College"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "Stream_collegeId_idx" ON "Stream"("collegeId");

-- ── Ranking ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "Ranking" (
    "id"        SERIAL  NOT NULL,
    "collegeId" INTEGER NOT NULL,
    "body"      TEXT    NOT NULL,
    "rank"      TEXT    NOT NULL,
    "year"      INTEGER,
    CONSTRAINT "Ranking_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Ranking"
  ADD CONSTRAINT "Ranking_collegeId_fkey"
    FOREIGN KEY ("collegeId") REFERENCES "College"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "Ranking_collegeId_idx" ON "Ranking"("collegeId");

-- ── Cutoff ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "Cutoff" (
    "id"        SERIAL  NOT NULL,
    "collegeId" INTEGER NOT NULL,
    "exam"      TEXT    NOT NULL,
    "category"  TEXT    NOT NULL,
    "value"     TEXT    NOT NULL,
    CONSTRAINT "Cutoff_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Cutoff"
  ADD CONSTRAINT "Cutoff_collegeId_fkey"
    FOREIGN KEY ("collegeId") REFERENCES "College"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "Cutoff_collegeId_idx" ON "Cutoff"("collegeId");

-- ── Scholarship (new) ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "Scholarship" (
    "id"          SERIAL       NOT NULL,
    "collegeId"   INTEGER      NOT NULL,
    "name"        TEXT         NOT NULL,
    "provider"    TEXT         NOT NULL,
    "type"        TEXT         NOT NULL,
    "amount"      TEXT         NOT NULL,
    "eligibility" TEXT         NOT NULL,
    "deadline"    TEXT,
    "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Scholarship_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Scholarship"
  ADD CONSTRAINT "Scholarship_collegeId_fkey"
    FOREIGN KEY ("collegeId") REFERENCES "College"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "Scholarship_collegeId_idx" ON "Scholarship"("collegeId");
