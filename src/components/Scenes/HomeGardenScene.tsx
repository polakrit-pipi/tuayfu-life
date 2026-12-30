import { motion } from 'framer-motion';
import type { TimeOfDayInfo } from '../../hooks/useTimeOfDay';
import type {
  CaretakerId,
  GrowthSnapshot,
  SpeakerId,
  TuayfuActivity,
} from '../../types/tuayfu';
import { HumanCharacter } from '../Characters/HumanCharacter';
import { TuayfuDog } from '../Characters/TuayfuDog';

interface HomeGardenSceneProps {
  timeOfDay: TimeOfDayInfo;
  growth: GrowthSnapshot;
  activity: TuayfuActivity;
  caretaker: CaretakerId;
  activeSpeaker?: SpeakerId;
  hydration: number;
  fullness: number;
  cleanliness: number;
  isSick: boolean;
  bowlFilled: boolean;
  onClickPipi: () => void;
  onClickBam: () => void;
  onClickTuayfu: () => void;
  onClickWaterBowl: () => void;
  onClickFoodBowl: () => void;
}

export function HomeGardenScene({
  timeOfDay,
  growth,
  activity,
  caretaker,
  activeSpeaker,
  hydration,
  fullness,
  cleanliness,
  isSick,
  bowlFilled,
  onClickPipi,
  onClickBam,
  onClickTuayfu,
  onClickWaterBowl,
  onClickFoodBowl,
}: HomeGardenSceneProps) {
  // Real-time biological sizing:
  // Tiny 2.5m puppy sits adorably small (~9.5% width) and grows steadily to full Golden (~18.5% width)!
  const dogWidthPct = 15.2 * growth.visualScale;
  const dogHeightPct = 25.5 * growth.visualScale;
  // Keep paws planted cleanly on the continuous grass line (y ~ 79%)
  const dogTopPct = 79.5 - dogHeightPct;

  const waterHeight = Math.max(2, Math.min(12, (hydration / 100) * 12));

  return (
    <div
      className="relative h-full w-full overflow-hidden paper-grain transition-colors duration-1000"
      style={{
        background: `linear-gradient(180deg, ${timeOfDay.skyTop} 0%, ${timeOfDay.skyBottom} 74%)`,
      }}
    >
      {/* Night twinkling stars */}
      {timeOfDay.isNight && (
        <div className="pointer-events-none absolute inset-0">
          {[
            { left: '12%', top: '14%', d: 0 },
            { left: '26%', top: '19%', d: 0.7 },
            { left: '44%', top: '12%', d: 1.3 },
            { left: '62%', top: '16%', d: 0.4 },
            { left: '74%', top: '10%', d: 1.1 },
            { left: '89%', top: '24%', d: 0.8 },
          ].map((s, i) => (
            <motion.span
              key={i}
              style={{ left: s.left, top: s.top }}
              className="absolute text-xs text-[#FFF3B0]"
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.2, 0.85] }}
              transition={{ duration: 2.8, delay: s.d, repeat: Infinity }}
            >
              ✦
            </motion.span>
          ))}
        </div>
      )}

      {/* Sun or Crescent Moon */}
      <div className="pointer-events-none absolute right-[8%] top-[12%] h-[15%] w-[9%]">
        {timeOfDay.isNight ? (
          <motion.svg
            viewBox="0 0 110 110"
            className="h-full w-full overflow-visible"
            animate={{ rotate: [-4, 4, -4] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M 66 18 C 40 20, 22 42, 26 68 C 30 92, 56 102, 80 90 C 62 90, 48 76, 48 56 C 48 38, 56 26, 66 18 Z"
              fill="#FFF3B0"
              stroke="#2C2623"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </motion.svg>
        ) : (
          <motion.svg
            viewBox="0 0 120 120"
            className="h-full w-full overflow-visible"
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 54, repeat: Infinity, ease: 'linear' }}
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="60"
                y1="10"
                x2="60"
                y2="22"
                stroke="#F6C26B"
                strokeWidth="4.5"
                strokeLinecap="round"
                transform={`rotate(${deg} 60 60)`}
              />
            ))}
            <circle cx="60" cy="60" r="28" fill="#FFE69A" stroke="#2C2623" strokeWidth="3" />
            <circle cx="50" cy="59" r="2.2" fill="#2C2623" />
            <circle cx="70" cy="59" r="2.2" fill="#2C2623" />
            <path d="M 55 65 Q 60 70 65 65" stroke="#2C2623" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <circle cx="44" cy="64" r="3.5" fill="#F9B4AB" opacity="0.7" />
            <circle cx="76" cy="64" r="3.5" fill="#F9B4AB" opacity="0.7" />
          </motion.svg>
        )}
      </div>

      {/* Drifting Clouds */}
      <motion.svg
        viewBox="0 0 180 90"
        className="pointer-events-none absolute left-[15%] top-[12%] h-[11%] w-[14%]"
        style={{ opacity: timeOfDay.isNight ? 0.28 : 0.9 }}
        animate={{ x: [-8, 12, -8] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M 36 68 C 18 68, 12 52, 24 42 C 26 24, 52 16, 68 28 C 80 12, 114 14, 122 32 C 142 30, 158 46, 148 62 C 144 68, 134 68, 124 68 Z"
          fill="#FFFFFF"
          stroke="#2C2623"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </motion.svg>
      <motion.svg
        viewBox="0 0 180 90"
        className="pointer-events-none absolute left-[54%] top-[15%] h-[10%] w-[13%]"
        style={{ opacity: timeOfDay.isNight ? 0.25 : 0.88 }}
        animate={{ x: [10, -10, 10] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M 32 66 C 14 66, 14 44, 34 40 C 42 20, 78 16, 92 32 C 108 20, 138 28, 140 46 C 156 48, 156 66, 136 66 Z"
          fill="#FFFFFF"
          stroke="#2C2623"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </motion.svg>

      {/* Distant Rolling Hills */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d="M -40 695 Q 240 615 560 668 T 1180 652 T 1650 680 L 1650 920 L -40 920 Z"
          fill={timeOfDay.hillColor}
          opacity="0.86"
        />
        <path
          d="M -40 695 Q 240 615 560 668 T 1180 652 T 1650 680"
          fill="none"
          stroke="#2C2623"
          strokeOpacity="0.12"
          strokeWidth="2.5"
        />
      </svg>

      {/* Continuous Pastel Lawn Ground */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[27%]">
        <svg viewBox="0 0 1600 240" preserveAspectRatio="none" className="h-full w-full overflow-visible">
          <path
            d="M -20 26 Q 280 14 620 24 T 1240 20 T 1620 26 L 1620 260 L -20 260 Z"
            fill={timeOfDay.groundColor}
          />
          <path
            d="M 40 52 Q 420 42 820 55 T 1560 48"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={timeOfDay.isNight ? '0.12' : '0.45'}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M -10 26 C 220 18, 430 29, 680 23 C 930 17, 1210 28, 1610 24"
            fill="none"
            stroke="#2C2623"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <ellipse cx="290" cy="74" rx="28" ry="8" fill="#F3E7D3" stroke="#2C2623" strokeOpacity="0.3" strokeWidth="2" />
          <ellipse cx="362" cy="88" rx="24" ry="7" fill="#F3E7D3" stroke="#2C2623" strokeOpacity="0.3" strokeWidth="2" />
        </svg>
      </div>

      {/* Cozy Tree behind house */}
      <motion.svg
        viewBox="0 0 130 220"
        className="pointer-events-none absolute left-[28%] top-[44%] h-[33%] w-[11%] origin-bottom overflow-visible"
        animate={{ rotate: [-1.2, 1.4, -1.2] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M 55 212 C 56 175, 58 145, 56 122 L 74 122 C 72 145, 74 175, 76 212 Z" fill="#D8B394" stroke="#2C2623" strokeWidth="3.2" />
        <path d="M 32 128 C 12 122, 10 92, 26 82 C 20 56, 46 34, 68 42 C 88 30, 116 50, 108 78 C 124 90, 118 122, 96 128 C 82 135, 48 135, 32 128 Z" fill="#C7E9C0" stroke="#2C2623" strokeWidth="3.2" />
        <circle cx="46" cy="84" r="5" fill="#F9B4AB" stroke="#2C2623" strokeWidth="1.8" />
        <circle cx="82" cy="70" r="5" fill="#F9B4AB" stroke="#2C2623" strokeWidth="1.8" />
      </motion.svg>

      {/* Hand-Drawn Pipi & Bam Cottage (windows glow warmly at night!) */}
      <div className="pointer-events-none absolute left-[2%] top-[24%] h-[55%] w-[30%]">
        <svg viewBox="0 0 380 340" className="h-full w-full overflow-visible" fill="none">
          {/* Chimney smoke */}
          {[0, 1, 2].map((i) => (
            <motion.path
              key={i}
              d="M 278 60 C 272 48, 286 42, 294 50 C 302 44, 312 56, 302 64 C 294 69, 282 67, 278 60 Z"
              fill="#FFFFFF"
              fillOpacity="0.78"
              stroke="#2C2623"
              strokeOpacity="0.28"
              strokeWidth="2"
              initial={{ y: 12, x: 0, opacity: 0, scale: 0.55 }}
              animate={{
                y: [12, -32, -60],
                x: [0, 10 + i * 6, 20 + i * 7],
                opacity: [0, 0.8, 0],
                scale: [0.5, 0.95, 1.25],
              }}
              transition={{ duration: 4.5, delay: i * 1.5, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}
          <path d="M 262 72 L 265 132 L 302 132 L 304 72 Z" fill="#E5989B" stroke="#2C2623" strokeWidth="3.2" />
          <rect x="257" y="63" width="52" height="13" rx="4" fill="#F4B8A8" stroke="#2C2623" strokeWidth="3.2" />
          <path d="M 52 152 L 55 316 C 55 320, 58 322, 62 322 L 318 322 C 322 322, 325 320, 325 316 L 328 152 Z" fill="#FFF8EC" stroke="#2C2623" strokeWidth="3.5" />
          <path d="M 38 158 L 190 54 L 342 158 Z" fill="#F4B8A8" stroke="#2C2623" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="190" cy="118" r="20" fill={timeOfDay.isNight ? '#FFE89E' : '#CDE8F6'} stroke="#2C2623" strokeWidth="3.2" />
          <path d="M 190 98 L 190 138 M 170 118 L 210 118" stroke="#2C2623" strokeWidth="2.4" />
          <path d="M 154 322 L 154 226 C 154 202, 226 202, 226 226 L 226 322 Z" fill="#E5B89B" stroke="#2C2623" strokeWidth="3.3" />
          <path
            d="M 190 258 C 190 258, 177 248, 177 240 C 177 235, 182 232, 186 235 C 188 236.5, 190 239, 190 239 C 190 239, 192 236.5, 194 235 C 198 232, 203 235, 203 240 C 203 248, 190 258, 190 258 Z"
            fill="#F28482"
            stroke="#2C2623"
            strokeWidth="2.4"
          />
          <circle cx="212" cy="276" r="4.5" fill="#F7D794" stroke="#2C2623" strokeWidth="2.3" />
          <rect x="76" y="206" width="54" height="54" rx="8" fill={timeOfDay.isNight ? '#FFE89E' : '#CDE8F6'} stroke="#2C2623" strokeWidth="3.2" />
          <path d="M 103 206 L 103 260 M 76 233 L 130 233" stroke="#2C2623" strokeWidth="2.5" />
          <rect x="250" y="206" width="54" height="54" rx="8" fill={timeOfDay.isNight ? '#FFE89E' : '#CDE8F6'} stroke="#2C2623" strokeWidth="3.2" />
          <path d="M 277 206 L 277 260 M 250 233 L 304 233" stroke="#2C2623" strokeWidth="2.5" />
          <rect x="140" y="316" width="100" height="12" rx="4" fill="#E9DEC9" stroke="#2C2623" strokeWidth="2.8" />
        </svg>
      </div>

      {/* Cute little Tuayfu doghouse peeking on the far right */}
      <div className="pointer-events-none absolute right-[3%] top-[55%] h-[23%] w-[12%]">
        <svg viewBox="0 0 140 130" className="h-full w-full overflow-visible" fill="none">
          <rect x="22" y="54" width="96" height="68" rx="6" fill="#FFF3DC" stroke="#2C2623" strokeWidth="3" />
          <path d="M 12 60 L 70 16 L 128 60 Z" fill="#F28482" stroke="#2C2623" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 48 122 L 48 82 C 48 68, 92 68, 92 82 L 92 122 Z" fill="#4A3F3A" stroke="#2C2623" strokeWidth="3" />
          <rect x="44" y="42" width="52" height="14" rx="7" fill="#FFFDF7" stroke="#2C2623" strokeWidth="2.2" />
          <text x="70" y="52.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2C2623">
            ถ้วยฟู
          </text>
        </svg>
      </div>

      {/* Pipi */}
      <div className="absolute left-[34%] top-[37%] z-20 h-[42%] w-[13.5%]">
        <HumanCharacter
          person="pipi"
          isSpeaking={activeSpeaker === 'pipi'}
          isRomantic={activeSpeaker === 'pipi'}
          isActiveCaretaker={caretaker === 'pipi'}
          facing="right"
          onClick={onClickPipi}
        />
      </div>

      {/* Bam */}
      <div className="absolute left-[46.5%] top-[38.5%] z-20 h-[40.5%] w-[13.5%]">
        <HumanCharacter
          person="bam"
          isSpeaking={activeSpeaker === 'bam'}
          isRomantic={activeSpeaker === 'bam'}
          isActiveCaretaker={caretaker === 'bam'}
          facing="right"
          onClick={onClickBam}
        />
      </div>

      {/* Interactive Food & Water Bowls on a cozy pastel mat */}
      <div className="absolute left-[60.5%] top-[73.5%] z-25 flex items-end gap-2">
        {/* Food Bowl */}
        <motion.button
          type="button"
          onClick={onClickFoodBowl}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          title="ชามข้าวถ้วยฟู"
          className="group relative h-9 w-12 cursor-pointer"
        >
          <svg viewBox="0 0 64 42" className="h-full w-full overflow-visible" fill="none">
            <ellipse cx="32" cy="36" rx="26" ry="5" fill="#2C2623" fillOpacity="0.14" />
            {(bowlFilled || fullness > 55) && (
              <g>
                <circle cx="24" cy="18" r="4.2" fill="#B57B4C" stroke="#2C2623" strokeWidth="1.6" />
                <circle cx="32" cy="16" r="4.5" fill="#C98A56" stroke="#2C2623" strokeWidth="1.6" />
                <circle cx="40" cy="18" r="4.2" fill="#B57B4C" stroke="#2C2623" strokeWidth="1.6" />
              </g>
            )}
            <path d="M 10 19 L 15 34 C 16 37, 48 37, 49 34 L 54 19 Z" fill="#F9B4AB" stroke="#2C2623" strokeWidth="2.6" strokeLinejoin="round" />
            <ellipse cx="32" cy="19" rx="22" ry="5.5" fill="#FDE2E4" stroke="#2C2623" strokeWidth="2.4" />
          </svg>
        </motion.button>

        {/* Water Bowl */}
        <motion.button
          type="button"
          onClick={onClickWaterBowl}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          title="ชามน้ำถ้วยฟู (แตะเพื่อเติมน้ำ)"
          className="group relative h-9 w-12 cursor-pointer"
        >
          <svg viewBox="0 0 64 42" className="h-full w-full overflow-visible" fill="none">
            <ellipse cx="32" cy="36" rx="26" ry="5" fill="#2C2623" fillOpacity="0.14" />
            <path d="M 10 19 L 15 34 C 16 37, 48 37, 49 34 L 54 19 Z" fill="#A9D6E5" stroke="#2C2623" strokeWidth="2.6" strokeLinejoin="round" />
            <ellipse cx="32" cy="19" rx="22" ry="5.5" fill="#E7F4FC" stroke="#2C2623" strokeWidth="2.4" />
            <ellipse
              cx="32"
              cy={22 - waterHeight * 0.25}
              rx={16}
              ry={Math.max(2, waterHeight * 0.32)}
              fill="#74C0FC"
              opacity={hydration < 25 ? 0.35 : 0.85}
            />
          </svg>
        </motion.button>
      </div>

      {/* Age-Evolving Tuayfu (scales smoothly by real biological growth!) */}
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        style={{
          left: '70%',
          top: `${dogTopPct}%`,
          width: `${dogWidthPct}%`,
          height: `${dogHeightPct}%`,
        }}
        className="absolute z-30"
      >
        <TuayfuDog
          growth={growth}
          activity={activity}
          isSick={isSick}
          isDirty={cleanliness < 48}
          isHungry={fullness < 40}
          isSpeaking={activeSpeaker === 'tuayfu'}
          allowPatrol={true}
          onClick={onClickTuayfu}
        />
      </motion.div>

      {/* Soft Foreground Wildflowers */}
      <div className="pointer-events-none absolute bottom-[3%] left-[35%] z-35 h-[8%] w-[10%]">
        <svg viewBox="0 0 140 70" className="h-full w-full overflow-visible">
          {[
            { x: 26, y: 26, color: '#F9B4AB' },
            { x: 64, y: 18, color: '#FFE69A' },
            { x: 102, y: 25, color: '#FFFFFF' },
          ].map((f, idx) => (
            <g key={idx}>
              <path d={`M ${f.x} 64 Q ${f.x - 3} 46 ${f.x} ${f.y + 8}`} stroke="#4F7942" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <circle cx={f.x} cy={f.y} r="7" fill={f.color} stroke="#2C2623" strokeWidth="2.2" />
              <circle cx={f.x} cy={f.y} r="2.6" fill="#F6C26B" />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
