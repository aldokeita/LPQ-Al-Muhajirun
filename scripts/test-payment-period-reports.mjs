import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { buildBillingStatus, buildReceiptRecap, formatRecapDate } from '../src/lib/paymentPeriodRecap.js';
import { buildPaymentPeriodPdf, buildPaymentPeriodWorkbook } from '../src/lib/paymentPeriodExports.js';

const base = { status: 'paid', santri_id: 'a', bulan: 12, tahun: 2025, catatan: 'SPP (100k) (Desember 2025)' };
const payments = [
  { ...base, tanggal_pembayaran: '2026-01-01', jumlah: '100.10' },
  { ...base, tanggal_pembayaran: '2026-01-03', jumlah: '50.20' },
  { ...base, tanggal_pembayaran: '2026-12-14', jumlah: 20, catatan: 'Seragam (qty: 2)' },
  { ...base, tanggal_pembayaran: '2025-12-30', jumlah: 60 },
  { ...base, tanggal_pembayaran: '2026-13-01', jumlah: 70 },
  { ...base, tanggal_pembayaran: '2026-03-03', jumlah: 999, status: 'pending' },
  { ...base, tanggal_pembayaran: '2026-01-03', jumlah: 999, deleted_at: '2026-01-04' },
];
const annual = buildReceiptRecap(payments, 2026);
assert.equal(annual.months.length, 12);
assert.equal(annual.months[0].total, 150.3);
assert.equal(annual.months[1].total, 0);
assert.equal(annual.months[11].other, 20);
assert.equal(annual.total, 170.3);
assert.equal(annual.transactions.length, 3);
assert.deepEqual(buildReceiptRecap(payments, 2026, 1).items, [{ name: 'SPP (100k)', count: 2, value: 150.3 }]);
assert.deepEqual(buildReceiptRecap(payments, 2027).items, []);
const santri = [{ id: 'a', status: 'Aktif' }, { id: 'b', status: 'Aktif' }, { id: 'c', status: 'Nonaktif' }];
const billing = buildBillingStatus(payments.filter((row) => row.tanggal_pembayaran !== '2026-13-01'), santri, 2025, 12);
assert.equal(billing[0].jumlah, 210.3);
assert.equal(billing[0].status_spp, 'Sudah Bayar');
assert.equal(billing[1].status_spp, 'Belum Bayar');
assert.equal(billing.length, 2);
assert.equal(formatRecapDate(billing[0].tanggal_pembayaran), '03/01/2026');

const report = {
  title: 'Rekap Pembayaran Tahunan', period: 'Januari–Desember 2026',
  basis: 'Berdasarkan tanggal pembayaran', filename: 'rekap-pembayaran-tahunan-2026',
  tables: [
    { name: 'Pemasukan Bulanan', headers: ['Bulan', 'Nominal'], widths: [22, 24], currency: [1],
      rows: [...annual.months.map(({ name, total }) => [name, total]), ['Total', annual.total]] },
    { name: 'Rincian', headers: ['Nama', 'Nominal'], widths: [30, 24], currency: [1],
      rows: Array.from({ length: 90 }, (_, index) => ['Santri ' + index, 100.15]) },
    { name: 'Kosong', headers: ['Nama', 'Nominal'], widths: [30, 24], currency: [1], rows: [] },
  ],
};
const workbook = await buildPaymentPeriodWorkbook(report);
const reopened = new ExcelJS.Workbook();
await reopened.xlsx.load(await workbook.xlsx.writeBuffer());
assert.equal(reopened.getWorksheet('Pemasukan Bulanan').getCell('B9').value, 150.3);
assert.equal(reopened.getWorksheet('Pemasukan Bulanan').getCell('B21').value, 170.3);
assert.match(reopened.getWorksheet('Pemasukan Bulanan').getCell('B9').numFmt, /Rp/);
assert.match(reopened.getWorksheet('Kosong').getCell('A9').value, /Belum ada data/);
const pdf = buildPaymentPeriodPdf(report);
assert.ok(pdf.getNumberOfPages() > 2);
const pdfText = pdf.output();
assert.match(pdfText, /Rekap Pembayaran Tahunan/);
assert.match(pdfText, /Santri 89/);
assert.match(pdfText, /Belum ada data/);
console.log('Payment period reports passed: billing/receipt boundaries, totals, workbook round-trip, and PDF pagination.');
