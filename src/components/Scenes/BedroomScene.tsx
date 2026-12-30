import { motion } from 'framer-motion';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import type { TimeOfDayInfo } from '../../hooks/useTimeOfDay';
import type { GrowthSnapshot, SpeakerId } from '../../types/tuayfu';
import { HumanCharacter } from '../Characters/HumanCharacter';
import { TuayfuDog } from '../Characters/TuayfuDog';

interface BedroomSceneProps {
  timeOfDay: TimeOfDayInfo;
  growth: GrowthSnapshot;
  isSleeping: boolean;
  energy: number;
  isSick: boolean;
  cleanliness: number;
  activeSpeaker?: SpeakerId;
  onTuckIntoBed: () => void;
  onWakeTuayfu: () => void;
  onClickPipi: () => void;
  onClickBam: () => void;
  onClickTuayfu: () => void;
  onBackHome: () => void;
}

export function BedroomScene({
  timeOfDay,
  growth,
  isSleeping,
  energy,
  isSick,
  cleanliness,
  activeSpeaker,
  onTuckIntoBed,
  onWakeTuayfu,
  onClickPipi,
  onClickBam,
  onClickTuayfu,
  onBackHome,
}: BedroomSceneProps) {
  const lampDimmed = isSleeping;

  return (
    <div
      className="relative h-full w-full overflow-hidden paper-grain transition-colors duration-700"
      style={{
        backgroundColor: lampDimmed ? '#2B3045' : '#FFF7EB',
      }}
    >
      {/* Cozy bedroom wall stripe & warm wooden floor */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[32%] border-t-[3px] border-[#2C2623] transition-colors duration-700"
        style={{ backgroundColor: lampDimmed ? '#3A3548' : '#EDD9C0' }}
      />

      {/* Bedroom window showing real outside sky */}
      <div className="pointer-events-none absolute left-[12%] top-[14%] h-[32%] w-[20%] overflow-hidden rounded-[18px] border-[3px] border-[#2C2623] sketch-shadow-sm">
        <div
          className="relative h-full w-full"
          style={{
            background: `linear-gradient(180deg, ${
              timeOfDay.isNight || isSleeping ? '#25314D' : timeOfDay.skyTop
            } 0%, ${timeOfDay.isNight || isSleeping ? '#4A587C' : timeOfDay.skyBottom} 100%)`,
          }}
        >
          {(timeOfDay.isNight || isSleeping) ? (
            <>
              <span className="absolute right-4 top-3 text-xl">🌙</span>
              <span className="absolute left-4 top-5 text-xs text-[#FFF3B0]">✦</span>
              <span className="absolute left-12 top-10 text-[10px] text-[#FFF3B0]">✦</span>
            </>
          ) : (
            <span className="absolute right-4 top-3 text-xl">☀️</span>
          )}
          {/* Window cross bars */}
          <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[#2C2623]" />
          <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-[#2C2623]" />
        </div>
      </div>

      {/* Warm bedside table lamp */}
      <div className="pointer-events-none absolute right-[10%] top-[24%] flex flex-col items-center">
        <motion.div
          animate={{ opacity: lampDimmed ? [0.25, 0.38, 0.25] : [0.55, 0.72, 0.55] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute -top-6 h-32 w-32 rounded-full bg-[#FFE69A] blur-2xl"
        />
        <svg viewBox="0 0 80 110" className="relative h-24 w-20" fill="none">
          <path d="M 16 46 L 26 14 L 54 14 L 64 46 Z" fill={lampDimmed ? '#F3D5A5' : '#FFE69A'} stroke="#2C2623" strokeWidth="3" strokeLinejoin="round" />
          <rect x="36" y="46" width="8" height="44" fill="#D8B394" stroke="#2C2623" strokeWidth="3" />
          <ellipse cx="40" cy="92" rx="22" ry="7" fill="#E5B89B" stroke="#2C2623" strokeWidth="3" />
        </svg>
      </div>

      {/* Back button */}
      <button
        type="button"
        onClick={onBackHome}
        className="absolute left-4 top-14 z-30 inline-flex items-center gap-1.5 rounded-full border-2 border-[#2C2623] bg-[#FFFDF7] px-3 py-1.5 text-xs font-semibold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#FDE2E4]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        กลับสวนหน้าบ้าน
      </button>

      {/* Pipi & Bam warmly watching over Tuayfu */}
      <div className="absolute left-[14%] top-[41%] z-20 h-[38%] w-[12%]">
        <HumanCharacter
          person="pipi"
          isSpeaking={activeSpeaker === 'pipi'}
          facing="right"
          onClick={onClickPipi}
        />
      </div>
      <div className="absolute left-[26%] top-[42.5%] z-20 h-[36.5%] w-[12%]">
        <HumanCharacter
          person="bam"
          isSpeaking={activeSpeaker === 'bam'}
          facing="right"
          onClick={onClickBam}
        />
      </div>

      {/* Cozy Plush Dog Bed + Tuayfu */}
      <div className="absolute left-[46%] top-[46%] z-25 flex h-[34%] w-[34%] flex-col items-center justify-end">
        {/* Tuayfu inside the bed */}
        <div
          className="relative z-20 -mb-10 transition-all duration-500"
          style={{
            width: `${Math.round(135 * Math.min(1.12, growth.visualScale + 0.08))}px`,
            height: `${Math.round(115 * Math.min(1.12, growth.visualScale + 0.08))}px`,
          }}
        >
          <TuayfuDog
            growth={growth}
            activity={isSleeping ? 'sleeping' : 'idle'}
            isSick={isSick}
            isDirty={cleanliness < 48}
            isHungry={false}
            allowPatrol={false}
            onClick={onClickTuayfu}
          />
        </div>

        {/* Soft pastel plush dog bed + little bone pillow */}
        <svg viewBox="0 0 280 95" className="relative z-10 h-[82px] w-full overflow-visible" fill="none">
          <ellipse cx="140" cy="84" rx="126" ry="12" fill="#2C2623" fillOpacity="0.18" />
          <ellipse cx="140" cy="54" rx="122" ry="34" fill="#FDE2E4" stroke="#2C2623" strokeWidth="3.5" />
          <ellipse cx="140" cy="52" rx="92" ry="22" fill="#FFF8EC" stroke="#2C2623" strokeWidth="2.5" />
          {/* Little plush bone beside pillow */}
          <path
            d="M 216 74 C 212 70, 218 65, 222 69 L 236 69 C 240 65, 246 70, 242 74 C 246 78, 240 83, 236 79 L 222 79 C 218 83, 212 78, 216 74 Z"
            fill="#FFE69A"
            stroke="#2C2623"
            strokeWidth="2.2"
          />
        </svg>

        {/* Soft tucked blanket overlay when sleeping */}
        {isSleeping && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="pointer-events-none absolute bottom-6 z-25 h-10 w-[56%] rounded-t-[28px] rounded-b-[14px] border-[2.5px] border-[#2C2623] bg-[#A9D6E5]/90"
          />
        )}
      </div>

      {/* Sleep / Wake control card */}
      <div className="absolute bottom-20 right-6 z-30 w-64 rounded-[20px] border-[2.8px] border-[#2C2623] bg-[#FFFDF7]/95 p-3.5 sketch-shadow">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="font-hand text-sm font-bold text-[#2C2623]">
            {isSleeping ? '🌙 ถ้วยฟูกำลังหลับปุ๋ย' : '🛏️ มุมที่นอนถ้วยฟู'}
          </span>
          <span className="rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[10px] font-bold text-[#4C1D95]">
            พักผ่อน {Math.round(energy)}%
          </span>
        </div>
        <p className="mb-2.5 text-[11px] leading-relaxed text-[#5B4F49]">
          วัย{growth.stageLabelTh}ต้องการการนอนราว{' '}
          <strong>{growth.recommendedSleepHoursPerDay}</strong> เพื่อการเจริญเติบโตที่แข็งแรง
        </p>

        {isSleeping ? (
          <button
            type="button"
            onClick={onWakeTuayfu}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#2C2623] bg-[#FFE69A] px-3 py-2 text-xs font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#FBD975] active:scale-95"
          >
            <Sun className="h-3.5 w-3.5" />
            ปลุกถ้วยฟูเบาๆ
          </button>
        ) : (
          <button
            type="button"
            onClick={onTuckIntoBed}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#2C2623] bg-[#C9D6FF] px-3 py-2 text-xs font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#B4C6FF] active:scale-95"
          >
            <Moon className="h-3.5 w-3.5" />
            ห่มผ้าส่งถ้วยฟูเข้านอน
          </button>
        )}
      </div>
    </div>
  );
}
