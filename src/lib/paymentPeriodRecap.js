import { getPaymentDateParts } from './dailyPaymentRecap.js';
import { MONTH_NAMES, formatPaymentPeriod } from './paymentAdapters.js';

export const moneyTotal = (values) => values.reduce((total, value) => total + Math.round(Number(value || 0) * 100), 0) / 100;
const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const formatPeriodRupiah = (amount) => rupiah.format(amount);
export const receiptItemName = (note) => String(note || '').trim()
  .replace(/\s+\((?=[^)]*(?:\d{4}|qty:))[^)]*\)$/i, '') || 'Lainnya';

export const formatRecapDate = (value) => {
  const date = getPaymentDateParts(value);
  return date ? [date.day, date.month, date.year].map((part) => String(part).padStart(2, '0')).join('/') : '—';
};

export const buildReceiptRecap = (payments, year, month = 'all') => {
  const transactions = payments.filter((payment) => {
    if (payment.status !== 'paid' || payment.deleted_at) return false;
    const date = getPaymentDateParts(payment.tanggal_pembayaran);
    return date?.year === year && date.month >= 1 && date.month <= 12
      && (month === 'all' || date.month === month);
  });
  const months = MONTH_NAMES.map((name) => ({ name, count: 0, spp: 0, other: 0 }));
  const items = new Map();
  for (const payment of transactions) {
    const { month: receiptMonth } = getPaymentDateParts(payment.tanggal_pembayaran);
    const row = months[receiptMonth - 1];
    const amount = Math.round(Number(payment.jumlah || 0) * 100);
    const note = String(payment.catatan || '').trim();
    const kind = /^spp\b/i.test(note) ? 'spp' : 'other';
    row.count += 1;
    row[kind] += amount;

    // Keep item names such as "SPP (100k)" and remove only the final payment note.
    const itemName = receiptItemName(note);
    const item = items.get(itemName) || { name: itemName, count: 0, cents: 0 };
    item.count += 1;
    item.cents += amount;
    items.set(itemName, item);
  }
  const toTotals = (spp, other) => ({ spp: spp / 100, other: other / 100, total: (spp + other) / 100 });
  const spp = months.reduce((sum, row) => sum + row.spp, 0);
  const other = months.reduce((sum, row) => sum + row.other, 0);
  return {
    transactions,
    ...toTotals(spp, other),
    months: months.map(({ name, count, spp, other }) => ({ name, count, ...toTotals(spp, other) })),
    items: [...items.values()].map(({ name, count, cents }) => ({ name, count, value: cents / 100 }))
      .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, 'id')),
  };
};

export const buildBillingStatus = (payments, santri, year, month) => {
  const byOwner = new Map();
  for (const payment of payments) {
    if (payment.status !== 'paid' || payment.deleted_at) continue;
    if (!String(payment.catatan || '').toLowerCase().includes('spp') || Number(payment.tahun) !== year) continue;
    if (month !== 'all' && Number(payment.bulan) !== month) continue;
    const entry = byOwner.get(payment.santri_id) || { amounts: [], latestDate: '' };
    entry.amounts.push(payment.jumlah);
    if (payment.tanggal_pembayaran > entry.latestDate) entry.latestDate = payment.tanggal_pembayaran;
    byOwner.set(payment.santri_id, entry);
  }
  return santri.filter((owner) => owner.status === 'Aktif').map((owner) => {
    const entry = byOwner.get(owner.id);
    return {
      ...owner,
      status_spp: entry ? 'Sudah Bayar' : 'Belum Bayar',
      jumlah: moneyTotal(entry?.amounts || []),
      tanggal_pembayaran: entry?.latestDate || '',
    };
  });
};

export const makeItemPaymentRows = (payments, santri) => {
  const owners = new Map(santri.map((owner) => [owner.id, owner]));
  return payments.map((payment) => {
    const owner = owners.get(payment.santri_id);
    return {
      ...payment,
      nama_lengkap: owner?.nama_lengkap || 'Santri Tidak Ditemukan',
      sesi_mengaji: owner?.sesi_mengaji || '—',
      periode_tagihan: formatPaymentPeriod(payment.bulan, payment.tahun),
    };
  });
};
