import test from 'node:test';
import assert from 'node:assert/strict';
import { buildJourney, buildStagePatch, countRatings, JOURNEY_STAGES } from '../src/lib/hafalanJourney.js';

const items = [
  { id: 'd1', category: 'Doa', item_name: 'Doa makan', program_scope: 'TPQ', is_active: 1 },
  { id: 'd2', category: 'Doa', item_name: 'Doa tidur', program_scope: 'TPQ', is_active: 1 },
  { id: 'dx', category: 'Doa', item_name: 'Doa nonaktif', program_scope: 'TPQ', is_active: 0 },
  { id: 'dp', category: 'Doa', item_name: 'Doa PTPT', program_scope: 'PTPT', is_active: 1 },
  { id: 's1', category: 'Sholat', item_name: 'Iftitah', program_scope: 'TPQ', is_active: 1 },
  { id: 'u1', category: 'Surat', item_name: 'An-Nas', is_active: 1 },
  { id: 'u2', category: 'Surat', item_name: 'Al-Falaq', is_active: 1 },
];

test('tahap otomatis tuntas hanya bila semua item aktif TPQ bernilai 4', () => {
  const progress = [
    { item_id: 'd1', score: 4 }, { item_id: 'd2', score: 4 },
    { item_id: 's1', score: 3 },
    { item_id: null, category: 'Surat', item_name: 'An-Nas', status: 'lulus' },
  ];
  const j = buildJourney({ items, progress, stageRows: [] });
  const byKey = Object.fromEntries(j.stages.map((s) => [s.key, s]));
  assert.equal(byKey.doa.status, 'tuntas');
  assert.equal(byKey.doa.total, 2, 'item nonaktif dan PTPT tidak dihitung');
  assert.equal(byKey.sholat.status, 'proses');
  assert.equal(byKey.surat.status, 'proses');
  assert.equal(byKey.surat.hafal, 1);
  assert.equal(j.tuntas, 1);
  assert.equal(j.current.key, 'sholat');
});

test('kategori tanpa item tidak pernah dianggap tuntas', () => {
  const j = buildJourney({ items: [], progress: [], stageRows: [] });
  assert.equal(j.stages[0].status, 'belum');
  assert.equal(j.tuntas, 0);
  assert.equal(j.persen, 0);
});

test('status gharib/tajwid/finishing dan penilaian dibaca dari baris tahap', () => {
  const progress = items.filter((i) => i.is_active && i.program_scope !== 'PTPT').map((i) => ({ item_id: i.id, score: 4 }));
  const stageRows = [
    { stage: 'doa', rating: 'sangat_kuat', status: 'belum' },
    { stage: 'gharib', status: 'tuntas', rating: 'kuat' },
    { stage: 'tajwid', status: 'proses', rating: 'bukan-nilai' },
  ];
  const j = buildJourney({ items, progress, stageRows });
  const byKey = Object.fromEntries(j.stages.map((s) => [s.key, s]));
  assert.equal(byKey.doa.status, 'tuntas', 'status manual pada tahap otomatis diabaikan');
  assert.equal(byKey.doa.rating, 'sangat_kuat');
  assert.equal(byKey.gharib.status, 'tuntas');
  assert.equal(byKey.tajwid.rating, null);
  assert.equal(byKey.finishing.status, 'belum');
  assert.equal(j.tuntas, 4);
  assert.equal(j.current.key, 'tajwid');
  assert.equal(j.persen, Math.round((4.5 / 6) * 100));
  assert.deepEqual(countRatings(j.stages), { sangat_kuat: 1, kuat: 1, perlu_diperbaiki: 0 });
});

test('semua tahap tuntas menandai perjalanan selesai', () => {
  const progress = items.map((i) => ({ item_id: i.id, score: 4 }));
  const stageRows = ['gharib', 'tajwid', 'finishing'].map((stage) => ({ stage, status: 'tuntas' }));
  const j = buildJourney({ items, progress, stageRows });
  assert.equal(j.selesai, true);
  assert.equal(j.current, null);
  assert.equal(j.persen, 100);
  assert.equal(j.stages.length, JOURNEY_STAGES.length);
});

test('patch hanya berisi kolom yang berubah dan menolak status tahap otomatis', () => {
  assert.deepEqual(buildStagePatch('gharib', { status: 'proses' }), { status: 'proses' });
  assert.deepEqual(buildStagePatch('doa', { rating: 'kuat' }), { rating: 'kuat' });
  assert.deepEqual(buildStagePatch('tajwid', { rating: null }), { rating: null });
  assert.throws(() => buildStagePatch('doa', { status: 'tuntas' }), /otomatis/);
  assert.throws(() => buildStagePatch('gharib', { status: 'selesai' }), /Status/);
  assert.throws(() => buildStagePatch('gharib', { rating: 'hebat' }), /Penilaian/);
  assert.throws(() => buildStagePatch('lainnya', { rating: 'kuat' }), /Tahap/);
  assert.throws(() => buildStagePatch('gharib', {}), /Tidak ada/);
});
