import React from 'react';
import { fillPesan } from '@/lib/santriCards';
import { ratingLabel, statusLabel } from '@/lib/hafalanJourney';
import {
  ARABIC, Avatar, Blob, Brand, BuildingBackdrop, CARD_H, CARD_W, ContactFooter, initialsOf, SANS, StarPattern,
} from '@/components/dashboard/assistant/SantriCards';

// Poster Peta Perjalanan Hafalan, 540×675 (diekspor 2× menjadi 1080×1350, rasio 4:5).
// Warna ditulis langsung agar hasil ekspor sama di mode terang maupun gelap.

const RATING_TONES = {
  light: { sangat_kuat: '#059669', kuat: '#0284c7', perlu_diperbaiki: '#d97706' },
  dark: { sangat_kuat: '#34d399', kuat: '#38bdf8', perlu_diperbaiki: '#fbbf24' },
};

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
const PositionMarker = ({ avatar, name, size, pin, ring }) => (
  <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <div style={{ width: size, height: size, borderRadius: 9999, boxSizing: 'border-box', border: `2.5px solid ${ring}`, background: pin, overflow: 'hidden',
      display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 14px -4px rgba(15,23,42,0.45)' }}>
      {avatar
        ? <img src={avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: size * 0.38, color: '#fff' }}>{initialsOf(name)}</span>}
    </div>
    <div style={{ width: 0, height: 0, marginTop: -1, borderLeft: '6px solid transparent', borderRight: '6px solid transparent', borderTop: `7px solid ${pin}` }} />
  </div>
);

const Check = ({ size = 10, color = '#fff', stroke = 3.4 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block' }}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const dashed = (color, on = 7, off = 6) => `repeating-linear-gradient(90deg, ${color} 0 ${on}px, transparent ${on}px ${on + off}px)`;

// Garis horizontal dengan enam titik. palette mengatur warna tiap keadaan agar satu komponen
// dipakai ketiga desain. Penanda posisi santri berada di atas tahap pertama yang belum tuntas
// (atau di Finishing bila seluruh tahap sudah tuntas).
const JourneyTrack = ({ stages, width, node = 46, labelColor, labelSize = 10.5, palette, showRating = true, tones, avatar, name, marker = 34 }) => {
  const col = width / stages.length;
  const firstOpen = stages.findIndex((s) => s.status !== 'tuntas');
  const here = firstOpen === -1 ? stages.length - 1 : firstOpen;
  const top = marker + 12;
  const lineTop = top + node / 2 - 2;
  return (
    <div style={{ position: 'relative', width, height: top + node + 40 }}>
      {stages.slice(0, -1).map((s, i) => {
        const next = stages[i + 1];
        const solid = s.status === 'tuntas' && next.status === 'tuntas';
        const going = s.status === 'tuntas' && next.status === 'proses';
        return (
          <div key={`seg-${s.key}`} aria-hidden="true" style={{
            position: 'absolute', top: lineTop, left: col * i + col / 2 + node / 2 - 2, width: col - node + 4, height: 4, borderRadius: 9999,
            background: solid ? palette.done : going ? dashed(palette.done, 6, 4) : dashed(palette.idleLine),
            boxShadow: solid && palette.glow ? `0 0 10px ${palette.glow}` : 'none',
          }} />
        );
      })}
      {stages.map((s, i) => {
        const done = s.status === 'tuntas';
        const going = s.status === 'proses';
        const rating = done && showRating && s.rating ? tones[s.rating] : null;
        return (
          <div key={s.key} style={{ position: 'absolute', top, left: col * i, width: col, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              {i === here && (
                <div style={{ position: 'absolute', bottom: node + 4, left: '50%', transform: 'translateX(-50%)' }}>
                  <PositionMarker avatar={avatar} name={name} size={marker} pin={palette.pin} ring={palette.pinRing} />
                </div>
              )}
              <div style={{
                width: node, height: node, boxSizing: 'border-box', borderRadius: node * 0.34, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: done ? palette.done : going ? palette.currentBg : palette.idleBg,
                border: done ? `2px solid ${palette.done}` : going ? `2.5px solid ${palette.current}` : `2px dashed ${palette.idle}`,
                boxShadow: done && palette.glow ? `0 6px 16px -6px ${palette.glow}` : going ? `0 0 0 5px ${palette.currentHalo}` : 'none',
              }}>
                <StageIcon stage={s.key} size={node * 0.56} color={done ? palette.doneIcon : going ? palette.current : palette.idle} />
              </div>
              {rating && (
                <div style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: 9999, background: rating,
                  border: `2.5px solid ${palette.badgeRing}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={9} />
                </div>
              )}
            </div>
            <div style={{ marginTop: 8, width: col - 4, textAlign: 'center', fontFamily: SANS, fontSize: labelSize, lineHeight: 1.15, fontWeight: 700,
              color: done || going ? labelColor : palette.idleLabel }}>{s.label}</div>
          </div>
        );
      })}
    </div>
  );
};

const longName = (name) => String(name || '').length > 18;

// ===== Desain 1: Rute — terang, mint, seperti peta =====
export const JourneyCardRute = React.forwardRef(({ data, pesan, guru, avatar }, ref) => {
  const tones = RATING_TONES.light;
  const palette = {
    done: '#059669', doneIcon: '#ffffff', glow: 'rgba(5,150,105,0.45)', current: '#047857', currentBg: '#ffffff', currentHalo: 'rgba(16,185,129,0.16)',
    idle: '#a8b8b3', idleBg: '#f3f6f5', idleLine: '#c6d3cf', idleLabel: '#7b8f8a', badgeRing: '#ffffff', pin: '#0f2f36', pinRing: '#ffffff',
  };
  return (
    <div ref={ref} style={{ width: CARD_W, height: CARD_H, position: 'relative', overflow: 'hidden', borderRadius: 28, background: '#eef7f2', color: '#0f2f36', fontFamily: SANS }}>
      <StarPattern id="star-rute" color="#0f766e" opacity={0.07} />
      <Blob style={{ width: 360, height: 360, top: -150, right: -120, background: 'rgba(52,211,153,0.35)' }} />
      <Blob style={{ width: 280, height: 280, bottom: -120, left: -100, background: 'rgba(250,204,21,0.22)' }} />
      <div style={{ position: 'relative', height: '100%', boxSizing: 'border-box', padding: '28px 30px 20px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Brand />
          <div style={{ padding: '6px 12px', borderRadius: 9999, background: '#ffffff', fontSize: 11, fontWeight: 700, color: '#0f766e', boxShadow: '0 2px 8px rgba(15,47,54,0.08)' }}>{data.tanggal}</div>
        </div>

        <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
          <Avatar src={avatar} name={data.nama} size={84} ring="linear-gradient(135deg, #34d399, #0d9488 55%, #facc15)" />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.2, textTransform: 'uppercase', color: '#047857' }}>{data.judul}</div>
            <div style={{ marginTop: 3, fontSize: longName(data.nama) ? 23 : 29, lineHeight: 1.1, fontWeight: 800, letterSpacing: -0.5 }}>{data.nama}</div>
            {data.subjudul && <div style={{ marginTop: 4, fontSize: 13, color: '#4b6b68' }}>{data.subjudul}</div>}
          </div>
        </div>

        <div style={{ marginTop: 18, background: '#ffffff', borderRadius: 22, padding: '14px 14px 6px', boxShadow: '0 14px 30px -18px rgba(15,47,54,0.35)' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '0 4px 12px' }}>
            <div style={{ fontSize: 14, fontWeight: 800 }}>{data.tuntas} dari {data.total} tahap tuntas</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#047857' }}>{data.persen}% ditempuh</div>
          </div>
          <JourneyTrack stages={data.stages} width={452} node={46} labelColor="#0f2f36" palette={palette} tones={tones} showRating={data.showRating} avatar={avatar} name={data.nama} />
        </div>

        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
            {data.stages.map((s) => {
              const rated = data.showRating && s.status === 'tuntas' && s.rating;
              const tone = rated ? tones[s.rating] : s.status === 'tuntas' ? '#047857' : null;
              return (
                <div key={s.key} style={{ height: 32, boxSizing: 'border-box', padding: '0 10px', borderRadius: 11, background: 'rgba(255,255,255,0.78)', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 9999, flexShrink: 0, background: s.status === 'tuntas' ? '#059669' : s.status === 'proses' ? '#6ee7b7' : '#c6d3cf' }} />
                  <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.label}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 700, whiteSpace: 'nowrap', color: tone || '#7b8f8a' }}>
                    {rated ? ratingLabel(s.rating) : statusLabel(s.status)}
                  </span>
                </div>
              );
            })}
        </div>

        <div style={{ marginTop: 12, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 13, lineHeight: 1.5, color: '#28474a', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 3, overflow: 'hidden' }}>
            “{fillPesan(pesan, { nama: data.panggilan })}”
          </div>
          <div style={{ marginTop: 6, fontSize: 11.5, fontWeight: 700, color: '#0f766e' }}>— {guru || 'Guru LPQ Al-Muhajirun'}, Guru Pengajar</div>
        </div>
        <ContactFooter />
      </div>
    </div>
  );
});
JourneyCardRute.displayName = 'JourneyCardRute';

// ===== Desain 2: Malam — biru malam, emas, nuansa rihlah =====
export const JourneyCardMalam = React.forwardRef(({ data, pesan, guru, avatar }, ref) => {
  const tones = RATING_TONES.dark;
  const palette = {
    done: '#10b981', doneIcon: '#ffffff', glow: 'rgba(16,185,129,0.7)', current: '#fcd34d', currentBg: 'rgba(15,23,42,0.6)', currentHalo: 'rgba(252,211,77,0.18)',
    idle: 'rgba(255,255,255,0.4)', idleBg: 'rgba(255,255,255,0.06)', idleLine: 'rgba(255,255,255,0.28)', idleLabel: 'rgba(255,255,255,0.55)', badgeRing: '#0b1a3a', pin: '#f59e0b', pinRing: '#fde68a',
  };
  const counts = ['sangat_kuat', 'kuat', 'perlu_diperbaiki'].map((k) => ({ k, n: data.stages.filter((s) => s.status === 'tuntas' && s.rating === k).length }));
  return (
    <div ref={ref} style={{ width: CARD_W, height: CARD_H, position: 'relative', overflow: 'hidden', borderRadius: 28, background: '#0b1a3a', color: '#ffffff', fontFamily: SANS }}>
      <BuildingBackdrop position="center 40%"
        overlay="linear-gradient(180deg, rgba(8,20,48,0.86) 0%, rgba(8,32,58,0.82) 40%, rgba(6,40,46,0.94) 75%, rgba(4,26,30,0.98) 100%)" />
      <Blob style={{ width: 300, height: 300, top: 60, left: 120, background: 'rgba(252,211,77,0.16)' }} />
      <Blob style={{ width: 260, height: 260, bottom: -60, right: -90, background: 'rgba(16,185,129,0.32)' }} />
      <StarPattern id="star-malam" color="#ffffff" opacity={0.05} />
      <div style={{ position: 'relative', height: '100%', boxSizing: 'border-box', padding: '28px 30px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <div style={{ alignSelf: 'stretch', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Brand dark />
          <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.75)' }}>{data.tanggal}</div>
        </div>

        <div style={{ marginTop: 8, fontFamily: ARABIC, fontSize: 28, lineHeight: 1.25, color: '#fcd34d' }} lang="ar" dir="rtl">رِحْلَةُ الْحِفْظِ</div>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.6, textTransform: 'uppercase', color: 'rgba(255,255,255,0.8)' }}>{data.judul}</div>

        <div style={{ marginTop: 10 }}>
          <Avatar src={avatar} name={data.nama} size={76} ring="linear-gradient(135deg, #fde68a, #f59e0b 50%, #34d399)" glow="0 0 30px rgba(252,211,77,0.35)" />
        </div>
        <div style={{ marginTop: 10, fontSize: longName(data.nama) ? 22 : 28, lineHeight: 1.12, fontWeight: 800, letterSpacing: -0.4, maxWidth: 460 }}>{data.nama}</div>
        {data.subjudul && <div style={{ marginTop: 3, fontSize: 12.5, color: 'rgba(255,255,255,0.7)' }}>{data.subjudul}</div>}

        <div style={{ marginTop: 12, alignSelf: 'stretch', borderRadius: 22, padding: '12px 14px 2px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px 12px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 26, fontWeight: 800, color: '#fcd34d', lineHeight: 1 }}>{data.tuntas}/{data.total}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.75)' }}>tahap tuntas</span>
            </div>
            <div style={{ width: 150, height: 6, borderRadius: 9999, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
              <div style={{ width: `${data.persen}%`, height: '100%', borderRadius: 9999, background: 'linear-gradient(90deg, #10b981, #fcd34d)' }} />
            </div>
          </div>
          <JourneyTrack stages={data.stages} width={450} node={44} labelColor="#ffffff" labelSize={10} palette={palette} tones={tones} showRating={data.showRating} avatar={avatar} name={data.nama} marker={30} />
        </div>

        {!data.showRating && (
          <div style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 7, height: 28, padding: '0 13px', borderRadius: 9999,
            background: 'rgba(252,211,77,0.12)', border: '1px solid rgba(252,211,77,0.4)', fontSize: 11.5, fontWeight: 700, color: '#fde68a' }}>
            <PinIcon size={14} color="#fcd34d" />{data.currentLabel ? `Sedang menempuh ${data.currentLabel}` : 'Seluruh tahap telah tuntas'}
          </div>
        )}
        {data.showRating && (
          <div style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'center' }}>
            {counts.map(({ k, n }) => (
              <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 26, padding: '0 11px', borderRadius: 9999,
                background: 'rgba(255,255,255,0.08)', border: `1px solid ${tones[k]}55`, fontSize: 11, fontWeight: 700, color: tones[k] }}>
                <span style={{ width: 7, height: 7, borderRadius: 9999, background: tones[k] }} />{ratingLabel(k)} · {n}
              </span>
            ))}
          </div>
        )}

        <div style={{ marginTop: 10, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 450 }}>
          <div style={{ fontSize: 13, lineHeight: 1.5, fontStyle: 'italic', color: 'rgba(255,255,255,0.88)', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 3, overflow: 'hidden' }}>
            “{fillPesan(pesan, { nama: data.panggilan })}”
          </div>
          <div style={{ marginTop: 5, fontSize: 11.5, fontWeight: 700, color: '#fcd34d' }}>— {guru || 'Guru LPQ Al-Muhajirun'}</div>
        </div>
        <ContactFooter dark iconColor="#fcd34d" />
      </div>
    </div>
  );
});
JourneyCardMalam.displayName = 'JourneyCardMalam';

// ===== Desain 3: Paspor — hijau zamrud, stempel tiap tahap =====
const STAMP_TILT = [-4, 3, -2, 4, -3, 2];

export const JourneyCardPaspor = React.forwardRef(({ data, pesan, guru, avatar }, ref) => {
  const tones = RATING_TONES.light;
  const palette = {
    done: '#047857', doneIcon: '#ffffff', glow: 'rgba(4,120,87,0.45)', current: '#047857', currentBg: '#ffffff', currentHalo: 'rgba(4,120,87,0.14)',
    idle: '#b9ad92', idleBg: '#fbf7ee', idleLine: '#d6ccb4', idleLabel: '#9a8f76', badgeRing: '#fffaf0', pin: '#064e3b', pinRing: '#fde68a',
  };
  return (
    <div ref={ref} style={{ width: CARD_W, height: CARD_H, position: 'relative', overflow: 'hidden', borderRadius: 28, background: '#064e3b', color: '#1f2a24', fontFamily: SANS }}>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #065f46 0%, #064e3b 45%, #022c22 100%)' }} />
      <StarPattern id="star-paspor" color="#a7f3d0" opacity={0.09} />
      <Blob style={{ width: 280, height: 280, top: -110, right: -80, background: 'rgba(250,204,21,0.28)' }} />
      <div style={{ position: 'relative', padding: '28px 30px 0', color: '#ffffff' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Brand dark />
          <div style={{ padding: '6px 12px', borderRadius: 9999, border: '1px solid rgba(255,255,255,0.3)', fontSize: 11, fontWeight: 700, color: '#fde68a' }}>{data.tanggal}</div>
        </div>
        <div style={{ marginTop: 18, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 14 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 30, lineHeight: 1.05, fontWeight: 800, letterSpacing: -0.8, maxWidth: 300 }}>{data.judul}</div>
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar src={avatar} name={data.nama} size={46} ringWidth={3} ring="linear-gradient(135deg, #fde68a, #fbbf24)" />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: longName(data.nama) ? 15 : 18, fontWeight: 800, lineHeight: 1.15 }}>{data.nama}</div>
                {data.subjudul && <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.75)' }}>{data.subjudul}</div>}
              </div>
            </div>
          </div>
          <div style={{ width: 104, height: 104, flexShrink: 0, borderRadius: 9999, padding: 7, boxSizing: 'border-box',
            background: `conic-gradient(#fcd34d ${data.persen * 3.6}deg, rgba(255,255,255,0.16) 0deg)` }}>
            <div style={{ width: '100%', height: '100%', borderRadius: 9999, background: '#064e3b', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1, color: '#fde68a' }}>{data.tuntas}<span style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)' }}>/{data.total}</span></div>
              <div style={{ marginTop: 3, fontSize: 9.5, fontWeight: 700, letterSpacing: 1.4, textTransform: 'uppercase', color: 'rgba(255,255,255,0.75)' }}>tahap</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 18, right: 18, top: 228, bottom: 18, borderRadius: 26, background: '#fffaf0', boxShadow: '0 -10px 30px rgba(2,44,34,0.35)',
        padding: '10px 18px 10px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
        <JourneyTrack stages={data.stages} width={468} node={44} labelColor="#1f2a24" labelSize={10} palette={palette} tones={tones} showRating={false} avatar={avatar} name={data.nama} marker={30} />

        <div style={{ marginTop: 2, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
          {data.stages.map((s, i) => {
            const done = s.status === 'tuntas';
            const tone = done && data.showRating && s.rating ? tones[s.rating] : done ? '#047857' : s.status === 'proses' ? '#0f766e' : '#a3987f';
            const stamp = done ? (data.showRating ? (ratingLabel(s.rating) || 'Tuntas') : 'Tuntas') : statusLabel(s.status);
            return (
              <div key={s.key} style={{ height: 74, boxSizing: 'border-box', borderRadius: 14, border: `1.5px dashed ${done ? '#cfe3d8' : '#e4dcc8'}`, padding: '8px 9px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: 1.2, color: '#9a8f76' }}>TAHAP 0{i + 1}</div>
                <div style={{ fontSize: 12, fontWeight: 800, lineHeight: 1.15, color: '#1f2a24', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.label}</div>
                <div style={{ marginTop: 'auto', alignSelf: 'flex-end', transform: `rotate(${STAMP_TILT[i]}deg)`, padding: '2px 7px', borderRadius: 7,
                  border: `2px solid ${tone}`, color: tone, fontSize: 9.5, fontWeight: 800, letterSpacing: 0.6, textTransform: 'uppercase', whiteSpace: 'nowrap', opacity: done ? 1 : 0.8 }}>
                  {stamp}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 10, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 12.5, lineHeight: 1.5, color: '#3b4a42', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 3, overflow: 'hidden' }}>
            “{fillPesan(pesan, { nama: data.panggilan })}”
          </div>
          <div style={{ marginTop: 4, fontSize: 11, fontWeight: 700, color: '#047857' }}>— {guru || 'Guru LPQ Al-Muhajirun'}, Guru Pengajar</div>
        </div>
        <ContactFooter />
      </div>
    </div>
  );
});
JourneyCardPaspor.displayName = 'JourneyCardPaspor';

export const JOURNEY_DESIGNS = [
  { id: 'rute', label: 'Rute', swatch: 'linear-gradient(135deg, #eef7f2, #34d399 55%, #0d9488)', Card: JourneyCardRute },
  { id: 'malam', label: 'Malam', swatch: 'linear-gradient(135deg, #0b1a3a, #0f766e 60%, #fcd34d)', Card: JourneyCardMalam },
  { id: 'paspor', label: 'Paspor', swatch: 'linear-gradient(135deg, #064e3b, #047857 55%, #fffaf0)', Card: JourneyCardPaspor },
];
