import { useRef, useState } from 'react';
import { Download, FileSpreadsheet, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { loadDailyReportBranding } from '@/lib/dailyPaymentReportBranding';

export default function PaymentPeriodExportButtons({ report }) {
  const busy = useRef(false);
  const [formatInProgress, setFormatInProgress] = useState('');

  const download = async (format) => {
    if (busy.current) return;
    busy.current = true;
    setFormatInProgress(format);
    try {
      const [{ downloadPaymentPeriodReport }, branding] = await Promise.all([
        import('@/lib/paymentPeriodExports'),
        loadDailyReportBranding(),
      ]);
      await downloadPaymentPeriodReport({ ...report, branding }, format);
    } catch {
      toast({ title: 'Unduhan gagal', description: 'Coba unduh laporan kembali.', variant: 'destructive' });
    } finally {
      busy.current = false;
      setFormatInProgress('');
    }
  };

  return (
    <div className="flex flex-wrap gap-2" aria-busy={Boolean(formatInProgress)}>
      {[['pdf', 'Unduh PDF', Download], ['xlsx', 'Unduh Excel', FileSpreadsheet]].map(([format, label, Icon]) => (
        <Button key={format} type="button" variant={format === 'pdf' ? 'default' : 'outline'}
          disabled={!report || Boolean(formatInProgress)} onClick={() => download(format)}>
          {formatInProgress === format ? <Loader2 className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Icon className="mr-2 h-4 w-4" aria-hidden="true" />}
          {formatInProgress === format ? 'Menyiapkan…' : label}
        </Button>
      ))}
    </div>
  );
}
