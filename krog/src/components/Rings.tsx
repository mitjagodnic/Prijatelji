import { useEffect, useRef, useState } from 'react';
import type { Tier } from '../types';
import { TIER_VAR } from './bits';

export interface RingDot {
  id: string;
  tier: Tier;
  due: boolean;
  name: string;
}

/**
 * Pet koncentričnih krogov okoli tebe. Vsaka ocenjena oseba je pika na svojem krogu;
 * tisti, ki so danes na vrsti, utripajo.
 */
export function Rings({ dots, onPick, label }: { dots: RingDot[]; onPick?: (id: string) => void; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize(Math.min(el.clientWidth, el.clientHeight || el.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const S = size || 320;
  const c = S / 2;
  const R = S / 2 - 6;
  const r0 = R * 0.15;
  const band = (R - r0) / 5;
  const radius = (k: number) => r0 + band * k; // zunanji rob kroga k

  const byTier: Record<number, RingDot[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  for (const d of dots) byTier[d.tier].push(d);
  for (const t of [1, 2, 3, 4, 5]) byTier[t].sort((a, b) => Number(b.due) - Number(a.due) || a.name.localeCompare(b.name));

  const placed: { d: RingDot; x: number; y: number; r: number }[] = [];
  for (const t of [1, 2, 3, 4, 5] as Tier[]) {
    const list = byTier[t];
    if (!list.length) continue;
    const inner = radius(t - 1);
    const mid = inner + band / 2;
    let dotR = Math.max(2.2, Math.min(band * 0.2, 7));
    let rows = 1;
    const cap = (r: number, dr: number) => Math.max(1, Math.floor((2 * Math.PI * r * 0.92) / (dr * 2 + 3)));
    while (rows < 3 && list.length > cap(mid, dotR) * rows) rows++;
    while (list.length > cap(mid, dotR) * rows && dotR > 1.6) dotR -= 0.4;
    const rowRadii = rows === 1 ? [mid] : Array.from({ length: rows }, (_, i) => inner + (band * (i + 1)) / (rows + 1));
    const per = Math.ceil(list.length / rows);
    list.forEach((d, i) => {
      const row = Math.floor(i / per);
      const idx = i % per;
      const n = Math.min(per, list.length - row * per);
      const rr = rowRadii[row];
      const gap = 16 / rr; // prostor za številko kroga na vrhu
      const span = 2 * Math.PI - 2 * gap;
      const a = -Math.PI / 2 + gap + (span * (idx + 0.5)) / n + (row % 2) * (span / n / 2);
      placed.push({ d, x: c + rr * Math.cos(a), y: c + rr * Math.sin(a), r: dotR });
    });
  }

  return (
    <div className="rings-wrap" ref={ref}>
      <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={label ?? 'Tvoji krogi'}>
        {[5, 4, 3, 2, 1].map((k) => (
          <circle
            key={k}
            cx={c}
            cy={c}
            r={radius(k)}
            style={{ fill: `color-mix(in srgb, ${TIER_VAR[k as Tier]} ${16 + (5 - k) * 5}%, var(--bg))` }}
            stroke={TIER_VAR[k as Tier]}
            strokeOpacity={0.55}
            strokeWidth={1}
          />
        ))}
        <circle cx={c} cy={c} r={r0} fill="var(--ink)" />
        <text x={c} y={c + 5} textAnchor="middle" fontSize={15} fontWeight={800} fill="var(--bg)" style={{ stroke: 'none' }}>
          Ti
        </text>
        {[1, 2, 3, 4, 5].map((k) => (
          <text
            key={k}
            x={c}
            y={c - (radius(k - 1) + band / 2) + 4.5}
            textAnchor="middle"
            fontSize={13}
            fontWeight={700}
            fill="var(--muted)"
          >
            {k}
          </text>
        ))}
        {placed
          .filter((p) => p.d.due)
          .map((p) => (
            <circle key={'g' + p.d.id} className="ring-due" cx={p.x} cy={p.y} r={p.r * 2.1} fill="var(--accent)" />
          ))}
        {placed.map((p) => (
          <circle
            key={p.d.id}
            className="ring-dot"
            cx={p.x}
            cy={p.y}
            r={p.d.due ? p.r + 1 : p.r}
            fill={p.d.due ? 'var(--accent)' : TIER_VAR[p.d.tier]}
            stroke="var(--bg)"
            strokeWidth={1.5}
            onClick={() => onPick?.(p.d.id)}
          >
            <title>{p.d.name}</title>
          </circle>
        ))}
      </svg>
    </div>
  );
}
