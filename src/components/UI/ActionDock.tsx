import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bath, Droplets, Home, Moon, Stethoscope, Utensils } from 'lucide-react';
import { MEAL_OPTIONS } from '../../data/veterinaryData';
import type { GrowthSnapshot, MealTypeId, SceneId } from '../../types/tuayfu';

interface ActionDockProps {
  scene: SceneId;
  growth: GrowthSnapshot;
  isSleeping: boolean;
  isSick: boolean;
  fullness: number;
  hydration: number;
  cleanliness: number;
  energy: number;
  onSelectScene: (s: SceneId) => void;
  onFeed: (mealId: MealTypeId) => void;
  onGiveWater: () => void;
}

export function ActionDock({
  scene,
  growth,
  isSleeping,
  isSick,
  fullness,
  hydration,
  cleanliness,
  energy,
  onSelectScene,
  onFeed,
  onGiveWater,
}: ActionDockProps) {
  const [mealMenuOpen, setMealMenuOpen] = useState(false);

  const isPuppy = growth.stage === 'baby-puppy' || growth.stage === 'growing-puppy';
  const suggestedMeals = MEAL_OPTIONS.filter((m) => {
    if (m.id === 'adult-kibble' && isPuppy) return false;
    if (m.id === 'puppy-kibble' && !isPuppy) return false;
    return true;
  });

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-50 flex flex-col items-center px-3">
      {/* Meal Picker Popover */}
      <AnimatePresence>
        {mealMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            className="pointer-events-auto mb-2 w-full max-w-md rounded-[20px] border-[2.8px] border-[#2C2623] bg-[#FFFDF7] p-3 sketch-shadow"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-hand text-sm font-bold text-[#2C2623]">
                🥣 เลือกมื้ออาหารให้ถ้วยฟู ({growth.recommendedMealsPerDay} มื้อ/วัน)
              </span>
              <button
                type="button"
                onClick={() => setMealMenuOpen(false)}
                className="text-xs font-bold text-[#7A6B63] hover:text-[#2C2623]"
              >
                ปิด
              </button>
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
              {suggestedMeals.map((meal) => (
                <button
                  key={meal.id}
                  type="button"
                  onClick={() => {
                    onFeed(meal.id);
                    setMealMenuOpen(false);
                  }}
                  className="flex flex-col items-start rounded-2xl border-2 border-[#2C2623]/25 bg-[#FFF8EC] p-2 text-left transition hover:border-[#2C2623] hover:bg-[#FFE69A]/45 active:scale-95"
                >
                  <span className="text-lg leading-none">{meal.emoji}</span>
                  <span className="mt-1 text-[11px] font-bold leading-snug text-[#2C2623]">
                    {meal.nameTh}
                  </span>
                  <span className="mt-0.5 text-[10px] leading-tight text-[#6B5E57]">
                    {meal.subtitleTh}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Hand-Drawn Care Dock */}
      <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border-[2.8px] border-[#2C2623] bg-[#FFFDF7]/95 px-2.5 py-1.5 sketch-shadow backdrop-blur-xs [@media(max-height:450px)]:py-1">
        {/* Home */}
        <DockButton
          active={scene === 'garden'}
          label="หน้าบ้าน"
          icon={<Home className="h-3.5 w-3.5" />}
          onClick={() => {
            setMealMenuOpen(false);
            onSelectScene('garden');
          }}
        />

        {/* Feed */}
        <DockButton
          active={mealMenuOpen}
          badge={fullness < 40}
          label="ป้อนข้าว"
          accentBg="bg-[#FFE69A]"
          icon={<Utensils className="h-3.5 w-3.5" />}
          onClick={() => setMealMenuOpen((v) => !v)}
        />

        {/* Water */}
        <DockButton
          badge={hydration < 40}
          label="ให้น้ำ"
          accentBg="bg-[#DCEFF7]"
          icon={<Droplets className="h-3.5 w-3.5" />}
          onClick={() => {
            setMealMenuOpen(false);
            onGiveWater();
          }}
        />

        {/* Bath & Grooming */}
        <DockButton
          active={scene === 'bath'}
          badge={cleanliness < 42}
          label="อาบน้ำ"
          accentBg="bg-[#E7F4FC]"
          icon={<Bath className="h-3.5 w-3.5" />}
          onClick={() => {
            setMealMenuOpen(false);
            onSelectScene('bath');
          }}
        />

        {/* Bedtime / Sleep */}
        <DockButton
          active={scene === 'bedroom'}
          badge={!isSleeping && energy < 38}
          label={isSleeping ? 'กำลังนอน' : 'เข้านอน'}
          accentBg="bg-[#E3E7FF]"
          icon={<Moon className="h-3.5 w-3.5" />}
          onClick={() => {
            setMealMenuOpen(false);
            onSelectScene('bedroom');
          }}
        />

        {/* Vet Clinic */}
        <DockButton
          active={scene === 'vet'}
          badge={isSick}
          urgent={isSick}
          label="โรงพยาบาล"
          accentBg="bg-[#D8EED5]"
          icon={<Stethoscope className="h-3.5 w-3.5" />}
          onClick={() => {
            setMealMenuOpen(false);
            onSelectScene('vet');
          }}
        />
      </div>
    </div>
  );
}

interface DockButtonProps {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  badge?: boolean;
  urgent?: boolean;
  accentBg?: string;
  onClick: () => void;
}

function DockButton({
  label,
  icon,
  active = false,
  badge = false,
  urgent = false,
  accentBg = 'bg-[#FDE2E4]',
  onClick,
}: DockButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-bold text-[#2C2623] transition active:scale-95 [@media(max-height:450px)]:px-2.5 [@media(max-height:450px)]:py-1 [@media(max-height:450px)]:text-[11px] ${
        active
          ? `border-[#2C2623] ${accentBg} sketch-shadow-sm`
          : 'border-transparent bg-transparent hover:border-[#2C2623]/25 hover:bg-[#FFF3E4]'
      }`}
    >
      {icon}
      <span>{label}</span>
      {badge && (
        <span
          className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-[#2C2623] ${
            urgent ? 'animate-ping bg-[#E5534B]' : 'bg-[#F28482]'
          }`}
        />
      )}
    </button>
  );
}
