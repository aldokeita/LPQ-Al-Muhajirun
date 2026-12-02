import { useEffect, useState } from 'react';
import { getLocalDateString } from '@/lib/attendanceAdapters';
import { fetchTodayKioskStats } from '@/lib/attendanceKioskStats';

export function useAttendanceKioskStats(enabled, scan) {
  const [stats, setStats] = useState(null);
  const lastRecordedScan = scan?.type === 'success' && scan.role === 'santri' ? scan : null;

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    let pending = false;
    const refresh = async () => {
      if (pending) return;
      pending = true;
      try {
        const data = await fetchTodayKioskStats(getLocalDateString());
        if (active) setStats(data);
      } catch {
        if (active) setStats(null);
      } finally {
        pending = false;
      }
    };
    refresh();
    const timer = setInterval(refresh, 60_000);
    return () => { active = false; clearInterval(timer); };
  }, [enabled, lastRecordedScan]);

  return stats;
}
