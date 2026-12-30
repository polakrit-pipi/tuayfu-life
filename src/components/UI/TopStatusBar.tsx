import { BookOpen, Clock, Heart } from 'lucide-react';
import { getObservationLabels } from '../../engine/simulationEngine';
import type { SyncStatus } from '../../engine/supabaseSync';
import type { TimeOfDayInfo } from '../../hooks/useTimeOfDay';
import type { CaretakerId, GrowthSnapshot, TuayfuState } from '../../types/tuayfu';

interface TopStatusBarProps {
  state: TuayfuState;
  growth: GrowthSnapshot;
  timeOfDay: TimeOfDayInfo;
  syncStatus: SyncStatus;
  isPreviewingAge: boolean;
  onExitAgePreview: () => void;
  onChangeCaretaker: (c: CaretakerId) => void;
  onOpenNotebook: () => void;
  onOpenVet: () => void;
}

const TONE_CLASS = {
  good: 'bg-[#EBF7E9] text-[#2D5A27] border-[#2C2623]/20',
  soft: 'bg-[#FFF5DC] text-[#7A5410] border-[#2C2623]/25',
  need: 'bg-[#FFE4E1] text-[#A83832] border-[#C85A53]/50',
};

export function TopStatusBar({
  state,
  growth,
  timeOfDay,
  syncStatus,
  isPreviewingAge,
  onExitAgePreview,
  onChangeCaretaker,
  onOpenNotebook,
  onOpenVet,
}: TopStatusBarProps) {
  const obs = getObservationLabels(state);

  const syncDotColor =
    syncStatus === 'connected'
      ? 'bg-[#4CAF50]'
      : syncStatus === 'syncing' || syncStatus === 'connecting'
        ? 'bg-[#F6C26B] animate-pulse'
        : syncStatus === 'error'
          ? 'bg-[#E5534B]'
          : 'bg-[#B7ACA5]';

  const syncTitle =
    syncStatus === 'connected'
      ? 'ซิงค์สดกับ Supabase แล้ว'
      : syncStatus === 'syncing' || syncStatus === 'connecting'
        ? 'กำลังซิงค์ข้อมูล...'
        : syncStatus === 'error'
          ? 'เชื่อมต่อ Supabase ไม่สำเร็จ'
          : 'โหมดออฟไลน์ (เก็บในเครื่องนี้)';

  const cycleCaretaker = () => {
    const order: CaretakerId[] = ['together', 'pipi', 'bam'];
    const next = order[(order.indexOf(state.caretaker) + 1) % order.length];
    onChangeCaretaker(next);
  };

  const caretakerLabel =
    state.caretaker === 'pipi'
      ? '💙 พี่พีดูแลอยู่'
      : state.caretaker === 'bam'
        ? '🌸 แบมดูแลอยู่'
        : '❤️ เลี้ยงด้วยกัน';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-wrap items-center justify-between gap-2 px-[max(0.75rem,env(safe-area-inset-left))] py-[max(0.45rem,env(safe-area-inset-top))] pr-[max(0.75rem,env(safe-area-inset-right))]">
      {/* Left: Tuayfu identity, real age & weight (non-gamey pet passport style) */}
      <div className="pointer-events-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenNotebook}
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#2C2623] bg-[#FFFDF7]/95 px-3 py-1 text-xs font-bold text-[#2C2623] sketch-shadow-sm backdrop-blur-xs transition hover:bg-[#FFF3DC]"
        >
          <span>🐶 ถ้วยฟู</span>
          <span className="h-3 w-[1.5px] bg-[#2C2623]/20" />
          <span className="text-[11px] font-semibold text-[#5B4F49]">
            {growth.ageLabelTh} · {growth.weightKg} กก.
          </span>
        </button>

        {isPreviewingAge && (
          <button
            type="button"
            onClick={onExitAgePreview}
            className="rounded-full border-2 border-[#2C2623] bg-[#FFE69A] px-2.5 py-1 text-[10px] font-bold text-[#2C2623] sketch-shadow-sm"
          >
            👀 จำลองตอนโต · แตะกลับอายุจริง
          </button>
        )}

        {state.activeIllness && (
          <button
            type="button"
            onClick={onOpenVet}
            className="inline-flex animate-pulse items-center gap-1 rounded-full border-2 border-[#C85A53] bg-[#FFE4E1] px-2.5 py-1 text-[11px] font-bold text-[#A83832] sketch-shadow-sm"
          >
            <Heart className="h-3 w-3" />
            {state.activeIllness.vetTreatedAt ? 'กำลังพักฟื้น' : 'ไม่สบาย · พาหาหมอ'}
          </button>
        )}
      </div>

      {/* Center: Gentle real-life observation pills (hidden on ultra-narrow widths if needed, super compact) */}
      <div className="pointer-events-auto hidden items-center gap-1.5 md:flex">
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${TONE_CLASS[obs.hunger.tone]}`}>
          🥣 {obs.hunger.labelTh}
        </span>
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${TONE_CLASS[obs.water.tone]}`}>
          💧 {obs.water.labelTh}
        </span>
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${TONE_CLASS[obs.clean.tone]}`}>
          🫧 {obs.clean.labelTh}
        </span>
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${TONE_CLASS[obs.energy.tone]}`}>
          🌙 {obs.energy.labelTh}
        </span>
      </div>

      {/* Right: Caretaker toggle (Pipi / Bam / Together), real clock, Notebook */}
      <div className="pointer-events-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={cycleCaretaker}
          title="สลับคนดูแลในสมุดบันทึก (พี่พี / แบม / เลี้ยงด้วยกัน)"
          className="rounded-full border-2 border-[#2C2623] bg-[#FFFDF7]/95 px-2.5 py-1 text-[11px] font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#FDE2E4]"
        >
          {caretakerLabel}
        </button>

        <span className="hidden items-center gap-1 rounded-full border-2 border-[#2C2623]/25 bg-[#FFFDF7]/85 px-2.5 py-1 text-[11px] font-semibold text-[#5B4F49] sm:inline-flex">
          <Clock className="h-3 w-3" />
          {timeOfDay.clockLabel}
        </span>

        <button
          type="button"
          onClick={onOpenNotebook}
          title={syncTitle}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2C2623] bg-[#FFF8EC] px-3 py-1 text-[11px] font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#FFE69A]"
        >
          <span className={`h-2 w-2 rounded-full border border-[#2C2623]/40 ${syncDotColor}`} />
          <BookOpen className="h-3.5 w-3.5" />
          <span>สมุดถ้วยฟู</span>
        </button>
      </div>
    </div>
  );
}
