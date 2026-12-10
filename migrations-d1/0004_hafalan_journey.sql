-- Peta Perjalanan Hafalan: status dan penilaian per tahap untuk kartu perjalanan santri.
--
-- Enam tahap berurutan: doa, sholat, surat, gharib, tajwid, finishing. Status doa, sholat, dan
-- surat TIDAK disimpan di sini; dihitung dari hafalan_progress (tuntas bila semua itemnya
-- bernilai 4). Status gharib, tajwid, dan finishing diubah guru langsung, karena ketiganya tidak
-- punya item hafalan. Penilaian (sangat_kuat, kuat, perlu_diperbaiki) berlaku untuk keenamnya.
--
-- Ditulis tangan seperti 0003. Kolomnya didaftarkan di EXTRA_TABLE_COLUMNS pada
-- scripts/generate-d1-schema.mjs (dan worker/data/schema-manifest.js), kebijakannya di
-- worker/auth/policies.js: guru hanya atas santri di kelasnya, sama seperti hafalan_progress.
--
-- Terapkan dengan:
--   npx wrangler d1 execute lpq-al-muhajirun --remote --file migrations-d1/0004_hafalan_journey.sql

PRAGMA foreign_keys = ON;

CREATE TABLE "hafalan_journey_stages" (
  "id" TEXT NOT NULL,
  "santri_id" TEXT NOT NULL,
  "stage" TEXT NOT NULL,
  "status" TEXT,
  "rating" TEXT,
  "created_at" TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  "updated_at" TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  "created_by" TEXT,
  "updated_by" TEXT,
  PRIMARY KEY ("id"),
  CONSTRAINT "hafalan_journey_stages_santri_stage_unique" UNIQUE ("santri_id", "stage"),
  CONSTRAINT "hafalan_journey_stages_stage_check" CHECK ("stage" IN ('doa', 'sholat', 'surat', 'gharib', 'tajwid', 'finishing')),
  CONSTRAINT "hafalan_journey_stages_status_check" CHECK ("status" IS NULL OR "status" IN ('belum', 'proses', 'tuntas')),
  CONSTRAINT "hafalan_journey_stages_rating_check" CHECK ("rating" IS NULL OR "rating" IN ('sangat_kuat', 'kuat', 'perlu_diperbaiki')),
  CONSTRAINT "hafalan_journey_stages_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users" ("id"),
  CONSTRAINT "hafalan_journey_stages_santri_id_fkey" FOREIGN KEY ("santri_id") REFERENCES "santri" ("id") ON DELETE CASCADE,
  CONSTRAINT "hafalan_journey_stages_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users" ("id")
);

CREATE INDEX "hafalan_journey_stages_santri_idx" ON "hafalan_journey_stages" ("santri_id");
