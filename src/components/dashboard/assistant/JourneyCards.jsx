import React from 'react';
import { fillPesan } from '@/lib/santriCards';
import { ratingLabel, statusLabel } from '@/lib/hafalanJourney';
import { CARD_H, CARD_W, ContactFooter, initialsOf, SANS } from '@/components/dashboard/assistant/SantriCards';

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
// kaca pembesar (bacaan gharib), gelombang suara (tajwid), dan medali khatam.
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
  gharib: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M20 20l-5.2-5.2" />
      <path d="M8 11.5c.8 1.1 3.4 1.2 4.6-.4" />
      <circle cx="10.5" cy="8" r=".7" fill="currentColor" />
    </>
  ),
  tajwid: <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />,
  finishing: (
    <>
      <circle cx="12" cy="14.5" r="5.5" />
      <path d="M8.5 3.5l3.5 5.5 3.5-5.5" />
      <path d="M12 11.8l.95 1.9 2.1.3-1.5 1.45.35 2.1L12 16.6l-1.9.95.35-2.1-1.5-1.45 2.1-.3z" fill="currentColor" stroke="none" />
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

// Garis spektrum enam warna, dipakai sebagai aksen tipis.
const SpectrumRule = ({ width = 60, height = 4 }) => (
  <div aria-hidden="true" style={{ display: 'flex', gap: 2, width }}>
    {Object.values(STAGE_COLORS).map((c) => <span key={c.solid} style={{ flex: 1, height, borderRadius: 9999, background: c.solid }} />)}
  </div>
);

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

// ===== Desain 1: Spektrum — kertas putih, tipografi besar, enam warna =====
export const JourneyCardSpektrum = React.forwardRef(({ data, pesan, guru, avatar }, ref) => {
  const theme = {
    currentBg: '#ffffff', idleBg: '#ffffff', idleBorder: '#C9CBD1', idleIcon: '#B3B6BD', idleLine: '#D5D7DC',
    label: INK, idleLabel: '#9A9EA6', pin: INK, pinRing: '#ffffff', meterIdle: '#E3E4E8',
  };
  return (
    <div ref={ref} style={{ width: CARD_W, height: CARD_H, position: 'relative', overflow: 'hidden', borderRadius: 28, background: '#FAFAF7', color: INK, fontFamily: SANS }}>
      <div style={{ position: 'relative', height: '100%', boxSizing: 'border-box', padding: '30px 34px 18px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Mark />
          <div style={{ fontSize: 11, fontWeight: 500, color: '#7C8089' }}>{data.tanggal}</div>
        </div>

        <div style={{ marginTop: 30, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ minWidth: 0 }}>
            <SpectrumRule width={54} />
            <div style={{ marginTop: 12, fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#7C8089' }}>{data.judul}</div>
            <div style={{ marginTop: 6, fontSize: nameSize(data.nama, 38, 29), lineHeight: 1.02, fontWeight: 800, letterSpacing: -1.4 }}>{nameText(data.nama)}</div>
            {data.subjudul && <div style={{ marginTop: 8, fontSize: 13.5, color: '#6B7079' }}>{data.subjudul}</div>}
          </div>
          <div style={{ flexShrink: 0, textAlign: 'right' }}>
            <div style={{ fontSize: 64, lineHeight: 0.85, fontWeight: 800, letterSpacing: -3 }}>{data.tuntas}<span style={{ fontSize: 26, letterSpacing: -0.5, color: '#B3B6BD' }}>/{data.total}</span></div>
            <div style={{ marginTop: 8, fontSize: 11, fontWeight: 500, color: '#7C8089' }}>tahap tuntas · {data.persen}%</div>
          </div>
        </div>

        <div style={{ marginTop: 22 }}>
          <JourneyTrack stages={data.stages} width={472} node={46} theme={theme} avatar={avatar} name={data.nama} marker={30} />
        </div>

        <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid #ECECE8', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 22, rowGap: 2 }}>
          {data.stages.map((s) => <StageLine key={s.key} stage={s} showRating={data.showRating} ink={INK} muted="#7C8089" idle="#E3E4E8" />)}
        </div>

        <div style={{ marginTop: 12, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 13, lineHeight: 1.55, color: '#3D424B', ...clamp(3) }}>{quote(pesan, data)}</div>
          <div style={{ marginTop: 6, fontSize: 11.5, fontWeight: 700 }}>{guru || 'Guru LPQ Al-Muhajirun'} <span style={{ fontWeight: 500, color: '#7C8089' }}>· Guru Pengajar</span></div>
        </div>
        <ContactFooter textColor="#6B7079" iconColor={INK} />
      </div>
    </div>
  );
});
JourneyCardSpektrum.displayName = 'JourneyCardSpektrum';

// ===== Desain 2: Bento — ubin-ubin berwarna seperti widget =====
export const JourneyCardBento = React.forwardRef(({ data, pesan, guru, avatar }, ref) => {
  const theme = {
    currentBg: '#ffffff', idleBg: '#F4F4F1', idleBorder: '#C9CBD1', idleIcon: '#B3B6BD', idleLine: '#D5D7DC',
    label: INK, idleLabel: '#9A9EA6', pin: INK, pinRing: '#ffffff', meterIdle: '#E3E4E8',
  };
  const keys = data.stages.map((s) => s.key);
  // Cincin enam warna: tiap tahap tuntas mengisi 60 derajat dengan warnanya.
  const ring = `conic-gradient(${data.stages.map((s, i) => `${s.status === 'tuntas' ? colorOf(s.key).solid : 'rgba(255,255,255,0.12)'} ${i * 60 + 2}deg ${(i + 1) * 60 - 2}deg, transparent ${(i + 1) * 60 - 2}deg ${(i + 1) * 60 + 2}deg`).join(', ')})`;
  return (
    <div ref={ref} style={{ width: CARD_W, height: CARD_H, position: 'relative', overflow: 'hidden', borderRadius: 28, background: '#F1F1EC', color: INK, fontFamily: SANS }}>
      <div style={{ height: '100%', boxSizing: 'border-box', padding: 16, display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div style={{ borderRadius: 24, background: INK, color: '#fff', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Mark dark />
            </div>
            <div style={{ marginTop: 14, fontSize: 10.5, fontWeight: 700, letterSpacing: 1.8, textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)' }}>{data.judul}</div>
            <div style={{ marginTop: 4, fontSize: nameSize(data.nama, 30, 22), lineHeight: 1.05, fontWeight: 800, letterSpacing: -1 }}>{nameText(data.nama)}</div>
            <div style={{ marginTop: 6, fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>{[data.subjudul, data.tanggal].filter(Boolean).join(' · ')}</div>
          </div>
          <div style={{ width: 104, height: 104, borderRadius: 9999, background: ring, padding: 9, boxSizing: 'border-box', flexShrink: 0 }}>
            <div style={{ width: '100%', height: '100%', borderRadius: 9999, background: INK, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1, letterSpacing: -1 }}>{data.tuntas}<span style={{ fontSize: 15, color: 'rgba(255,255,255,0.5)' }}>/{data.total}</span></div>
              <div style={{ marginTop: 3, fontSize: 9.5, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)' }}>tuntas</div>
            </div>
          </div>
        </div>

        <div style={{ borderRadius: 24, background: '#fff', padding: '8px 18px 0' }}>
          <JourneyTrack stages={data.stages} width={472} node={42} theme={theme} avatar={avatar} name={data.nama} marker={28} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 9 }}>
          {data.stages.map((s, i) => {
            const c = colorOf(s.key);
            const done = s.status === 'tuntas';
            const going = s.status === 'proses';
            const rated = done && data.showRating && s.rating;
            return (
              <div key={keys[i]} style={{ height: 86, boxSizing: 'border-box', borderRadius: 20, padding: '11px 12px', display: 'flex', flexDirection: 'column',
                background: done ? c.tint : '#fff', border: going ? `2px solid ${c.solid}` : done ? 'none' : '1.5px dashed #D2D4D9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 22, height: 22, borderRadius: 9999, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: done ? c.solid : going ? c.tint : '#F1F1EE' }}>
                    <StageIcon stage={s.key} size={13} stroke={2.2} color={done ? '#fff' : going ? c.deep : '#A9ACB3'} />
                  </span>
                  <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: 1, color: done || going ? c.deep : '#9A9EA6' }}>0{i + 1}</span>
                </div>
                <div style={{ marginTop: 7, fontSize: 12.5, fontWeight: 700, lineHeight: 1.1, color: done || going ? INK : '#8D9199', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.label}</div>
                <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {rated && <RatingMeter value={s.rating} color={c.solid} idle="rgba(18,20,25,0.12)" size={6} />}
                  <span style={{ fontSize: 10, fontWeight: 700, color: done || going ? c.deep : '#9A9EA6', whiteSpace: 'nowrap' }}>{rated ? ratingLabel(s.rating) : statusLabel(s.status)}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ flex: 1, minHeight: 0, borderRadius: 24, background: '#FFE9A8', padding: '14px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 12.5, lineHeight: 1.5, color: '#3A3322', ...clamp(3) }}>{quote(pesan, data)}</div>
          <div style={{ marginTop: 5, fontSize: 11, fontWeight: 700, color: INK }}>{guru || 'Guru LPQ Al-Muhajirun'} <span style={{ fontWeight: 500, color: '#6E6348' }}>· Guru Pengajar</span></div>
        </div>
        <div style={{ marginTop: -10, padding: '0 6px' }}><ContactFooter textColor="#6B7079" iconColor={INK} /></div>
      </div>
    </div>
  );
});
JourneyCardBento.displayName = 'JourneyCardBento';

// ===== Desain 3: Neon — latar hitam, titik-titik warna yang menyala =====
export const JourneyCardNeon = React.forwardRef(({ data, pesan, guru, avatar }, ref) => {
  const theme = {
    currentBg: '#0B0D12', idleBg: '#12151C', idleBorder: 'rgba(255,255,255,0.28)', idleIcon: 'rgba(255,255,255,0.35)', idleLine: 'rgba(255,255,255,0.22)',
    label: '#ffffff', idleLabel: 'rgba(255,255,255,0.45)', pin: '#ffffff', pinRing: '#0B0D12', pinText: INK, meterIdle: 'rgba(255,255,255,0.14)', glow: true,
  };
  const current = data.currentLabel;
  const stats = [
    { k: 'tahap', v: `${data.tuntas}/${data.total}`, l: 'tahap tuntas' },
    { k: 'persen', v: `${data.persen}%`, l: 'perjalanan' },
    { k: 'kini', v: current ? current.replace(/^Hafalan /, '') : 'Khatam', l: current ? 'sedang ditempuh' : 'semua tahap' },
  ];
  return (
    <div ref={ref} style={{ width: CARD_W, height: CARD_H, position: 'relative', overflow: 'hidden', borderRadius: 28, background: '#0B0D12', color: '#fff', fontFamily: SANS }}>
      <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 5, display: 'flex' }}>
        {Object.values(STAGE_COLORS).map((c) => <span key={c.solid} style={{ flex: 1, background: c.solid }} />)}
      </div>
      <div style={{ position: 'relative', height: '100%', boxSizing: 'border-box', padding: '32px 34px 18px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Mark dark />
          <div style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.55)' }}>{data.tanggal}</div>
        </div>

        <div style={{ marginTop: 32, fontSize: 11, fontWeight: 700, letterSpacing: 2.2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)' }}>{data.judul}</div>
        <div style={{ marginTop: 8, fontSize: nameSize(data.nama, 40, 30), lineHeight: 1.02, fontWeight: 800, letterSpacing: -1.5 }}>{nameText(data.nama)}</div>
        {data.subjudul && <div style={{ marginTop: 8, fontSize: 13.5, color: 'rgba(255,255,255,0.6)' }}>{data.subjudul}</div>}

        <div style={{ marginTop: 26 }}>
          <JourneyTrack stages={data.stages} width={472} node={48} theme={theme} avatar={avatar} name={data.nama} marker={30} meters showRating={data.showRating} />
        </div>

        <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', borderTop: '1px solid rgba(255,255,255,0.1)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          {stats.map((st, i) => (
            <div key={st.k} style={{ padding: '12px 0 12px', paddingLeft: i === 0 ? 0 : 16, borderLeft: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.6, lineHeight: 1.05, whiteSpace: 'nowrap' }}>{st.v}</div>
              <div style={{ marginTop: 3, fontSize: 10.5, color: 'rgba(255,255,255,0.55)' }}>{st.l}</div>
            </div>
          ))}
        </div>

        {data.showRating && (
          <div style={{ marginTop: 12, display: 'flex', gap: 16, fontSize: 10.5, color: 'rgba(255,255,255,0.6)' }}>
            {['sangat_kuat', 'kuat', 'perlu_diperbaiki'].map((k) => (
              <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <RatingMeter value={k} color="#ffffff" idle="rgba(255,255,255,0.18)" size={5} />{ratingLabel(k)}
              </span>
            ))}
          </div>
        )}

        <div style={{ marginTop: 12, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 13, lineHeight: 1.55, color: 'rgba(255,255,255,0.82)', ...clamp(3) }}>{quote(pesan, data)}</div>
          <div style={{ marginTop: 6, fontSize: 11.5, fontWeight: 700 }}>{guru || 'Guru LPQ Al-Muhajirun'} <span style={{ fontWeight: 500, color: 'rgba(255,255,255,0.55)' }}>· Guru Pengajar</span></div>
        </div>
        <ContactFooter dark textColor="rgba(255,255,255,0.6)" iconColor="#ffffff" />
      </div>
    </div>
  );
});
JourneyCardNeon.displayName = 'JourneyCardNeon';

export const JOURNEY_DESIGNS = [
  { id: 'spektrum', label: 'Spektrum', swatch: 'linear-gradient(90deg, #FF5D5D, #FF9F1C, #2EC27E, #1FB6D5, #4F6BFF, #A259FF)', Card: JourneyCardSpektrum },
  { id: 'bento', label: 'Bento', swatch: 'conic-gradient(#121419 0 50%, #FFE9A8 50% 75%, #2EC27E 75%)', Card: JourneyCardBento },
  { id: 'neon', label: 'Neon', swatch: 'radial-gradient(circle at 35% 35%, #4F6BFF, #121419 70%)', Card: JourneyCardNeon },
];
