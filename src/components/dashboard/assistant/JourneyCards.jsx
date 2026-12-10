import React from 'react';
import { fillPesan } from '@/lib/santriCards';
import { ratingLabel, statusLabel } from '@/lib/hafalanJourney';
import { ARABIC, CARD_H, CARD_W, ContactFooter, initialsOf, SANS } from '@/components/dashboard/assistant/SantriCards';

// Poster Peta Perjalanan Hafalan, 540×675 (diekspor 2× menjadi 1080×1350, rasio 4:5).
// Arah visual: minimalis, modern, penuh warna. Setiap tahap punya warna sendiri sehingga
// perjalanan terbaca sebagai spektrum. Warna ditulis langsung agar ekspor sama di mode terang
// maupun gelap. Hanya bobot Outfit 400/500/700/800 yang ditanam saat ekspor.

export const STAGE_COLORS = {
  doa: { solid: '#FF5D5D', tint: '#FFE4E1', deep: '#B42A2A' },
  sholat: { solid: '#FF9F1C', tint: '#FFEDD2', deep: '#9A5200' },
  surat: { solid: '#2EC27E', tint: '#D9F5E7', deep: '#12744A' },
  gharib: { solid: '#1FB6D5', tint: '#D7F3FA', deep: '#0A6F87' },
  tajwid: { solid: '#4F6BFF', tint: '#E1E6FF', deep: '#2B40C4' },
  finishing: { solid: '#A259FF', tint: '#EEE3FF', deep: '#6A2BC2' },
};
const colorOf = (key) => STAGE_COLORS[key] || STAGE_COLORS.surat;

const RATING_LEVEL = { sangat_kuat: 3, kuat: 2, perlu_diperbaiki: 1 };

