
import React, { useState, useEffect, useMemo } from 'react';
import { PieChart, Pie, Cell, Sector, ResponsiveContainer } from 'recharts';
import { CheckCircle, XCircle, Search, Calendar, TrendingUp, PieChart as PieChartIcon, ListChecks, DollarSign, CalendarDays } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { attachRelated, queryAll } from '@/lib/dataClient';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from '@/components/ui/skeleton';
import { MONTH_NAMES, monthNumberToName, selectedMonthToNumber } from '@/lib/paymentAdapters';
import { resolveAvatarRecords } from '@/lib/storageAdapters';
import DailyPaymentRecap from './DailyPaymentRecap';
import AnnualPaymentRecap from './AnnualPaymentRecap';
import PaymentPeriodExportButtons from './PaymentPeriodExportButtons';
import { buildBillingStatus, buildReceiptRecap, formatRecapDate, makeItemPaymentRows, moneyTotal, receiptItemName } from '@/lib/paymentPeriodRecap';
import { getJakartaDateParts, getPaymentDateParts } from '@/lib/dailyPaymentRecap';

const months = MONTH_NAMES;
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF19A3'];

const renderActiveShape = (props) => {
  const RADIAN = Math.PI / 180;
  const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 10) * cos;
  const sy = cy + (outerRadius + 10) * sin;
  const mx = cx + (outerRadius + 30) * cos;
  const my = cy + (outerRadius + 30) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 22;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  return (
    <g>
      <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill}>{payload.name}</text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius} startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} startAngle={startAngle} endAngle={endAngle} innerRadius={outerRadius + 6} outerRadius={outerRadius + 10} fill={fill} />
      <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" />
      <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} textAnchor={textAnchor} fill="#333" className="dark:fill-gray-300">
        {`Rp ${value.toLocaleString('id-ID')}`}
      </text>
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} dy={18} textAnchor={textAnchor} fill="#999">
        {`(${(percent * 100).toFixed(2)}%)`}
      </text>
    </g>
  );
};

