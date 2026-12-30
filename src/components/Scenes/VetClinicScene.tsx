import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, HeartPulse, Stethoscope, Syringe } from 'lucide-react';
import { ILLNESS_CATALOG, VACCINE_SCHEDULE } from '../../data/veterinaryData';
import type { ActiveIllness, GrowthSnapshot } from '../../types/tuayfu';
import { TuayfuDog } from '../Characters/TuayfuDog';

interface VetClinicSceneProps {
  growth: GrowthSnapshot;
  realAgeDays: number;
  activeIllness: ActiveIllness | null;
  completedVaccines: string[];
  cleanliness: number;
  onTreatIllness: () => void;
  onWellnessCheckup: () => void;
  onReceiveVaccine: (vaccineId: string) => void;
  onGoRestInBed: () => void;
  onBackHome: () => void;
}

export function VetClinicScene({
  growth,
  realAgeDays,
  activeIllness,
  completedVaccines,
  cleanliness,
  onTreatIllness,
  onWellnessCheckup,
  onReceiveVaccine,
  onGoRestInBed,
  onBackHome,
}: VetClinicSceneProps) {
  const illnessDef = activeIllness ? ILLNESS_CATALOG[activeIllness.id] : null;
  const remainingRecoverHrs =
    activeIllness?.recoverAt
      ? Math.max(1, Math.ceil((activeIllness.recoverAt - Date.now()) / (60 * 60 * 1000)))
      : null;

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#EDF8F2] via-[#FFFDF7] to-[#F7F1E5] paper-grain">
      {/* Clinic floor */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] border-t-[3px] border-[#2C2623] bg-[#EDE5D8]" />

      {/* Clinic wall sign */}
      <div className="pointer-events-none absolute left-1/2 top-14 -translate-x-1/2 rounded-full border-2 border-[#2C2623] bg-[#FFFDF7] px-4 py-1 text-xs font-bold text-[#2C2623] sketch-shadow-sm">
        🏥 คลินิกสัตวแพทย์บ้านถ้วยฟู
      </div>

      {/* Back home */}
      <button
        type="button"
        onClick={onBackHome}
        className="absolute left-4 top-14 z-30 inline-flex items-center gap-1.5 rounded-full border-2 border-[#2C2623] bg-[#FFFDF7] px-3 py-1.5 text-xs font-semibold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#FDE2E4]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        กลับบ้าน
      </button>

      {/* Main Layout: Left Exam Table + Friendly Vet | Right Diagnosis / Vaccines Card */}
      <div className="relative z-20 flex h-full w-full max-w-5xl items-center justify-between gap-4 px-5 pb-14 pt-20">
        {/* Left: Friendly Illustrated Vet & Tuayfu on Exam Table */}
        <div className="relative flex h-full w-[46%] items-end justify-center pb-4">
          {/* Friendly Veterinarian SVG */}
          <motion.svg
            viewBox="0 0 130 200"
            className="h-[78%] w-auto overflow-visible"
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            fill="none"
          >
            {/* Hair & head */}
            <circle cx="65" cy="46" r="28" fill="#5D473A" stroke="#2C2623" strokeWidth="3" />
            <circle cx="65" cy="52" r="24" fill="#F7DAC0" stroke="#2C2623" strokeWidth="3" />
            {/* Friendly eyes & glasses */}
            <circle cx="56" cy="51" r="6" fill="#FFFFFF" fillOpacity="0.45" stroke="#2C2623" strokeWidth="2.2" />
            <circle cx="74" cy="51" r="6" fill="#FFFFFF" fillOpacity="0.45" stroke="#2C2623" strokeWidth="2.2" />
            <line x1="62" y1="51" x2="68" y2="51" stroke="#2C2623" strokeWidth="2" />
            <circle cx="56" cy="51" r="2" fill="#2C2623" />
            <circle cx="74" cy="51" r="2" fill="#2C2623" />
            <path d="M 59 61 Q 65 66 71 61" stroke="#2C2623" strokeWidth="2.2" strokeLinecap="round" />
            {/* White veterinary coat */}
            <path d="M 36 80 C 36 74, 94 74, 94 80 L 102 184 L 28 184 Z" fill="#FFFFFF" stroke="#2C2623" strokeWidth="3.2" strokeLinejoin="round" />
            {/* Pastel scrub underneath */}
            <path d="M 54 78 L 65 112 L 76 78 Z" fill="#B8E0D2" stroke="#2C2623" strokeWidth="2.4" />
            {/* Stethoscope */}
            <path d="M 50 84 C 46 112, 84 112, 80 84" stroke="#5B7B8C" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="65" cy="114" r="6" fill="#A9D6E5" stroke="#2C2623" strokeWidth="2.2" />
          </motion.svg>

          {/* Exam Table with Tuayfu */}
          <div className="relative -ml-4 flex flex-col items-center">
            <div
              className="relative z-10 -mb-3"
              style={{
                width: `${Math.round(118 * Math.min(1.1, growth.visualScale + 0.05))}px`,
                height: `${Math.round(118 * Math.min(1.1, growth.visualScale + 0.05))}px`,
              }}
            >
              <TuayfuDog
                growth={growth}
                activity="vet-check"
                isSick={Boolean(activeIllness)}
                isDirty={cleanliness < 48}
                isHungry={false}
                allowPatrol={false}
              />
            </div>
            {/* Pastel Vet Exam Table */}
            <svg viewBox="0 0 180 86" className="h-[74px] w-[165px]" fill="none">
              <rect x="8" y="4" width="164" height="18" rx="6" fill="#D8EED5" stroke="#2C2623" strokeWidth="3" />
              <rect x="28" y="22" width="12" height="58" rx="3" fill="#FFFDF7" stroke="#2C2623" strokeWidth="2.8" />
              <rect x="140" y="22" width="12" height="58" rx="3" fill="#FFFDF7" stroke="#2C2623" strokeWidth="2.8" />
            </svg>
          </div>
        </div>

        {/* Right: Clinical Care & Vaccination Card */}
        <div className="notebook-scroll max-h-full w-[52%] overflow-y-auto rounded-[22px] border-[3px] border-[#2C2623] bg-[#FFFDF7] p-4 sketch-shadow">
          {activeIllness && illnessDef ? (
            /* ILLNESS DIAGNOSIS & TREATMENT MODE */
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-[#FFE4E1] px-2.5 py-0.5 text-[10px] font-bold text-[#B84A44]">
                    {activeIllness.vetTreatedAt ? 'กำลังพักฟื้นหลังรับยา' : 'ตรวจพบอาการไม่สบาย'}
                  </span>
                  <h2 className="font-hand mt-1 text-base font-bold text-[#2C2623]">
                    {illnessDef.nameTh}
                  </h2>
                </div>
                <div className="rounded-xl border border-[#2C2623]/20 bg-[#FFF8EC] px-2.5 py-1 text-right text-[11px]">
                  <div className="font-bold text-[#C85A53]">🌡️ {activeIllness.temperatureC}°C</div>
                  <div className="text-[10px] text-[#6B5E57]">ปกติ 38.0–39.2°C</div>
                </div>
              </div>

              <div className="rounded-xl border-2 border-[#2C2623]/15 bg-[#FFF9F2] p-2.5 text-xs leading-relaxed text-[#433A36]">
                <p className="font-bold text-[#2C2623]">🩺 ความเห็นคุณหมอ:</p>
                <p className="mt-0.5">{illnessDef.vetExplanationTh}</p>
                <p className="mt-1.5 text-[11px] text-[#7A6B63]">
                  สาเหตุที่สังเกตได้: {activeIllness.triggerNoteTh}
                </p>
              </div>

              <div className="rounded-xl border border-[#D8EED5] bg-[#F3FBF2] p-2.5 text-[11px] leading-relaxed text-[#2C4F29]">
                <strong>การดูแลที่บ้าน:</strong> {illnessDef.homeCareAdviceTh}
              </div>

              {!activeIllness.vetTreatedAt ? (
                <button
                  type="button"
                  onClick={onTreatIllness}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#2C2623] bg-[#D8EED5] px-4 py-2.5 text-sm font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#C3E5BE] active:scale-95"
                >
                  <Stethoscope className="h-4 w-4" />
                  ให้คุณหมอตรวจและรักษาเลย
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="rounded-xl border-2 border-[#A9D6E5] bg-[#EEF8FD] p-2.5 text-xs text-[#244E63]">
                    ✅ รับยาเรียบร้อยแล้ว ({illnessDef.treatmentTh}) — คาดว่าจะหายดีในอีกประมาณ{' '}
                    <strong>{remainingRecoverHrs} ชั่วโมง</strong>
                  </div>
                  <button
                    type="button"
                    onClick={onGoRestInBed}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#2C2623] bg-[#C9D6FF] px-4 py-2 text-xs font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#B4C6FF]"
                  >
                    🌙 พาถ้วยฟูกลับไปนอนพักบนที่นอนอุ่นๆ
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* HEALTHY WELLNESS & PUPPY VACCINATION MODE */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="inline-block rounded-full bg-[#D8EED5] px-2.5 py-0.5 text-[10px] font-bold text-[#2D5A27]">
                    สุขภาพแข็งแรงดีมาก ✨
                  </span>
                  <h2 className="font-hand mt-1 text-base font-bold text-[#2C2623]">
                    ตรวจสุขภาพและวัคซีนตามวัย
                  </h2>
                </div>
                <div className="rounded-xl border border-[#2C2623]/20 bg-[#FFF8EC] px-2.5 py-1 text-right text-[11px]">
                  <div className="font-bold">⚖️ {growth.weightKg} กก.</div>
                  <div className="text-[10px] text-[#6B5E57]">สูง {growth.heightCm} ซม.</div>
                </div>
              </div>

              <button
                type="button"
                onClick={onWellnessCheckup}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#2C2623] bg-[#D8EED5] px-3 py-2 text-xs font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#C3E5BE] active:scale-95"
              >
                <HeartPulse className="h-4 w-4" />
                ตรวจสุขภาพทั่วไปกับคุณหมอ
              </button>

              {/* Puppy Vaccination Schedule */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-[#5B4F49]">
                  💉 ตารางวัคซีนสุนัขตามมาตรฐานสัตวแพทย์ (AAHA)
                </p>
                {VACCINE_SCHEDULE.map((vac) => {
                  const done = completedVaccines.includes(vac.id);
                  const isDue = !done && realAgeDays >= vac.recommendedAgeDays - 3;
                  const daysUntil = Math.max(0, Math.ceil(vac.recommendedAgeDays - realAgeDays));

                  return (
                    <div
                      key={vac.id}
                      className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#2C2623]/15 bg-[#FFFDF9] px-2.5 py-2"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-[#2C2623]">{vac.nameTh}</div>
                        <div className="text-[10px] text-[#6B5E57]">{vac.ageLabelTh}</div>
                      </div>
                      {done ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D8EED5] px-2 py-0.5 text-[10px] font-bold text-[#2D5A27]">
                          <CheckCircle2 className="h-3 w-3" /> ฉีดแล้ว
                        </span>
                      ) : isDue ? (
                        <button
                          type="button"
                          onClick={() => onReceiveVaccine(vac.id)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-[#2C2623] bg-[#FFE69A] px-2.5 py-1 text-[10px] font-bold text-[#2C2623] transition hover:bg-[#FBD975]"
                        >
                          <Syringe className="h-3 w-3" /> รับวัคซีน
                        </button>
                      ) : (
                        <span className="shrink-0 rounded-full bg-[#F3EDE4] px-2 py-0.5 text-[10px] font-semibold text-[#7A6B63]">
                          อีก {daysUntil} วัน
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
