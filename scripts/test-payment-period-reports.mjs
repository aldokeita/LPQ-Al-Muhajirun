import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { buildBillingStatus, buildReceiptRecap, formatRecapDate } from '../src/lib/paymentPeriodRecap.js';
import { buildPaymentPeriodPdf, buildPaymentPeriodWorkbook } from '../src/lib/paymentPeriodExports.js';

import { buildMonthlyPaymentReport } from '../src/lib/monthlyPaymentReport.js';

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

const monthlyOptions = {
  period: 'Desember 2025',
  filename: 'rekap-pembayaran-bulanan-2025-12',
  recapData: billing.map((row) => ({
    ...row, nama_lengkap: row.id === 'a' ? 'Santri Lunas' : 'Santri Belum Lunas', sesi_mengaji: 'Sore',
  })),
  monthlyReceipts: buildReceiptRecap(payments, 2026, 1),
  allSantri: [{ id: 'a', nama_lengkap: 'Santri Lunas', sesi_mengaji: 'Sore' }],
};
const monthly = buildMonthlyPaymentReport({ ...monthlyOptions, activeTab: 'status' });
const monthlyWorkbook = await buildPaymentPeriodWorkbook(monthly);
const monthlyReopened = new ExcelJS.Workbook();
await monthlyReopened.xlsx.load(await monthlyWorkbook.xlsx.writeBuffer());
assert.deepEqual(monthlyReopened.worksheets.map((sheet) => sheet.name), ['Rekap Bulanan']);
const statusSheet = monthlyReopened.getWorksheet('Rekap Bulanan');
assert.equal(statusSheet.getCell('A9').value, 'Ringkasan');
assert.equal(statusSheet.getCell('C11').value, 1);
assert.equal(statusSheet.getCell('E12').value, 210.3);
assert.equal(statusSheet.getCell('A14').value, 'Status Pembayaran SPP');
assert.equal(statusSheet.getCell('B15').value, 'Nama Santri');
assert.equal(statusSheet.getCell('B16').value, 'Santri Lunas');
assert.equal(statusSheet.getCell('A16').value, 1);
assert.equal(statusSheet.getCell('E17').value, 210.3);
assert.equal(statusSheet.getCell('B17').value, null);
assert.doesNotMatch(JSON.stringify(statusSheet.getSheetValues()), /Belum (Lunas|Bayar)/);
assert.equal(statusSheet.getCell('A5').border.bottom.style, 'medium');
assert.equal(statusSheet.views[0].ySplit, 8);
assert.equal(statusSheet.pageSetup.printTitlesRow, '1:8');
assert.equal(statusSheet.autoFilter, 'A15:F16');
assert.match(statusSheet.getCell('E16').numFmt, /Rp/);
for (const address of ['A10', 'F10', 'A11', 'F11', 'A15', 'F16', 'B17', 'F17']) {
  const cell = statusSheet.getCell(address);
  for (const side of ['top', 'bottom', 'left', 'right']) assert.equal(cell.border[side].style, 'thin');
}
const monthlyPdfText = buildPaymentPeriodPdf(monthly).output();
assert.match(monthlyPdfText, /Rekap Bulanan/);
assert.match(monthlyPdfText, /Santri Lunas/);
assert.doesNotMatch(monthlyPdfText, /Belum (Lunas|Bayar)/);
assert.match(monthlyPdfText, /Total Pemasukan SPP/);

const emptyMonthly = buildMonthlyPaymentReport({ ...monthlyOptions, activeTab: 'status', recapData: [monthlyOptions.recapData[1]] });
assert.match((await buildPaymentPeriodWorkbook(emptyMonthly)).getWorksheet('Rekap Bulanan').getCell('A16').value, /Belum ada pembayaran/);
assert.match(buildPaymentPeriodPdf(emptyMonthly).output(), /Belum ada pembayaran/);

const monthlyItems = buildMonthlyPaymentReport({ ...monthlyOptions, period: 'Januari 2026', activeTab: 'item' });
const itemsWorkbook = await buildPaymentPeriodWorkbook(monthlyItems);
assert.equal(itemsWorkbook.worksheets.length, 1);
const itemsSheet = itemsWorkbook.getWorksheet('Rekap Bulanan');
assert.equal(itemsSheet.getCell('A9').value, 'Pemasukan per Item');
assert.equal(itemsSheet.getCell('E12').value, 150.3);
assert.equal(itemsSheet.getCell('A14').value, 'Detail Transaksi');
assert.equal(itemsSheet.getCell('B17').value, 'Santri Lunas');
assert.equal(itemsSheet.getCell('D18').value, 150.3);
const detail = monthlyItems.tables[1];
detail.rows = Array.from({ length: 90 }, (_, index) => [detail.rows[0][0], 'Santri ' + index, ...detail.rows[0].slice(2)]);
const monthlyItemsPdf = buildPaymentPeriodPdf(monthlyItems);
assert.ok(monthlyItemsPdf.getNumberOfPages() > 2);
assert.match(monthlyItemsPdf.output(), /Santri 89/);
assert.match(monthlyItemsPdf.output(), /Halaman 2 dari/);
console.log('Monthly reports passed: paid-only status, receipt basis, Excel borders and totals, PDF pagination and empty states.');
