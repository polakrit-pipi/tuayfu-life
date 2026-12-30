import { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Sparkles, Wind, Brush, ArrowLeft } from 'lucide-react';
import type { GrowthSnapshot, TuayfuActivity } from '../../types/tuayfu';
import { TuayfuDog } from '../Characters/TuayfuDog';

interface BathSceneProps {
  growth: GrowthSnapshot;
  cleanliness: number;
  daysSinceBath: number;
  isSick: boolean;
  onCompleteBath: () => void;
  onBrushCoat: () => void;
  onBackHome: () => void;
}

type BathStep = 'ready' | 'shampoo' | 'rinse' | 'dry' | 'done';

export function BathScene({
  growth,
  cleanliness,
  daysSinceBath,
  isSick,
  onCompleteBath,
  onBrushCoat,
  onBackHome,
}: BathSceneProps) {
  const [step, setStep] = useState<BathStep>('ready');
  const bathedRecently = daysSinceBath < 3 && cleanliness >= 85;

  const dogActivity: TuayfuActivity =
    step === 'shampoo'
      ? 'soapy'
      : step === 'rinse'
        ? 'bathing'
        : step === 'dry'
          ? 'drying'
          : step === 'done'
            ? 'happy-pet'
            : 'idle';

  const handleDryFinish = () => {
    setStep('done');
    onCompleteBath();
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#E7F4FC] via-[#F6FBFE] to-[#FFFDF7] paper-grain">
      {/* Subtle pastel bathroom tiles backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(44,38,35,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(44,38,35,0.08) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      {/* Warm bathroom floor */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] border-t-[3px] border-[#2C2623] bg-[#F5E8D7]" />

      {/* Floating decorative soap bubbles */}
      {(step === 'shampoo' || step === 'rinse') && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[18, 32, 48, 62, 76, 84].map((left, idx) => (
            <motion.div
              key={left}
              style={{ left: `${left}%` }}
              className="absolute bottom-[28%] h-7 w-7 rounded-full border-2 border-[#89C2D9] bg-white/75"
              animate={{ y: [0, -180 - idx * 20], x: [0, idx % 2 === 0 ? 18 : -16], opacity: [0, 0.9, 0] }}
              transition={{ duration: 3.2, delay: idx * 0.4, repeat: Infinity }}
            />
          ))}
        </div>
      )}

      {/* Back to home pill */}
      <button
        type="button"
        onClick={onBackHome}
        className="absolute left-4 top-14 z-30 inline-flex items-center gap-1.5 rounded-full border-2 border-[#2C2623] bg-[#FFFDF7] px-3 py-1.5 text-xs font-semibold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#FDE2E4]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        กลับสวนหน้าบ้าน
      </button>

      {/* Main Bath Stage (Tub + Tuayfu + Controls) */}
      <div className="relative z-20 flex w-full max-w-4xl items-center justify-around gap-4 px-6 pb-8 pt-10">
        {/* Left: Tub & Tuayfu */}
        <div className="relative flex h-[230px] w-[290px] flex-col items-center justify-end sm:h-[260px] sm:w-[320px]">
          {/* Animated shower water stream during rinse */}
          {step === 'rinse' && (
            <div className="pointer-events-none absolute top-0 flex gap-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.span
                  key={i}
                  className="h-6 w-1 rounded-full bg-[#74C0FC]"
                  animate={{ y: [0, 120], opacity: [0.9, 0] }}
                  transition={{ duration: 0.75, delay: i * 0.14, repeat: Infinity }}
                />
              ))}
            </div>
          )}

          {/* Warm blow-dryer breeze lines during dry */}
          {step === 'dry' && (
            <motion.div
              className="pointer-events-none absolute right-2 top-[28%] font-hand text-sm font-bold text-[#F28482]"
              animate={{ x: [12, -16], opacity: [0, 1, 0] }}
              transition={{ duration: 0.9, repeat: Infinity }}
            >
              〰️ ฟู่ๆ อุ่นสบาย 〰️
            </motion.div>
          )}

          {/* Tuayfu standing happily in the bath tub */}
          <div
            className="relative z-10 -mb-11 transition-all duration-500"
            style={{
              width: `${Math.round(135 * Math.min(1.12, growth.visualScale + 0.12))}px`,
              height: `${Math.round(135 * Math.min(1.12, growth.visualScale + 0.12))}px`,
            }}
          >
            <TuayfuDog
              growth={growth}
              activity={dogActivity}
              isSick={isSick}
              isDirty={cleanliness < 48 && step === 'ready'}
              isHungry={false}
              allowPatrol={false}
            />
          </div>

          {/* Hand-drawn pastel bath tub */}
          <svg viewBox="0 0 280 110" className="relative z-20 h-[105px] w-full overflow-visible" fill="none">
            <ellipse cx="140" cy="100" rx="115" ry="9" fill="#2C2623" fillOpacity="0.14" />
            <path
              d="M 24 24 L 44 88 C 47 96, 62 98, 80 98 L 200 98 C 218 98, 233 96, 236 88 L 256 24 Z"
              fill="#FFFDF7"
              stroke="#2C2623"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <rect x="14" y="16" width="252" height="16" rx="8" fill="#A9D6E5" stroke="#2C2623" strokeWidth="3.2" />
            {/* Cute rubber ducky sitting on tub edge */}
            <circle cx="228" cy="10" r="9" fill="#FFE69A" stroke="#2C2623" strokeWidth="2.4" />
            <polygon points="236,10 244,12 236,15" fill="#F4A261" stroke="#2C2623" strokeWidth="1.6" />
            <circle cx="231" cy="8" r="1.5" fill="#2C2623" />
          </svg>
        </div>

        {/* Right: Calm Step-by-Step Real Grooming Panel */}
        <div className="w-full max-w-sm rounded-[22px] border-[3px] border-[#2C2623] bg-[#FFFDF7] p-4 sketch-shadow">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-hand text-lg font-bold text-[#2C2623]">
              🫧 มุมอาบน้ำและแปรงขนถ้วยฟู
            </h2>
            <span className="rounded-full border border-[#2C2623]/25 bg-[#E7F4FC] px-2.5 py-0.5 text-[11px] font-semibold">
              สะอาด {Math.round(cleanliness)}%
            </span>
          </div>

          {isSick ? (
            <div className="rounded-xl border-2 border-[#F28482]/40 bg-[#FFF3EE] p-3 text-xs leading-relaxed text-[#7A3B36]">
              ถ้วยฟูกำลังไม่สบายตัวอยู่ คุณหมอแนะนำให้<strong>งดอาบน้ำชั่วคราว</strong>ก่อนนะ ใช้แปรงขนเบาๆ ให้สบายตัวแทนได้เลย 💛
            </div>
          ) : bathedRecently && step === 'ready' ? (
            <div className="mb-3 rounded-xl border-2 border-[#A9D6E5] bg-[#EDF7FC] p-2.5 text-xs leading-relaxed text-[#2C2623]">
              💡 ถ้วยฟูเพิ่งอาบน้ำไปไม่นาน ขนยังหอมฟูอยู่เลย! โกลเด้นควรอาบน้ำทุก <strong>2–4 สัปดาห์</strong> เพื่อไม่ให้ผิวแห้ง แต่แปรงขนได้ทุกวันนะ
            </div>
          ) : (
            <p className="mb-3 text-xs leading-relaxed text-[#5B4F49]">
              ขั้นตอนอาบน้ำโกลเด้นให้ถูกวิธี: ฟอกแชมพูอ่อนโยน → ล้างน้ำอุ่น → <strong>เป่าขนและเช็ดใบหูให้แห้งสนิท</strong> เพื่อลดโอกาสหูอักเสบ
            </p>
          )}

          {/* Bath Step Buttons */}
          <div className="flex flex-col gap-2">
            {!isSick && (
              <>
                {step === 'ready' && (
                  <button
                    type="button"
                    onClick={() => setStep('shampoo')}
                    className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#2C2623] bg-[#A9D6E5] px-4 py-2.5 text-sm font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#95CBE0] active:scale-95"
                  >
                    <Sparkles className="h-4 w-4" />
                    1. ฟอกแชมพูสูตรอ่อนโยน
                  </button>
                )}

                {step === 'shampoo' && (
                  <button
                    type="button"
                    onClick={() => setStep('rinse')}
                    className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#2C2623] bg-[#BEE3F8] px-4 py-2.5 text-sm font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#A6D8F5] active:scale-95"
                  >
                    <Droplets className="h-4 w-4" />
                    2. ล้างฟองด้วยน้ำอุ่นให้สะอาด
                  </button>
                )}

                {step === 'rinse' && (
                  <button
                    type="button"
                    onClick={() => setStep('dry')}
                    className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#2C2623] bg-[#FFE69A] px-4 py-2.5 text-sm font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#FBD975] active:scale-95"
                  >
                    <Wind className="h-4 w-4" />
                    3. เป่าขนและเช็ดใบหูให้แห้งสนิท
                  </button>
                )}

                {step === 'dry' && (
                  <button
                    type="button"
                    onClick={handleDryFinish}
                    className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#2C2623] bg-[#D8EED5] px-4 py-2.5 text-sm font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#C3E5BE] active:scale-95"
                  >
                    ✨ เป่าแห้งหอมฟูแล้ว เสร็จเรียบร้อย!
                  </button>
                )}

                {step === 'done' && (
                  <div className="rounded-xl border-2 border-[#2C2623]/20 bg-[#EBF7E9] p-2.5 text-center text-xs font-semibold text-[#2E5E2A]">
                    ตัวหอมฟูแล้ว! กลับไปวิ่งเล่นที่สวนหน้าบ้านกันเถอะ 🏡
                  </div>
                )}
              </>
            )}

            {/* Gentle Brushing always available */}
            <button
              type="button"
              onClick={onBrushCoat}
              className="mt-1 flex items-center justify-center gap-2 rounded-2xl border-2 border-[#2C2623] bg-[#FFF8EC] px-4 py-2 text-xs font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#FDE2E4] active:scale-95"
            >
              <Brush className="h-3.5 w-3.5" />
              แปรงขนสีทองเบาๆ (ทำได้ทุกวัน)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
