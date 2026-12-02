import { formatPeriodRupiah } from '@/lib/paymentPeriodRecap';
import PaymentPeriodExportButtons from './PaymentPeriodExportButtons';

const headers = ['Bulan', 'Transaksi', 'Pemasukan SPP', 'Pemasukan Non-SPP', 'Total Pemasukan'];

export default function AnnualPaymentRecap({ year, recap }) {
  const totals = ['Total', recap.transactions.length, recap.spp, recap.other, recap.total];
  const rows = recap.months.map((month) => [month.name, month.count, month.spp, month.other, month.total]);
  const report = {
    title: 'Rekap Pembayaran Tahunan',
    period: 'Januari–Desember ' + year,
    basis: 'Berdasarkan tanggal pembayaran',
    filename: 'rekap-pembayaran-tahunan-' + year,
    tables: [{
      name: 'Pemasukan Bulanan', headers, rows: [...rows, totals],
      currency: [2, 3, 4], widths: [22, 16, 24, 24, 26],
    }],
  };
  return (
    <section className="space-y-5" aria-labelledby="annual-payment-heading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 id="annual-payment-heading" className="text-lg font-bold">Pemasukan Januari–Desember {year}</h3>
          <p className="text-sm text-muted-foreground">Ringkasan berdasarkan tanggal pembayaran.</p>
        </div>
        <PaymentPeriodExportButtons report={report} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[['Total Pemasukan', formatPeriodRupiah(recap.total)], ['Pemasukan SPP', formatPeriodRupiah(recap.spp)], ['Jumlah Transaksi', recap.transactions.length]].map(([label, value]) => (
          <article className="admin-stat-card admin-stat-card--accent" key={label}>
            <p className="admin-stat-card-label">{label}</p>
            <p className="admin-stat-card-value daily-recap-value">{value}</p>
          </article>
        ))}
      </div>
      {!recap.transactions.length && <p role="status" className="text-sm text-muted-foreground">Belum ada pembayaran untuk tahun {year}.</p>}
      <div className="admin-table-shell">
        <div className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px]" tabIndex={0} role="region" aria-label="Rincian pemasukan per bulan">
          <table className="min-w-[570px]">
            <thead><tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead>
            <tbody>{rows.map(([name, count, ...amounts]) => (
              <tr key={name}><td className="font-medium">{name}</td><td>{count}</td>{amounts.map((amount, index) => <td key={index} className="whitespace-nowrap tabular-nums">{formatPeriodRupiah(amount)}</td>)}</tr>
            ))}</tbody>
            <tfoot className="bg-muted/40 font-bold [&_td]:px-4 [&_td]:py-3"><tr><td>{totals[0]}</td><td>{totals[1]}</td>{totals.slice(2).map((amount, index) => <td key={index} className="whitespace-nowrap tabular-nums">{formatPeriodRupiah(amount)}</td>)}</tr></tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}
