import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Loader2, Lock, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import { buildJourney, JOURNEY_RATINGS, STAGE_STATUS } from '@/lib/hafalanJourney';
import { fetchSantriJourney, saveJourneyStage } from '@/lib/hafalanJourneyAdapters';
import { PinIcon, STAGE_COLORS, StageIcon } from '@/components/dashboard/assistant/JourneyCards';

// Data perjalanan satu santri: dimuat saat jenis kartu "perjalanan" dipilih, lalu diperbarui
// secara optimistis tiap kali guru mengubah status atau penilaian satu tahap.
export const useSantriJourney = (santriId, enabled) => {
  const [source, setSource] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savingKey, setSavingKey] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!enabled || !santriId) { setSource(null); return undefined; }
    let active = true;
    setIsLoading(true);
    setError(null);
    fetchSantriJourney(santriId)
      .then((res) => { if (active) setSource(res); })
      .catch((err) => { if (active) { setSource(null); setError(err.message || 'Data hafalan gagal dimuat.'); } })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [santriId, enabled, reloadTick]);

  const journey = useMemo(() => (source
    ? buildJourney({ items: source.items, progress: source.progress, stageRows: source.stageRows })
    : null), [source]);

  const saveStage = useCallback(async (stageKey, change) => {
    if (!source) return;
    const previous = source.stageRows;
    const existing = previous.find((row) => row.stage === stageKey);
    const nextRows = existing
      ? previous.map((row) => (row.stage === stageKey ? { ...row, ...change } : row))
      : [...previous, { stage: stageKey, status: null, rating: null, ...change }];
    setSource((s) => ({ ...s, stageRows: nextRows }));
    setSavingKey(stageKey);
    try {
      await saveJourneyStage(santriId, stageKey, change);
    } catch (err) {
      setSource((s) => ({ ...s, stageRows: previous }));
      toast({ title: 'Perubahan belum tersimpan', description: err.message, variant: 'destructive' });
    } finally {
      setSavingKey(null);
    }
  }, [source, santriId]);

  return { journey, isLoading, error, stageError: source?.stageError || null, savingKey, saveStage, reload: () => setReloadTick((t) => t + 1) };
};

const RATING_STYLE = {
  sangat_kuat: 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200',
  kuat: 'border-sky-500 bg-sky-50 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200',
  perlu_diperbaiki: 'border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200',
};
const RATING_BOX = { sangat_kuat: 'border-emerald-600 bg-emerald-600', kuat: 'border-sky-600 bg-sky-600', perlu_diperbaiki: 'border-amber-600 bg-amber-600' };

// Titik tahap memakai warna tahap yang sama dengan poster (spektrum enam warna).
const StageNode = ({ stage, status }) => {
  const c = STAGE_COLORS[stage];
  const style = status === 'tuntas' ? { background: c.solid, borderColor: c.solid, color: '#fff' }
    : status === 'proses' ? { borderColor: c.solid, color: c.solid } : undefined;
  return (
    <span aria-hidden="true" style={style} className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2',
      status === 'proses' && 'bg-background',
      status === 'belum' && 'border-dashed border-slate-300 bg-muted text-slate-400 dark:border-slate-600')}>
      <StageIcon stage={stage} size={20} stroke={2} />
    </span>
  );
};

const segmentClass = (active) => cn(
  'min-h-[40px] rounded-lg px-2.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60',
  active ? 'bg-background text-foreground shadow-sm' : 'text-foreground/70 hover:text-foreground',
);

