import {
  AlertTriangle,
  Banknote,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flame,
  Ghost,
  ShieldAlert,
  Sparkles,
  Scale,
} from 'lucide-react';
import type {
  PayReliability,
  ScheduleFlex,
  WorkplaceVibe,
} from '../types/shiftspill';

type Tone = 'emerald' | 'amber' | 'rose';

const TONE_CLASSES: Record<Tone, string> = {
  emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
  amber: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
  rose: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
};

export function getPayTone(value: PayReliability): Tone {
  switch (value) {
    case 'On Time':
      return 'emerald';
    case 'Delayed':
      return 'amber';
    case 'Below Advertised':
    case 'Unpaid Trial':
      return 'rose';
  }
}

export function getFlexTone(value: ScheduleFlex): Tone {
  switch (value) {
    case 'Exam-Friendly':
      return 'emerald';
    case 'Moderate':
      return 'amber';
    case 'Rigid':
    case 'Last-Minute':
      return 'rose';
  }
}

export function getVibeTone(value: WorkplaceVibe): Tone {
  switch (value) {
    case 'Chill':
      return 'emerald';
    case 'Mixed':
      return 'amber';
    case 'Toxic':
    case 'Ghosted':
      return 'rose';
  }
}

export function PayTag({ value }: { value: PayReliability }) {
  const tone = getPayTone(value);
  const Icon =
    value === 'On Time'
      ? CheckCircle2
      : value === 'Delayed'
        ? Clock
        : value === 'Unpaid Trial'
          ? ShieldAlert
          : Banknote;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Pay: {value}</span>
    </span>
  );
}

export function FlexTag({ value }: { value: ScheduleFlex }) {
  const tone = getFlexTone(value);
  const Icon =
    value === 'Exam-Friendly'
      ? CalendarCheck2
      : value === 'Moderate'
        ? Scale
        : CalendarClock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Flex: {value}</span>
    </span>
  );
}

export function VibeTag({ value }: { value: WorkplaceVibe }) {
  const tone = getVibeTone(value);
  const Icon =
    value === 'Chill'
      ? Sparkles
      : value === 'Mixed'
        ? AlertTriangle
        : value === 'Ghosted'
          ? Ghost
          : Flame;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Vibe: {value}</span>
    </span>
  );
}