const PaymentRecap = () => {
  const [allPayments, setAllPayments] = useState([]);
  const [allSantri, setAllSantri] = useState([]);
  
  const [activePieIndex, setActivePieIndex] = useState(0);

  const [selectedYear, setSelectedYear] = useState(() => getJakartaDateParts().year);
  const [selectedMonth, setSelectedMonth] = useState(() => String(getJakartaDateParts().month - 1));
  const [selectedItem, setSelectedItem] = useState('');
  const [availableYears, setAvailableYears] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [activeTab, setActiveTab] = useState("status");
  const [recapView, setRecapView] = useState('monthly');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const { data: paymentData, error: paymentError } = await queryAll({
          table: 'payments',
          columns: ['id', 'santri_id', 'jumlah', 'tanggal_pembayaran', 'catatan', 'bulan', 'tahun', 'status', 'metode_pembayaran', 'transaction_id', 'created_at', 'deleted_at'],
          filters: [
            { column: 'status', op: 'eq', value: 'paid' },
            { column: 'deleted_at', op: 'is_null' },
          ],
          order: [{ column: 'tanggal_pembayaran', ascending: false }],
        });

        const { data: santriRows, error: santriError } = await queryAll({
          table: 'santri',
          columns: ['id', 'nama_lengkap', 'nomor_induk_qiroati', 'kategori', 'status', 'sesi_mengaji', 'foto_url', 'avatar_path', 'rfid_tag', 'current_class_id'],
        });
        // current_class:classes!...(nama_kelas) dulu ikut lewat join bersarang.
        const santriData = santriError ? null : await attachRelated(santriRows, {
          foreignKey: 'current_class_id',
          table: 'classes',
          columns: ['id', 'nama_kelas'],
          as: 'current_class',
        });

        if (paymentError || santriError) {
          setLoadError(true);
          toast({ title: "Error", description: "Gagal memuat data.", variant: "destructive" });
          return;
        }

        const resolvedSantri = await resolveAvatarRecords(santriData, { ownerType: 'santri' });
        setAllPayments(paymentData || []);
        setAllSantri(resolvedSantri);
        
        const currentYear = getJakartaDateParts().year;
        const years = [...new Set([currentYear, ...(paymentData || []).flatMap((payment) =>
          [Number(payment.tahun), getPaymentDateParts(payment.tanggal_pembayaran)?.year]
        )])].filter(Boolean).sort((a, b) => b - a);
        setAvailableYears(years);
        
        setSelectedYear((current) => years.includes(current) ? current : (years[0] || currentYear));
        
      } catch (error) {
        setLoadError(true);
        toast({ title: "Error", description: "Terjadi kesalahan tidak terduga.", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const recapData = useMemo(() => buildBillingStatus(
    allPayments, allSantri, selectedYear, selectedMonthToNumber(selectedMonth),
  ), [allPayments, allSantri, selectedYear, selectedMonth]);
  const annualRecap = useMemo(() => buildReceiptRecap(allPayments, selectedYear), [allPayments, selectedYear]);
  const monthlyReceipts = useMemo(() => selectedMonth === 'all' ? annualRecap :
    buildReceiptRecap(allPayments, selectedYear, selectedMonthToNumber(selectedMonth)),
  [allPayments, annualRecap, selectedYear, selectedMonth]);
  const itemRecapData = monthlyReceipts.items;
  const activeItem = itemRecapData.some((item) => item.name === selectedItem) ? selectedItem : itemRecapData[0]?.name;
  const itemDetailData = useMemo(() => makeItemPaymentRows(
    monthlyReceipts.transactions.filter((payment) => receiptItemName(payment.catatan) === activeItem), allSantri,
  ), [activeItem, allSantri, monthlyReceipts]);
  const pieIndex = Math.min(activePieIndex, itemRecapData.length - 1);
  const filteredRecapData = useMemo(() => {
    let sortedData = [...recapData];
    if (searchQuery) {
        sortedData = sortedData.filter(item => item.nama_lengkap.toLowerCase().includes(searchQuery.toLowerCase()) || (item.rfid_tag && item.rfid_tag.toLowerCase().includes(searchQuery.toLowerCase())));
    }
    if (sortConfig.key) {
        sortedData.sort((a, b) => {
            if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
            if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }
    return sortedData;
  }, [recapData, searchQuery, sortConfig]);
  
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };
  
  const onPieEnter = (_, index) => setActivePieIndex(index);

  const totalPaid = useMemo(() => recapData.filter(s => s.status_spp === 'Sudah Bayar').length, [recapData]);
  const totalUnpaid = useMemo(() => recapData.filter(s => s.status_spp === 'Belum Bayar').length, [recapData]);
  
  const totalIncome = useMemo(() => moneyTotal(recapData.map((row) => row.jumlah)), [recapData]);
  const period = (selectedMonth === 'all' ? 'Semua Bulan' : monthNumberToName(selectedMonthToNumber(selectedMonth))) + ' ' + selectedYear;
  const filename = 'rekap-pembayaran-bulanan-' + selectedYear + '-' + (selectedMonth === 'all' ? 'semua-bulan' : String(Number(selectedMonth) + 1).padStart(2, '0'));
  const monthlyReport = recapView !== 'monthly' ? null : activeTab === 'status' ? {
    title: 'Rekap Bulanan · Status Pembayaran SPP', period,
    basis: selectedMonth === 'all' ? 'Tagihan · Sudah bayar minimal sekali' : 'Berdasarkan periode tagihan',
    filename: filename + '-status-spp',
    tables: [
      { name: 'Ringkasan', headers: ['Indikator', 'Jumlah Santri', 'Nominal'], widths: [42, 22, 29], currency: [2],
        rows: [['Santri Sudah Bayar SPP', totalPaid], ['Santri Belum Bayar SPP', totalUnpaid], ['Total Pemasukan SPP', null, totalIncome]] },
      { name: 'Status Pembayaran SPP', headers: ['No', 'Nama Santri', 'Sesi', 'Status', 'Jumlah', 'Tanggal Bayar Terakhir'],
        widths: [8, 40, 15, 20, 22, 25], currency: [4],
        rows: recapData.map((row, index) => [index + 1, row.nama_lengkap, row.sesi_mengaji, row.status_spp, row.jumlah, formatRecapDate(row.tanggal_pembayaran)]) },
    ],
  } : {
    title: 'Rekap Bulanan · Pemasukan per Item', period, basis: 'Berdasarkan tanggal pembayaran',
    filename: filename + '-per-item',
    tables: [
      { name: 'Pemasukan per Item', headers: ['Item', 'Jumlah Transaksi', 'Nominal'], widths: [48, 22, 30], currency: [2],
        rows: [...itemRecapData.map((item) => [item.name, item.count, item.value]),
          ['Total', monthlyReceipts.transactions.length, monthlyReceipts.total]] },
      { name: 'Detail Transaksi', headers: ['Item', 'Nama Santri', 'Sesi', 'Nominal', 'Tanggal Bayar', 'Periode Tagihan'],
        widths: [33, 38, 14, 24, 18, 24], currency: [3],
        rows: makeItemPaymentRows(monthlyReceipts.transactions, allSantri).map((row) =>
          [receiptItemName(row.catatan), row.nama_lengkap, row.sesi_mengaji, Number(row.jumlah || 0), formatRecapDate(row.tanggal_pembayaran), row.periode_tagihan]) },
    ],
  };

  const tabs = [
    { id: 'status', label: 'Status Pembayaran SPP', icon: ListChecks },
    { id: 'item', label: 'Rekap per Item', icon: PieChartIcon },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="admin-panel-header">
          <div className="flex items-center gap-3">
            <div className="admin-panel-header-icon"><DollarSign /></div>
            <div className="admin-panel-header-text"><h2>Rekap Pembayaran</h2><p>Memuat data...</p></div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></div><Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <div className="admin-panel-header">
            <div className="flex items-center gap-3">
                <div className="admin-panel-header-icon"><DollarSign /></div>
                <div className="admin-panel-header-text">
                    <h2>Rekap Pembayaran</h2>
                    <p>Pantau status SPP dan pemasukan harian, bulanan, serta tahunan.</p>
                </div>
            </div>
            {!loadError && recapView !== 'daily' && <div className="admin-panel-header-actions">
                <Select value={selectedYear.toString()} onValueChange={(val) => setSelectedYear(Number(val))}>
                    <SelectTrigger className="w-[120px]" aria-label="Tahun rekap"><SelectValue /></SelectTrigger>
                    <SelectContent>{availableYears.map(year => <SelectItem key={year} value={year.toString()}>{year}</SelectItem>)}</SelectContent>
                </Select>
                {recapView === 'monthly' && <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger className="w-[150px]" aria-label="Bulan rekap"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Semua Bulan</SelectItem>
                        {months.map((month, index) => <SelectItem key={month} value={index.toString()}>{month}</SelectItem>)}
                    </SelectContent>
                </Select>}
            </div>}
        </div>

        <div className="flex justify-center">
          <div className="admin-segmented-control max-w-full flex-wrap justify-center" role="tablist" aria-label="Jenis rekap pembayaran">
            <button type="button" role="tab" aria-selected={recapView === 'monthly'} onClick={() => setRecapView('monthly')} className={`admin-segmented-control-item ${recapView === 'monthly' ? 'active' : ''}`}>
              <PieChartIcon className="h-4 w-4" aria-hidden="true" />Rekap Bulanan
            </button>
            <button type="button" role="tab" aria-selected={recapView === 'daily'} onClick={() => setRecapView('daily')} className={`admin-segmented-control-item ${recapView === 'daily' ? 'active' : ''}`}>
              <CalendarDays className="h-4 w-4" aria-hidden="true" />Rekap Harian
            </button>
            <button type="button" role="tab" aria-selected={recapView === 'annual'} onClick={() => setRecapView('annual')} className={`admin-segmented-control-item ${recapView === 'annual' ? 'active' : ''}`}>
              <Calendar className="h-4 w-4" aria-hidden="true" />Rekap Tahunan
            </button>
          </div>
        </div>

        {loadError ? (
          <p role="alert" className="rounded-xl border p-4 text-sm text-destructive">Data pembayaran gagal dimuat. Muat ulang halaman untuk mencoba kembali.</p>
        ) : recapView === 'daily' ? (
          <DailyPaymentRecap payments={allPayments} santri={allSantri} />
        ) : recapView === 'annual' ? (
          <AnnualPaymentRecap year={selectedYear} recap={annualRecap} />
        ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex justify-center mb-6">
                <div className="admin-segmented-control">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`admin-segmented-control-item ${activeTab === tab.id ? 'active' : ''}`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>
            
            <TabsContent value="status" className="mt-6 animate-in fade-in-50 slide-in-from-bottom-2 duration-300">
                <div className="flex flex-col md:flex-row gap-4 justify-between mb-4">
                    <div className="relative w-full md:w-1/3"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /><Input placeholder="Cari nama atau RFID..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 rounded-lg" /></div>
                    <PaymentPeriodExportButtons report={monthlyReport} />
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 p-4 rounded-xl mb-4 text-sm text-blue-800 dark:text-blue-300">
                    <TrendingUp className="w-4 h-4 inline-block mr-2"/>
                    Status tagihan untuk <strong>{period}</strong>. {selectedMonth === 'all' && 'Sudah bayar berarti ada minimal satu pembayaran SPP selama tahun tersebut.'}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    <div className="admin-stat-card admin-stat-card--accent">
                        <p className="admin-stat-card-label">Santri Sudah Bayar SPP</p>
                        <p className="admin-stat-card-value">{totalPaid}</p>
                    </div>
                    <div className="admin-stat-card" style={{ borderColor: 'hsl(0 84% 60% / 0.2)', backgroundColor: 'hsl(0 84% 60% / 0.04)' }}>
                        <p className="admin-stat-card-label">Santri Belum Bayar SPP</p>
                        <p className="admin-stat-card-value">{totalUnpaid}</p>
                    </div>
                    <div className="admin-stat-card admin-stat-card--amber">
                        <p className="admin-stat-card-label">Total Pemasukan SPP</p>
                        <p className="admin-stat-card-value">Rp {totalIncome.toLocaleString('id-ID')}</p>
                    </div>
                </div>

                <div className="admin-table-shell">
                    <div className="admin-table-scroll" style={{ maxHeight: '500px' }}>
                        <table>
                            <thead><tr>
                                <th>No</th>
                                <th colSpan={2}>Nama Santri</th>
                                <th className="cursor-pointer" onClick={() => handleSort('sesi_mengaji')}>Sesi</th>
                                <th className="cursor-pointer" onClick={() => handleSort('status_spp')}>Status</th>
                                <th>Jumlah</th>
                                <th className="cursor-pointer" onClick={() => handleSort('tanggal_pembayaran')}>Tanggal Bayar</th>
                            </tr></thead>
                            <tbody>{filteredRecapData.map((item, index) => (<tr key={item.id}>
                                <td>{index + 1}</td>
                                <td><Avatar className="w-8 h-8"><AvatarImage src={item.foto_url} alt={item.nama_lengkap} /><AvatarFallback>{item.nama_lengkap.charAt(0)}</AvatarFallback></Avatar></td>
                                <td className="font-medium">{item.nama_lengkap}</td>
                                <td>{item.sesi_mengaji}</td>
                                <td>{item.status_spp === 'Sudah Bayar' ? (<span className="admin-status-badge admin-status-badge--success"><CheckCircle className="w-3 h-3"/> Lunas</span>) : (<span className="admin-status-badge admin-status-badge--danger"><XCircle className="w-3 h-3"/> Belum</span>)}</td>
                                <td>{item.jumlah > 0 ? `Rp ${item.jumlah.toLocaleString('id-ID')}` : '-'}</td>
                                <td>{formatRecapDate(item.tanggal_pembayaran)}</td>
                            </tr>))}</tbody>
                        </table>
                    </div>
                </div>
            </TabsContent>

            <TabsContent value="item" className="mt-6 space-y-6 animate-in fade-in-50 slide-in-from-bottom-2 duration-300">
                <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">Periode {period}, berdasarkan tanggal pembayaran.</p>
                        <PaymentPeriodExportButtons report={monthlyReport} />
                    </div>
                    <div className="text-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900/50 dark:to-blue-900/20 p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Calendar className="w-5 h-5 text-primary" />
                          <h3 className="text-xl font-bold">Total Pemasukan per Item</h3>
                        </div>
                        <p className="text-muted-foreground mb-6">
                            Total: <span className="text-primary font-bold text-lg">
                                Rp {monthlyReceipts.total.toLocaleString('id-ID')}
                            </span>
                        </p>
                        {monthlyReceipts.total > 0 && (
                          <div className="h-[320px] w-full max-w-2xl mx-auto">
                            <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    activeIndex={pieIndex}
                                    activeShape={renderActiveShape} 
                                    data={itemRecapData} 
                                    cx="50%" 
                                    cy="50%" 
                                    innerRadius="40%"
                                    outerRadius="58%"
                                    fill="#8884d8" 
                                    dataKey="value" 
                                    onMouseEnter={onPieEnter}
                                >
                                    {itemRecapData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                                </Pie>
                            </PieChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                    </div>
                    {activeItem ? <div>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                            <Select value={activeItem} onValueChange={setSelectedItem}><SelectTrigger className="w-full sm:w-[280px] rounded-lg" aria-label="Item pembayaran"><SelectValue /></SelectTrigger><SelectContent>{itemRecapData.map(({ name }) => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select>
                        </div>
                        <div className="admin-table-shell">
                            <div className="admin-table-scroll" style={{ maxHeight: '500px' }}>
                                <table>
                                    <thead><tr><th>No</th><th>Nama Santri</th><th>Sesi</th><th>Jumlah</th><th>Tanggal</th><th>Tagihan</th></tr></thead>
                                    <tbody>
                                        {itemDetailData.map((item, index) => (
                                            <tr key={item.id}>
                                                <td>{index + 1}</td>
                                                <td className="font-medium">{item.nama_lengkap}</td>
                                                <td>{item.sesi_mengaji}</td>
                                                <td className="text-right font-mono font-semibold text-green-600 dark:text-green-400">
                                                    Rp {(item.jumlah || 0).toLocaleString('id-ID')}
                                                </td>
                                                <td className="text-center">{formatRecapDate(item.tanggal_pembayaran)}</td>
                                                <td className="text-center"><span className="admin-status-badge admin-status-badge--info">{item.periode_tagihan}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div> : <p role="status" className="text-sm text-muted-foreground">Belum ada pembayaran untuk periode ini.</p>}
                  </>
            </TabsContent>
        </Tabs>
        )}
    </div>
  );
};

export default PaymentRecap;