// Ikon khas setiap tahap (garis 24×24): tangan berdoa, mihrab sajadah, mushaf terbuka,
// huruf ghain (gharib), huruf ta (tajwid), dan toga wisuda (finishing).
const STAGE_ICON_PATHS = {
  doa: (
    <>
      <path d="M12 20c-4 0-7-2.8-7.5-6.8L4 8.8a1.3 1.3 0 0 1 2.5-.6L8 12.5" />
      <path d="M12 20c4 0 7-2.8 7.5-6.8l.5-4.4a1.3 1.3 0 0 0-2.5-.6L16 12.5" />
      <path d="M12 20v-6" />
      <path d="M12 3.5v3.5M10.25 5.25h3.5" />
    </>
  ),
  sholat: (
    <>
      <path d="M6 20.5V10a6 6 0 0 1 12 0v10.5" />
      <path d="M9.5 20.5V13a2.5 2.5 0 0 1 5 0v7.5" />
      <path d="M4 20.5h16" />
    </>
  ),
  surat: (
    <>
      <path d="M12 7c-2-1.6-5-2-8-1.5V19c3-.5 6-.1 8 1.5 2-1.6 5-2 8-1.5V5.5C17 5 14 5.4 12 7z" />
      <path d="M12 7v13.5" />
    </>
  ),
  // Huruf ghain (غ): bacaan gharib. Ukuran dan posisi diukur agar ekornya tidak terpotong kotak 24×24.
  gharib: (
    <text x="9.8" y="13.8" textAnchor="middle" fontFamily={ARABIC} fontWeight="700" fontSize="19" fill="currentColor" stroke="currentColor" strokeWidth="0.6"
      style={{ fontFamily: ARABIC }}>غ</text>
  ),
  // Huruf ta (ت): tajwid adalah ilmu melafalkan huruf dengan benar.
  tajwid: (
    <text x="12" y="18.4" textAnchor="middle" fontFamily={ARABIC} fontWeight="700" fontSize="27" fill="currentColor" stroke="none"
      style={{ fontFamily: ARABIC }}>ت</text>
  ),
  finishing: (
    <>
      <path d="M2 9.5L12 5l10 4.5-10 4.5z" />
      <path d="M6 11.6v4c0 1.6 2.7 3 6 3s6-1.4 6-3v-4" />
      <path d="M22 9.5v5.5" />
      <circle cx="22" cy="16.2" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
};

export const StageIcon = ({ stage, size = 24, color = 'currentColor', stroke = 1.9 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block', color }}>
    {STAGE_ICON_PATHS[stage] || STAGE_ICON_PATHS.surat}
  </svg>
);

// Ikon pin kecil untuk teks "posisi santri".
export const PinIcon = ({ size = 14, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block' }}>
    <path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.4" />
  </svg>
);

// Penanda "Anda di sini": foto (atau inisial) santri melayang di atas titik yang sedang ditempuh.
const PositionMarker = ({ avatar, name, size, pin, ring, text = '#fff' }) => (
  <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <div style={{ width: size, height: size, borderRadius: 9999, boxSizing: 'border-box', border: `2.5px solid ${ring}`, background: pin, overflow: 'hidden',
      display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 14px -4px rgba(15,23,42,0.45)' }}>
      {avatar
        ? <img src={avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: size * 0.38, color: text }}>{initialsOf(name)}</span>}
    </div>
    <div style={{ width: 0, height: 0, marginTop: -1, borderLeft: '6px solid transparent', borderRight: '6px solid transparent', borderTop: `7px solid ${pin}` }} />
  </div>
);

const LOGO = '/logo-lpq-al-muhajirun.webp';
const INK = '#121419';

// Logo ringkas: lingkaran logo dan nama lembaga, tanpa ornamen.
const Mark = ({ dark }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
    <div style={{ width: 32, height: 32, borderRadius: 9999, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: dark ? 'none' : '0 0 0 1px rgba(18,20,25,0.08)' }}>
      <img src={LOGO} alt="" width={26} height={26} style={{ width: 26, height: 26, objectFit: 'contain' }} crossOrigin="anonymous" />
    </div>
    <div style={{ fontFamily: SANS, fontSize: 12.5, fontWeight: 700, letterSpacing: 0.2, color: dark ? '#fff' : INK, whiteSpace: 'nowrap' }}>LPQ Al-Muhajirun</div>
  </div>
);

// Meter penilaian tiga titik: 3 = sangat kuat, 2 = kuat, 1 = perlu diperbaiki.
const RatingMeter = ({ value, color, idle, size = 7 }) => {
  const level = RATING_LEVEL[value] || 0;
  return (
    <span aria-hidden="true" style={{ display: 'inline-flex', gap: 3 }}>
      {[1, 2, 3].map((n) => <span key={n} style={{ width: size, height: size, borderRadius: 9999, background: n <= level ? color : idle }} />)}
    </span>
  );
};

// Garis perjalanan horizontal. Ruas antara dua tahap tuntas memakai gradasi warna kedua tahap;
// ruas menuju tahap yang sedang ditempuh putus-putus dengan warna tahap itu.
const JourneyTrack = ({ stages, width, node = 46, theme, avatar, name, marker = 30, meters = false, showRating = true }) => {
  const col = width / stages.length;
  const firstOpen = stages.findIndex((s) => s.status !== 'tuntas');
  const here = firstOpen === -1 ? stages.length - 1 : firstOpen;
  const top = marker + 12;
  const lineTop = top + node / 2 - 2;
  const height = top + node + (meters ? 52 : 38);
  return (
    <div style={{ position: 'relative', width, height }}>
      {stages.slice(0, -1).map((s, i) => {
        const next = stages[i + 1];
        const a = colorOf(s.key).solid;
        const b = colorOf(next.key).solid;
        const solid = s.status === 'tuntas' && next.status === 'tuntas';
        const going = s.status === 'tuntas' && next.status === 'proses';
        return (
          <div key={`seg-${s.key}`} aria-hidden="true" style={{
            position: 'absolute', top: lineTop, left: col * i + col / 2 + node / 2 + 3, width: col - node - 6, height: 4, borderRadius: 9999,
            background: solid ? `linear-gradient(90deg, ${a}, ${b})`
              : going ? `repeating-linear-gradient(90deg, ${b} 0 5px, transparent 5px 9px)`
                : `repeating-linear-gradient(90deg, ${theme.idleLine} 0 3px, transparent 3px 8px)`,
          }} />
        );
      })}
      {stages.map((s, i) => {
        const c = colorOf(s.key);
        const done = s.status === 'tuntas';
        const going = s.status === 'proses';
        return (
          <div key={s.key} style={{ position: 'absolute', top, left: col * i, width: col, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              {i === here && (
                <div style={{ position: 'absolute', bottom: node + 4, left: '50%', transform: 'translateX(-50%)' }}>
                  <PositionMarker avatar={avatar} name={name} size={marker} pin={theme.pin} ring={theme.pinRing} text={theme.pinText} />
                </div>
              )}
              <div style={{
                width: node, height: node, boxSizing: 'border-box', borderRadius: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: done ? c.solid : going ? theme.currentBg : theme.idleBg,
                border: done ? 'none' : going ? `3px solid ${c.solid}` : `1.5px dashed ${theme.idleBorder}`,
                boxShadow: done && theme.glow ? `0 0 22px ${c.solid}99` : going && theme.glow ? `0 0 16px ${c.solid}66` : 'none',
              }}>
                <StageIcon stage={s.key} size={node * 0.5} stroke={2} color={done ? '#ffffff' : going ? c.solid : theme.idleIcon} />
              </div>
            </div>
            <div style={{ marginTop: 9, width: col - 4, textAlign: 'center', fontFamily: SANS, fontSize: 10.5, lineHeight: 1.15, fontWeight: 700,
              color: done || going ? theme.label : theme.idleLabel }}>{s.label}</div>
            {meters && (
              <div style={{ marginTop: 6, height: 7 }}>
                {done && showRating && s.rating ? <RatingMeter value={s.rating} color={c.solid} idle={theme.meterIdle} size={6} /> : null}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const nameSize = (name, big, small) => (String(name || '').length > 18 ? small : big);
// Tanda hubung tak terputus: "Al-Fatih" tidak boleh terbelah di akhir baris.
const nameText = (name) => String(name || '').replace(/-/g, '\u2011');
const quote = (pesan, data) => `“${fillPesan(pesan, { nama: data.panggilan })}”`;
const clamp = (lines) => ({ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden' });

// Baris status/penilaian satu tahap.
const StageLine = ({ stage, showRating, ink, muted, idle }) => {
  const c = colorOf(stage.key);
  const rated = showRating && stage.status === 'tuntas' && stage.rating;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 26 }}>
      <span style={{ width: 8, height: 8, borderRadius: 9999, flexShrink: 0, background: stage.status === 'belum' ? idle : c.solid }} />
      <span style={{ flex: 1, minWidth: 0, fontSize: 12, fontWeight: 700, color: stage.status === 'belum' ? muted : ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{stage.label}</span>
      {rated && <RatingMeter value={stage.rating} color={c.solid} idle={idle} />}
      <span style={{ fontSize: 10.5, fontWeight: 500, color: muted, whiteSpace: 'nowrap', minWidth: rated ? 72 : 0, textAlign: 'right' }}>
        {rated ? ratingLabel(stage.rating) : statusLabel(stage.status)}
      </span>
    </div>
  );
};

// ===== Sentuhan Islami yang halus =====

// Rub' el hizb: bintang delapan dari dua persegi bertumpuk, dipakai samar sebagai ornamen.
const RubElHizb = ({ size, color, opacity = 0.06, stroke = 1.2, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={{ position: 'absolute', opacity, ...style }}>
    <g fill="none" stroke={color} strokeWidth={stroke}>
      <rect x="21" y="21" width="58" height="58" />
      <rect x="21" y="21" width="58" height="58" transform="rotate(45 50 50)" />
      <circle cx="50" cy="50" r="15" />
      <circle cx="50" cy="50" r="41" />
    </g>
  </svg>
);

// Doa menuntut ilmu (QS. Taha: 114) sebagai penutup kecil di dekat pesan guru.
const AYAH = 'رَبِّ زِدْنِي عِلْمًا';
const Ayah = ({ color, sub, align = 'flex-start', size = 19 }) => (
  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, justifyContent: align }}>
    <span lang="ar" dir="rtl" style={{ fontFamily: ARABIC, fontSize: size, lineHeight: 1.2, color }}>{AYAH}</span>
    <span style={{ fontFamily: SANS, fontSize: 9.5, fontWeight: 500, letterSpacing: 0.4, color: sub }}>QS. Taha: 114</span>
  </div>
);

// Lengkung mihrab untuk bingkai foto: atas setengah lingkaran, bawah sudut lembut.
const archRadius = (width, bottom) => `${width / 2}px ${width / 2}px ${bottom}px ${bottom}px`;

// Foto santri berukuran besar: titik fokus poster agar wali bangga melihat anaknya. Tanpa foto,
// inisial nama tampil di atas warna tahap yang sedang ditempuh.
const BigPhoto = ({ src, name, width, height = width, radius, fallback }) => (
  <div style={{ width, height, borderRadius: radius, overflow: 'hidden', flexShrink: 0, background: fallback,
    display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    {src
      ? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      : <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: Math.min(width, height) * 0.34, letterSpacing: -1, color: '#fff' }}>{initialsOf(name)}</span>}
  </div>
);

const hereStage = (stages) => stages.find((s) => s.status !== 'tuntas') || stages[stages.length - 1];

// Cincin enam warna: tiap tahap tuntas mengisi 60 derajat dengan warnanya, sisanya warna kosong.
const spectrumRing = (stages, empty, gap = 3) => `conic-gradient(${stages.map((s, i) => {
  const from = i * 60 + gap / 2;
  const to = (i + 1) * 60 - gap / 2;
  return `${s.status === 'tuntas' ? colorOf(s.key).solid : empty} ${from}deg ${to}deg, transparent ${to}deg ${to + gap}deg`;
}).join(', ')})`;

// ===== Desain 1: Spektrum — hijau zamrud gelap berhias emas, foto bulat besar dalam cincin progres enam warna =====
const EMERALD = '#0C2B22';
const GOLD = '#D9B76A';
const CREAM = '#F4EFE2';
const CREAM_MUTED = 'rgba(244,239,226,0.62)';
export const JourneyCardSpektrum = React.forwardRef(({ data, pesan, guru, avatar }, ref) => {
  const theme = {
    currentBg: '#0F3329', idleBg: 'rgba(255,255,255,0.04)', idleBorder: 'rgba(244,239,226,0.3)', idleIcon: 'rgba(244,239,226,0.4)', idleLine: 'rgba(244,239,226,0.22)',
    label: CREAM, idleLabel: 'rgba(244,239,226,0.45)', pin: GOLD, pinRing: EMERALD, pinText: EMERALD, meterIdle: 'rgba(255,255,255,0.14)', glow: true,
  };
  const here = hereStage(data.stages);
  return (
    <div ref={ref} style={{ width: CARD_W, height: CARD_H, position: 'relative', overflow: 'hidden', color: CREAM, fontFamily: SANS,
      background: `radial-gradient(120% 75% at 18% 0%, #1A4F40 0%, #113A2F 42%, ${EMERALD} 72%, #08201A 100%)` }}>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 12, border: '1px solid rgba(217,183,106,0.38)' }} />
      <div aria-hidden="true" style={{ position: 'absolute', inset: 16, border: '1px solid rgba(217,183,106,0.14)' }} />
      <RubElHizb size={300} color={GOLD} opacity={0.12} stroke={0.7} style={{ right: -95, bottom: -70 }} />
      <div style={{ position: 'relative', height: '100%', boxSizing: 'border-box', padding: '30px 34px 20px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Mark dark />
          <div style={{ fontSize: 11, fontWeight: 500, color: CREAM_MUTED }}>{data.tanggal}</div>
        </div>

        <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 22 }}>
          <div style={{ width: 188, height: 188, borderRadius: 9999, padding: 9, boxSizing: 'border-box', flexShrink: 0, background: spectrumRing(data.stages, 'rgba(244,239,226,0.13)'),
            boxShadow: '0 18px 40px rgba(0,0,0,0.28)' }}>
            <div style={{ width: '100%', height: '100%', borderRadius: 9999, padding: 5, boxSizing: 'border-box', background: '#123B30' }}>
              <BigPhoto src={avatar} name={data.nama} width={160} radius={9999} fallback={colorOf(here.key).solid} />
            </div>
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 1.8, textTransform: 'uppercase', color: GOLD }}>{data.judul}</div>
            <div style={{ marginTop: 6, fontSize: nameSize(data.nama, 31, 24), lineHeight: 1.04, fontWeight: 800, letterSpacing: -1.1 }}>{nameText(data.nama)}</div>
            {data.subjudul && <div style={{ marginTop: 6, fontSize: 13, color: CREAM_MUTED }}>{data.subjudul}</div>}
            <div style={{ marginTop: 12, width: 44, height: 1, background: GOLD, opacity: 0.7 }} />
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 46, lineHeight: 0.9, fontWeight: 800, letterSpacing: -2 }}>{data.tuntas}<span style={{ fontSize: 20, letterSpacing: -0.5, color: GOLD }}>/{data.total}</span></span>
              <span style={{ fontSize: 11, fontWeight: 500, color: CREAM_MUTED, lineHeight: 1.3 }}>tahap tuntas<br />{data.persen}% ditempuh</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <JourneyTrack stages={data.stages} width={472} node={44} theme={theme} avatar={avatar} name={data.nama} marker={28} />
        </div>

        <div style={{ paddingTop: 8, borderTop: '1px solid rgba(217,183,106,0.25)', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 22 }}>
          {data.stages.map((s) => <StageLine key={s.key} stage={s} showRating={data.showRating} ink={CREAM} muted={CREAM_MUTED} idle="rgba(244,239,226,0.16)" />)}
        </div>

        <div style={{ marginTop: 8, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Ayah color={GOLD} sub="rgba(217,183,106,0.7)" />
          <div style={{ marginTop: 4, fontSize: 12.5, lineHeight: 1.5, color: 'rgba(244,239,226,0.86)', flexShrink: 0, ...clamp(2) }}>{quote(pesan, data)}</div>
          <div style={{ marginTop: 5, fontSize: 11.5, fontWeight: 700 }}>{guru || 'Guru LPQ Al-Muhajirun'} <span style={{ fontWeight: 500, color: CREAM_MUTED }}>· Guru Pengajar</span></div>
        </div>
        <ContactFooter dark textColor={CREAM_MUTED} iconColor={GOLD} />
      </div>
    </div>
  );
});
JourneyCardSpektrum.displayName = 'JourneyCardSpektrum';

// Bilah progres enam ruas: ruas tuntas berwarna, ruas yang sedang ditempuh bergaris.
const SegmentBar = ({ stages, empty, height = 6 }) => (
  <div style={{ display: 'flex', gap: 4 }}>
    {stages.map((s) => {
      const c = colorOf(s.key).solid;
      return (
        <span key={s.key} style={{ flex: 1, height, borderRadius: 9999,
          background: s.status === 'tuntas' ? c : s.status === 'proses' ? `repeating-linear-gradient(90deg, ${c} 0 4px, transparent 4px 7px)` : empty }} />
      );
    })}
  </div>
);

const CheckBadge = ({ color, size = 16 }) => (
  <span style={{ width: size, height: size, borderRadius: 9999, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  </span>
);

// ===== Desain 2: Bento — ubin-ubin rapi; foto lengkung mihrab sebagai ubin terbesar =====
export const JourneyCardBento = React.forwardRef(({ data, pesan, guru, avatar }, ref) => {
  const theme = {
    currentBg: '#ffffff', idleBg: '#F6F5F1', idleBorder: '#C9CBD1', idleIcon: '#B3B6BD', idleLine: '#D5D7DC',
    label: INK, idleLabel: '#9A9EA6', pin: INK, pinRing: '#ffffff', meterIdle: '#E3E4E8',
  };
  const here = hereStage(data.stages);
  const hereColor = colorOf(here.key);
  const hereIndex = data.stages.indexOf(here);
  const allDone = data.tuntas === data.total;
  const tile = { borderRadius: 22, background: '#ffffff', boxShadow: '0 1px 0 rgba(18,20,25,0.04), 0 8px 24px -14px rgba(18,20,25,0.18)' };
  return (
    <div ref={ref} style={{ width: CARD_W, height: CARD_H, position: 'relative', overflow: 'hidden', background: '#EEEDE7', color: INK, fontFamily: SANS }}>
      <div style={{ height: '100%', boxSizing: 'border-box', padding: '16px 16px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8, height: 240, flexShrink: 0 }}>
          <div style={{ position: 'relative', flexShrink: 0, width: 212, height: 240 }}>
            <BigPhoto src={avatar} name={data.nama} width={212} height={240} radius={archRadius(212, 22)} fallback={hereColor.solid} />
            <div aria-hidden="true" style={{ position: 'absolute', inset: 0, borderRadius: archRadius(212, 22), boxShadow: 'inset 0 0 0 1px rgba(18,20,25,0.06)' }} />
            <div style={{ position: 'absolute', left: 10, bottom: 10, display: 'inline-flex', alignItems: 'center', gap: 6, height: 28, padding: '0 11px 0 4px',
              borderRadius: 9999, background: 'rgba(255,255,255,0.95)', boxShadow: '0 6px 16px -8px rgba(18,20,25,0.45)', fontSize: 10.5, fontWeight: 700, color: INK, whiteSpace: 'nowrap' }}>
              <span style={{ width: 20, height: 20, borderRadius: 9999, background: hereColor.solid, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <StageIcon stage={here.key} size={12} stroke={2.4} color="#fff" />
              </span>
              {allDone ? 'Semua tahap tuntas' : <span>Kini <span style={{ color: hereColor.deep }}>{here.label}</span></span>}
            </div>
          </div>

          <div style={{ position: 'relative', overflow: 'hidden', flex: 1, minWidth: 0, borderRadius: 22, background: INK, color: '#fff', padding: '14px 16px 16px', display: 'flex', flexDirection: 'column' }}>
            <RubElHizb size={180} color="#E8C877" opacity={0.13} stroke={0.9} style={{ right: -58, top: -58 }} />
            <Mark dark />
            <div style={{ marginTop: 10, position: 'relative' }}>
              <Ayah color="#E8C877" sub="rgba(232,200,119,0.6)" size={20} />
            </div>
            <div style={{ marginTop: 'auto', paddingTop: 8, fontSize: 9.5, fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)' }}>{data.judul}</div>
            <div style={{ marginTop: 4, fontSize: nameSize(data.nama, 25, 20), lineHeight: 1.06, fontWeight: 800, letterSpacing: -0.8 }}>{nameText(data.nama)}</div>
            <div style={{ marginTop: 5, fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{[data.subjudul, data.tanggal].filter(Boolean).join(' · ')}</div>
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 7 }}>
                <span style={{ fontSize: 26, fontWeight: 800, lineHeight: 1, letterSpacing: -0.8 }}>{data.tuntas}<span style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)' }}>/{data.total}</span></span>
                <span style={{ fontSize: 10.5, fontWeight: 500, color: 'rgba(255,255,255,0.6)' }}>tahap tuntas</span>
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#E8C877' }}>{data.persen}%</span>
            </div>
            <div style={{ marginTop: 8 }}><SegmentBar stages={data.stages} empty="rgba(255,255,255,0.14)" /></div>
          </div>
        </div>

        <div style={{ ...tile, padding: '11px 18px 0', flexShrink: 0 }}>
          {/* Label diletakkan di sisi yang jauh dari penanda posisi santri agar tidak bertabrakan. */}
          <div style={{ height: 14, display: 'flex', justifyContent: hereIndex <= 1 ? 'flex-end' : 'flex-start', fontSize: 9.5, fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color: '#8D9199' }}>
            Rute hafalan
          </div>
          <div style={{ marginTop: -14 }}>
            <JourneyTrack stages={data.stages} width={472} node={40} theme={theme} avatar={avatar} name={data.nama} marker={26} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, flexShrink: 0 }}>
          {data.stages.map((s, i) => {
            const c = colorOf(s.key);
            const done = s.status === 'tuntas';
            const going = s.status === 'proses';
            const rated = done && data.showRating && s.rating;
            return (
              <div key={s.key} style={{ height: 54, boxSizing: 'border-box', borderRadius: 16, padding: '8px 10px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                background: done ? c.tint : going ? '#ffffff' : 'transparent', border: going ? `1.5px solid ${c.solid}` : done ? 'none' : '1.5px dashed #CFD1D6',
                boxShadow: going ? `0 8px 20px -12px ${c.solid}` : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <StageIcon stage={s.key} size={14} stroke={2.2} color={done || going ? c.deep : '#A9ACB3'} />
                  <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, fontWeight: 700, color: done || going ? INK : '#8D9199', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.label}</span>
                  {done ? <CheckBadge color={c.solid} size={15} />
                    : <span style={{ fontSize: 9.5, fontWeight: 700, color: going ? c.deep : '#B3B6BD' }}>{String(i + 1).padStart(2, '0')}</span>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {rated && <RatingMeter value={s.rating} color={c.solid} idle="rgba(18,20,25,0.12)" size={5} />}
                  <span style={{ fontSize: 9.5, fontWeight: 700, color: done || going ? c.deep : '#9A9EA6', whiteSpace: 'nowrap' }}>{rated ? ratingLabel(s.rating) : statusLabel(s.status)}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ ...tile, position: 'relative', overflow: 'hidden', flex: 1, minHeight: 0, padding: '10px 18px 10px 50px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: 14, top: 4, fontFamily: 'Georgia, serif', fontSize: 58, lineHeight: 1, color: hereColor.solid }}>“</span>
          <div style={{ fontSize: 12.5, lineHeight: 1.5, color: '#30343B', flexShrink: 0, ...clamp(2) }}>{fillPesan(pesan, { nama: data.panggilan })}</div>
          <div style={{ marginTop: 5, fontSize: 11, fontWeight: 700, color: INK }}>{guru || 'Guru LPQ Al-Muhajirun'} <span style={{ fontWeight: 500, color: '#7C8089' }}>· Guru Pengajar</span></div>
        </div>
        <div style={{ marginTop: -10, padding: '0 6px' }}><ContactFooter textColor="#6B7079" iconColor={INK} /></div>
      </div>
    </div>
  );
});
JourneyCardBento.displayName = 'JourneyCardBento';

// ===== Desain 3: Neon — latar hitam, foto besar berbingkai spektrum yang menyala =====
export const JourneyCardNeon = React.forwardRef(({ data, pesan, guru, avatar }, ref) => {
  const theme = {
    currentBg: '#0B0D12', idleBg: '#12151C', idleBorder: 'rgba(255,255,255,0.28)', idleIcon: 'rgba(255,255,255,0.35)', idleLine: 'rgba(255,255,255,0.22)',
    label: '#ffffff', idleLabel: 'rgba(255,255,255,0.45)', pin: '#ffffff', pinRing: '#0B0D12', pinText: INK, meterIdle: 'rgba(255,255,255,0.14)', glow: true,
  };
  const here = hereStage(data.stages);
  const spectrum = `linear-gradient(135deg, ${Object.values(STAGE_COLORS).map((c) => c.solid).join(', ')})`;
  const stats = [
    { k: 'tahap', v: `${data.tuntas}/${data.total}`, l: 'tahap tuntas' },
    { k: 'persen', v: `${data.persen}%`, l: 'perjalanan' },
    { k: 'kini', v: data.currentLabel ? data.currentLabel.replace(/^Hafalan /, '') : 'Khatam', l: data.currentLabel ? 'sedang ditempuh' : 'semua tahap' },
  ];
  return (
    <div ref={ref} style={{ width: CARD_W, height: CARD_H, position: 'relative', overflow: 'hidden', background: '#0B0D12', color: '#fff', fontFamily: SANS }}>
      <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 5, display: 'flex' }}>
        {Object.values(STAGE_COLORS).map((c) => <span key={c.solid} style={{ flex: 1, background: c.solid }} />)}
      </div>
      <div style={{ position: 'relative', height: '100%', boxSizing: 'border-box', padding: '30px 32px 16px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Mark dark />
          <div style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.55)' }}>{data.tanggal}</div>
        </div>

        <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 22 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div lang="ar" dir="rtl" style={{ fontFamily: ARABIC, fontSize: 22, lineHeight: 1.3, color: 'rgba(255,255,255,0.78)', textAlign: 'left' }}>رِحْلَةُ الْحِفْظِ</div>
            <div style={{ marginTop: 4, fontSize: 10.5, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)' }}>{data.judul}</div>
            <div style={{ marginTop: 8, fontSize: nameSize(data.nama, 34, 26), lineHeight: 1.04, fontWeight: 800, letterSpacing: -1.2 }}>{nameText(data.nama)}</div>
            {data.subjudul && <div style={{ marginTop: 8, fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{data.subjudul}</div>}
          </div>
          <div style={{ width: 184, height: 214, borderRadius: archRadius(184, 30), padding: 4, boxSizing: 'border-box', flexShrink: 0, background: spectrum,
            boxShadow: '0 0 40px rgba(79,107,255,0.35), 0 0 70px rgba(162,89,255,0.2)' }}>
            <BigPhoto src={avatar} name={data.nama} width={176} height={206} radius={archRadius(176, 26)} fallback={colorOf(here.key).solid} />
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <JourneyTrack stages={data.stages} width={476} node={46} theme={theme} avatar={avatar} name={data.nama} marker={28} meters showRating={data.showRating} />
        </div>

        <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', borderTop: '1px solid rgba(255,255,255,0.1)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          {stats.map((st, i) => (
            <div key={st.k} style={{ padding: '10px 0', paddingLeft: i === 0 ? 0 : 16, borderLeft: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: -0.6, lineHeight: 1.05, whiteSpace: 'nowrap' }}>{st.v}</div>
              <div style={{ marginTop: 3, fontSize: 10.5, color: 'rgba(255,255,255,0.55)' }}>{st.l}</div>
            </div>
          ))}
        </div>

        {data.showRating && (
          <div style={{ marginTop: 10, display: 'flex', gap: 16, fontSize: 10.5, color: 'rgba(255,255,255,0.6)' }}>
            {['sangat_kuat', 'kuat', 'perlu_diperbaiki'].map((k) => (
              <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <RatingMeter value={k} color="#ffffff" idle="rgba(255,255,255,0.18)" size={5} />{ratingLabel(k)}
              </span>
            ))}
          </div>
        )}

        <div style={{ marginTop: 8, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 12.5, lineHeight: 1.5, color: 'rgba(255,255,255,0.82)', flexShrink: 0, ...clamp(2) }}>{quote(pesan, data)}</div>
          <div style={{ marginTop: 5, fontSize: 11.5, fontWeight: 700 }}>{guru || 'Guru LPQ Al-Muhajirun'} <span style={{ fontWeight: 500, color: 'rgba(255,255,255,0.55)' }}>· Guru Pengajar</span></div>
        </div>
        <ContactFooter dark textColor="rgba(255,255,255,0.6)" iconColor="#ffffff" />
      </div>
    </div>
  );
});
JourneyCardNeon.displayName = 'JourneyCardNeon';

export const JOURNEY_DESIGNS = [
  { id: 'spektrum', label: 'Spektrum', swatch: 'radial-gradient(circle at 35% 35%, #1A4F40, #0C2B22 60%, #D9B76A 61%, #0C2B22 68%)', Card: JourneyCardSpektrum },
  { id: 'bento', label: 'Bento', swatch: 'conic-gradient(#121419 0 50%, #FFE9A8 50% 75%, #2EC27E 75%)', Card: JourneyCardBento },
  { id: 'neon', label: 'Neon', swatch: 'radial-gradient(circle at 35% 35%, #4F6BFF, #121419 70%)', Card: JourneyCardNeon },
];
