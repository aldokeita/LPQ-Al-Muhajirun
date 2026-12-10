// Peta Perjalanan Hafalan: enam tahap berurutan yang ditempuh santri TPQ.
//
// Doa, Sholat, dan Surat dihitung dari hafalan_progress: sebuah tahap tuntas bila SEMUA item aktif
// kategorinya bernilai 4 (Sangat Berkembang). Gharib, Tajwid, dan Finishing tidak punya item;
// statusnya diubah guru dan disimpan di hafalan_journey_stages, bersama penilaian keenam tahap.
// Modul ini murni (tanpa I/O) agar bisa diuji langsung dengan node --test.

export const JOURNEY_STAGES = [
  { key: 'doa', label: 'Doa Harian', short: 'Doa', category: 'Doa' },
  { key: 'sholat', label: 'Bacaan Sholat', short: 'Sholat', category: 'Sholat' },
  { key: 'surat', label: 'Surat Pendek', short: 'Surat', category: 'Surat' },
  { key: 'gharib', label: 'Hafalan Gharib', short: 'Gharib', category: null },
  { key: 'tajwid', label: 'Hafalan Tajwid', short: 'Tajwid', category: null },
  { key: 'finishing', label: 'Finishing', short: 'Finishing', category: null },
];

export const MANUAL_STAGE_KEYS = JOURNEY_STAGES.filter((s) => !s.category).map((s) => s.key);
export const isManualStage = (key) => MANUAL_STAGE_KEYS.includes(key);

export const STAGE_STATUS = [
  { value: 'belum', label: 'Belum dimulai' },
  { value: 'proses', label: 'Sedang ditempuh' },
  { value: 'tuntas', label: 'Tuntas' },
];

export const JOURNEY_RATINGS = [
  { value: 'sangat_kuat', label: 'Sangat kuat' },
  { value: 'kuat', label: 'Kuat' },
  { value: 'perlu_diperbaiki', label: 'Perlu diperbaiki' },
];

export const ratingLabel = (value) => JOURNEY_RATINGS.find((r) => r.value === value)?.label || null;
export const statusLabel = (value) => STAGE_STATUS.find((s) => s.value === value)?.label || STAGE_STATUS[0].label;

const isValidStatus = (value) => STAGE_STATUS.some((s) => s.value === value);
const isValidRating = (value) => JOURNEY_RATINGS.some((r) => r.value === value);

// Item hafalan TPQ yang aktif untuk satu kategori. Item tanpa program_scope dianggap TPQ (data lama).
const itemsForCategory = (items, category) => (items || []).filter((item) => (
  item?.category === category
  && item.is_active !== false && item.is_active !== 0
  && String(item.program_scope || 'TPQ').toUpperCase() !== 'PTPT'
));

// Nilai satu item dari baris hafalan_progress santri: cocok lewat item_id, lalu kategori + nama (data lama).
const scoreForItem = (item, progressRows) => {
  const row = (progressRows || []).find((p) => (p.item_id && p.item_id === item.id))
    || (progressRows || []).find((p) => !p.item_id && p.category === item.category && p.item_name === item.item_name);
  if (!row) return null;
  const score = Number(row.score || (row.status === 'lulus' ? 4 : 0));
  return Number.isFinite(score) && score > 0 ? score : null;
};

/**
 * Susun perjalanan satu santri.
 * @param {object} input
 * @param {Array} input.items        hafalan_items (semua kategori; difilter di sini)
 * @param {Array} input.progress     hafalan_progress milik santri ini
 * @param {Array} input.stageRows    hafalan_journey_stages milik santri ini
 */
export const buildJourney = ({ items = [], progress = [], stageRows = [] } = {}) => {
  const rowByStage = new Map((stageRows || []).map((row) => [row.stage, row]));

  const stages = JOURNEY_STAGES.map((stage) => {
    const row = rowByStage.get(stage.key) || null;
    const rating = isValidRating(row?.rating) ? row.rating : null;
    if (stage.category) {
      const list = itemsForCategory(items, stage.category);
      const scores = list.map((item) => scoreForItem(item, progress));
      const hafal = scores.filter((s) => s === 4).length;
      const dinilai = scores.filter((s) => s !== null).length;
      const total = list.length;
      const status = total > 0 && hafal === total ? 'tuntas' : (dinilai > 0 ? 'proses' : 'belum');
      return { ...stage, manual: false, status, hafal, total, rating };
    }
    const status = isValidStatus(row?.status) ? row.status : 'belum';
    return { ...stage, manual: true, status, hafal: null, total: null, rating };
  });

  const tuntas = stages.filter((s) => s.status === 'tuntas').length;
  const currentIndex = stages.findIndex((s) => s.status !== 'tuntas');
  // Persentase: tahap tuntas bernilai penuh; tahap berjalan bernilai sebagian sesuai itemnya
  // (atau setengah untuk tahap manual yang sedang ditempuh).
  const partial = stages.reduce((sum, s) => {
    if (s.status === 'tuntas') return sum + 1;
    if (s.status !== 'proses') return sum;
    return sum + (s.total ? s.hafal / s.total : 0.5);
  }, 0);

  return {
    stages,
    tuntas,
    total: stages.length,
    currentIndex,
    current: currentIndex >= 0 ? stages[currentIndex] : null,
    persen: Math.round((partial / stages.length) * 100),
    selesai: currentIndex === -1,
  };
};

// Ringkasan untuk ditampilkan di kartu: jumlah per penilaian di tahap yang tuntas.
export const countRatings = (stages) => JOURNEY_RATINGS.reduce((acc, r) => ({
  ...acc,
  [r.value]: (stages || []).filter((s) => s.status === 'tuntas' && s.rating === r.value).length,
}), {});

// Payload parsial untuk menyimpan satu perubahan. Hanya kolom yang berubah yang dikirim; status
// tahap otomatis (doa/sholat/surat) ditolak karena dihitung dari hafalan_progress.
export const buildStagePatch = (stageKey, { status, rating } = {}) => {
  if (!JOURNEY_STAGES.some((s) => s.key === stageKey)) throw new Error('Tahap perjalanan tidak dikenal.');
  const patch = {};
  if (status !== undefined) {
    if (!isManualStage(stageKey)) throw new Error('Status tahap ini dihitung otomatis dari nilai hafalan.');
    if (!isValidStatus(status)) throw new Error('Status tahap tidak dikenal.');
    patch.status = status;
  }
  if (rating !== undefined) {
    if (rating !== null && !isValidRating(rating)) throw new Error('Penilaian tidak dikenal.');
    patch.rating = rating;
  }
  if (Object.keys(patch).length === 0) throw new Error('Tidak ada perubahan untuk disimpan.');
  return patch;
};

export const DEFAULT_JOURNEY_JUDUL = 'Peta Perjalanan Hafalan';
