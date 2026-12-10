// Baca dan tulis Peta Perjalanan Hafalan. Hak akses diperiksa Worker lewat kebijakan
// hafalan_journey_stages (guru hanya atas santri di kelasnya).
import { insert, query, queryOne, update } from '@/lib/dataClient';
import { fetchHafalanItems, fetchHafalanProgress } from '@/lib/academicAdapters';
import { buildJourney, buildStagePatch } from '@/lib/hafalanJourney';

const STAGE_COLUMNS = ['id', 'santri_id', 'stage', 'status', 'rating', 'updated_at'];

export const fetchJourneyStageRows = async (santriId) => {
  const { data, error } = await query({
    table: 'hafalan_journey_stages',
    columns: STAGE_COLUMNS,
    filters: [{ column: 'santri_id', op: 'eq', value: santriId }],
    limit: 20,
  });
  if (error) throw error;
  return data || [];
};

// Data lengkap satu santri. Bila tabel tahap belum bisa dibaca (misalnya migrasi 0004 belum
// diterapkan), perjalanan tetap ditampilkan dari nilai hafalan, dengan stageError terisi.
export const fetchSantriJourney = async (santriId) => {
  const [items, progress, stageResult] = await Promise.all([
    fetchHafalanItems(),
    fetchHafalanProgress([santriId]),
    fetchJourneyStageRows(santriId).then((rows) => ({ rows }), (error) => ({ rows: [], error })),
  ]);
  const ownProgress = (progress || []).filter((row) => row.santri_id === santriId);
  return {
    items,
    progress: ownProgress,
    stageRows: stageResult.rows,
    stageError: stageResult.error ? (stageResult.error.message || 'Status tahap belum dapat dibaca.') : null,
    journey: buildJourney({ items, progress: ownProgress, stageRows: stageResult.rows }),
  };
};

// Simpan satu perubahan (status ATAU penilaian) pada satu tahap; hanya kolom yang berubah
// yang dikirim, jadi kolom lain di baris yang sama tidak tertimpa.
export const saveJourneyStage = async (santriId, stageKey, change) => {
  if (!santriId) throw new Error('Santri belum dipilih.');
  const patch = buildStagePatch(stageKey, change);
  const { data: existing, error: findError } = await queryOne({
    table: 'hafalan_journey_stages',
    columns: ['id'],
    filters: [
      { column: 'santri_id', op: 'eq', value: santriId },
      { column: 'stage', op: 'eq', value: stageKey },
    ],
  });
  if (findError) throw findError;
  const { error } = existing
    ? await update('hafalan_journey_stages', existing.id, patch)
    : await insert('hafalan_journey_stages', { santri_id: santriId, stage: stageKey, ...patch });
  if (error) throw error;
  return patch;
};