// Pengaturan isi kartu sebelum dijadikan poster: teks tampilan (hanya di kartu) serta status dan
// penilaian tiap tahap (tersimpan ke data santri).
const JourneyEditor = ({ state, info, onInfoChange }) => {
  const { journey, isLoading, error, stageError, savingKey, saveStage, reload } = state;
  const setField = (key) => (e) => onInfoChange({ ...info, [key]: e.target.value });

  if (isLoading && !journey) {
    return <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Memuat perjalanan hafalan…</p>;
  }
  if (error) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive" role="alert">
        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" /> <span className="flex-1">{error}</span>
        <Button type="button" size="sm" variant="outline" onClick={reload}><RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> Coba lagi</Button>
      </div>
    );
  }
  if (!journey) return null;
  const hereIndex = journey.currentIndex === -1 ? journey.stages.length - 1 : journey.currentIndex;

  return (
    <div className="space-y-4">
      <fieldset className="grid gap-3 rounded-2xl border border-border/70 p-3 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium">Informasi di kartu</legend>
        <div className="grid gap-1.5 sm:col-span-2">
          <Label htmlFor="journey-judul">Judul</Label>
          <Input id="journey-judul" maxLength={40} value={info.judul} onChange={setField('judul')} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="journey-nama">Nama di kartu</Label>
          <Input id="journey-nama" maxLength={40} value={info.nama} onChange={setField('nama')} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="journey-sub">Keterangan</Label>
          <Input id="journey-sub" maxLength={48} value={info.subjudul} onChange={setField('subjudul')} placeholder="Contoh: Kelas Al-Fatih" />
        </div>
        <div className="flex items-center justify-between gap-3 sm:col-span-2">
          <Label htmlFor="journey-rating" className="font-normal">Tampilkan penilaian di poster</Label>
          <Switch id="journey-rating" checked={info.showRating} onCheckedChange={(v) => onInfoChange({ ...info, showRating: v })} />
        </div>
      </fieldset>

      <section aria-labelledby="journey-stages-title" className="rounded-2xl border border-border/70">
        <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/70 px-3 py-2.5">
          <h4 id="journey-stages-title" className="text-sm font-semibold">Tahap & penilaian</h4>
          <span className="text-xs text-muted-foreground">{journey.tuntas} dari {journey.total} tahap tuntas · {journey.persen}%</span>
        </header>
        {stageError && (
          <p className="flex items-start gap-2 border-b border-border/70 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-200" role="alert">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Status tahap dan penilaian belum dapat dibaca ({stageError}). Perubahan mungkin gagal disimpan.
          </p>
        )}
        <ol className="divide-y divide-border/70">
          {journey.stages.map((stage, index) => {
            const saving = savingKey === stage.key;
            const canRate = stage.status === 'tuntas';
            return (
              <li key={stage.key} className="grid gap-2.5 px-3 py-3">
                <div className="flex items-center gap-3">
                  <StageNode stage={stage.key} status={stage.status} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Tahap {index + 1}</p>
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      <span className="truncate">{stage.label}</span>
                      {index === hereIndex && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-white dark:text-slate-900">
                          <PinIcon size={11} /> Posisi santri
                        </span>
                      )}
                    </p>
                  </div>
                  {saving
                    ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-label="Menyimpan" />
                    : stage.manual ? null : (
                      <span className="text-right text-xs text-muted-foreground">
                        {stage.total ? `${stage.hafal}/${stage.total} item hafal` : 'Belum ada item'}<br />
                        <span className="font-medium text-foreground/80">Otomatis dari nilai hafalan</span>
                      </span>
                    )}
                </div>

                {stage.manual && (
                  <div className="inline-flex w-full rounded-xl bg-muted/70 p-1 sm:w-auto" role="radiogroup" aria-label={`Status ${stage.label}`}>
                    {STAGE_STATUS.map((opt) => (
                      <button key={opt.value} type="button" role="radio" aria-checked={stage.status === opt.value} disabled={saving}
                        onClick={() => stage.status !== opt.value && saveStage(stage.key, { status: opt.value })}
                        className={cn(segmentClass(stage.status === opt.value), 'flex-1 sm:flex-none')}>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {canRate ? (
                  <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={`Penilaian ${stage.label}`}>
                    {JOURNEY_RATINGS.map((opt) => {
                      const on = stage.rating === opt.value;
                      return (
                        <button key={opt.value} type="button" role="radio" aria-checked={on} disabled={saving}
                          onClick={() => saveStage(stage.key, { rating: on ? null : opt.value })}
                          className={cn('flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60',
                            on ? RATING_STYLE[opt.value] : 'border-border bg-background text-foreground/75 hover:bg-muted')}>
                          <span aria-hidden="true" className={cn('flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border-2 text-white', on ? RATING_BOX[opt.value] : 'border-slate-300 dark:border-slate-600')}>
                            {on && <Check className="h-3 w-3" strokeWidth={3.5} />}
                          </span>
                          <span className="text-left leading-tight">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Penilaian terbuka setelah tahap ini tuntas.</p>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
};

export default JourneyEditor;
