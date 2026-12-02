import { formatRecapDate, makeItemPaymentRows, moneyTotal, receiptItemName } from './paymentPeriodRecap.js';

export const buildMonthlyPaymentReport = ({ activeTab, period, filename, allMonths, recapData, monthlyReceipts, allSantri }) => {
  if (activeTab === 'status') {
    const paid = recapData.filter((row) => row.status_spp === 'Sudah Bayar');
    const total = moneyTotal(paid.map((row) => row.jumlah));
    return {
      kind: 'monthly',
      title: 'Rekap Bulanan · Status Pembayaran SPP', period,
      basis: allMonths ? 'Tagihan · Sudah bayar minimal sekali' : 'Berdasarkan periode tagihan',
      filename: filename + '-status-spp',
      tables: [
        { name: 'Ringkasan', headers: ['Indikator', 'Jumlah Santri', 'Nominal'], widths: [42, 22, 29], currency: [2],
          rows: [['Santri Sudah Bayar SPP', paid.length]], totalRow: ['Total Pemasukan SPP', null, total] },
        { name: 'Status Pembayaran SPP', headers: ['No', 'Nama Santri', 'Sesi', 'Status', 'Jumlah', 'Tanggal Bayar Terakhir'],
          widths: [8, 40, 18, 20, 22, 25], currency: [4],
          rows: paid.map((row, index) => [index + 1, row.nama_lengkap, row.sesi_mengaji, row.status_spp, row.jumlah, formatRecapDate(row.tanggal_pembayaran)]),
          totalRow: ['Total SPP', null, null, null, total] },
      ],
    };
  }

  return {
    kind: 'monthly',
    title: 'Rekap Bulanan · Pemasukan per Item', period, basis: 'Berdasarkan tanggal pembayaran',
    filename: filename + '-per-item',
    tables: [
      { name: 'Pemasukan per Item', headers: ['Item', 'Jumlah Transaksi', 'Nominal'], widths: [48, 22, 30], currency: [2],
        rows: monthlyReceipts.items.map((item) => [item.name, item.count, item.value]),
        totalRow: ['Total', monthlyReceipts.transactions.length, monthlyReceipts.total] },
      { name: 'Detail Transaksi', headers: ['Item', 'Nama Santri', 'Sesi', 'Nominal', 'Tanggal Bayar', 'Periode Tagihan'],
        widths: [33, 38, 18, 24, 18, 24], currency: [3],
        rows: makeItemPaymentRows(monthlyReceipts.transactions, allSantri).map((row) =>
          [receiptItemName(row.catatan), row.nama_lengkap, row.sesi_mengaji, Number(row.jumlah || 0), formatRecapDate(row.tanggal_pembayaran), row.periode_tagihan]),
        totalRow: ['Total Pemasukan', null, null, monthlyReceipts.total] },
    ],
  };
};
