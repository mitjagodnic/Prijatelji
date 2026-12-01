import type { ReactNode } from 'react';
import {
  BatteryLow,
  Bike,
  Cake,
  ChevronLeft,
  Coffee,
  Gift,
  House,
  MessageCircle,
  Minus,
  Phone,
  Plane,
  Sandwich,
  UtensilsCrossed,
  Wine,
  X,
  Zap,
  type LucideProps,
} from 'lucide-react';
import type { ActionType, Energy, LogType, Person, Tier } from '../types';
import { ENERGY_INFO } from '../logic/rules';
import { initials } from '../logic/util';

const ICONS: Record<ActionType, (p: LucideProps) => ReactNode> = {
  message: (p) => <MessageCircle {...p} />,
  call: (p) => <Phone {...p} />,
  coffee: (p) => <Coffee {...p} />,
  drink: (p) => <Wine {...p} />,
  activity: (p) => <Bike {...p} />,
  lunch: (p) => <Sandwich {...p} />,
  dinner: (p) => <UtensilsCrossed {...p} />,
  home: (p) => <House {...p} />,
  trip: (p) => <Plane {...p} />,
};

export function ActionIcon({ type, size = 18 }: { type: LogType | 'gift'; size?: number }) {
  if (type === 'birthday') return <Cake size={size} aria-hidden />;
  if (type === 'gift') return <Gift size={size} aria-hidden />;
  return <>{ICONS[type]({ size, 'aria-hidden': true })}</>;
}

export function EnergyTag({ energy }: { energy: Energy }) {
  const Icon = energy === 'charge' ? Zap : energy === 'drain' ? BatteryLow : Minus;
  return (
    <span className={`energy ${energy}`}>
      <Icon size={14} aria-hidden />
      {ENERGY_INFO[energy].label}
    </span>
  );
}

export function TierBadge({ tier, label }: { tier: Tier; label?: string }) {
  return <span className={`tier tier-${tier}`}>{label ?? `Krog ${tier}`}</span>;
}

export function Avatar({ person, tier, size }: { person: Person; tier?: Tier; size?: 'lg' }) {
  const cls = tier ? `tier-${tier}` : 'new';
  return (
    <div className={`avatar ${cls} ${size ?? ''}`} aria-hidden>
      {initials(person.name)}
    </div>
  );
}

export function Sheet({
  title,
  onClose,
  children,
  right,
  back,
}: {
  title?: string;
  onClose: () => void;
  children: ReactNode;
  right?: ReactNode;
  back?: boolean;
}) {
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
      <div className="sheet-in">
        <div className="sheet-head">
          <button className="icon-btn soft" onClick={onClose} aria-label={back ? 'Nazaj' : 'Zapri'}>
            {back ? <ChevronLeft size={22} /> : <X size={20} />}
          </button>
          {title && <h2>{title}</h2>}
          <div style={{ minWidth: 44, display: 'flex', justifyContent: 'flex-end' }}>{right}</div>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Modal({ onClose, children, label }: { onClose: () => void; children: ReactNode; label: string }) {
  return (
    <div
      className="modal-back"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
    </div>
  );
}

export const TIER_VAR: Record<Tier, string> = {
  1: 'var(--t1)',
  2: 'var(--t2)',
  3: 'var(--t3)',
  4: 'var(--t4)',
  5: 'var(--t5)',
};
