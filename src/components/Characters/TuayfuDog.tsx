import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { GrowthSnapshot, TuayfuActivity } from '../../types/tuayfu';

interface TuayfuDogProps {
  growth: GrowthSnapshot;
  activity: TuayfuActivity;
  isSick: boolean;
  isDirty: boolean;
  isHungry: boolean;
  isSpeaking?: boolean;
  allowPatrol?: boolean;
  facingRightDefault?: boolean;
  onClick?: () => void;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function blendHex(hexA: string, hexB: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) * (1 - clamped) + ((b >> 16) & 255) * clamped);
  const g = Math.round(((a >> 8) & 255) * (1 - clamped) + ((b >> 8) & 255) * clamped);
  const bl = Math.round((a & 255) * (1 - clamped) + (b & 255) * clamped);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

/**
 * Age-evolving hand-drawn Golden Retriever (Tuayfu)
 * Morphs naturally from a tiny 2.5-month chubby baby puppy -> lanky growing pup ->
 * lush full-grown Golden Retriever -> gentle silver-muzzled senior.
 */
export function TuayfuDog({
  growth,
  activity,
  isSick,
  isDirty,
  isHungry,
  isSpeaking = false,
  allowPatrol = true,
  facingRightDefault = false,
  onClick,
}: TuayfuDogProps) {
  const m = growth.maturityRatio; // 0 = 2.5m baby puppy -> 1 = full adult
  const senior = growth.seniorFactor;

  // Natural blinking
  const [isBlinking, setIsBlinking] = useState(false);
  useEffect(() => {
    if (activity === 'sleeping') return;
    let t1: number;
    let t2: number;
    const schedule = () => {
      t1 = window.setTimeout(() => {
        setIsBlinking(true);
        t2 = window.setTimeout(() => {
          setIsBlinking(false);
          schedule();
        }, 150);
      }, 2400 + Math.random() * 2800);
    };
    schedule();
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [activity]);

  // Subtle idle patrol in garden
  const [patrolX, setPatrolX] = useState(0);
  const [facingRight, setFacingRight] = useState(facingRightDefault);
  useEffect(() => {
    if (!allowPatrol || activity !== 'idle' || isSpeaking) {
      setPatrolX(0);
      setFacingRight(facingRightDefault);
      return;
    }
    const interval = window.setInterval(() => {
      const range = isSick ? 10 : 28;
      const next = Math.round((Math.random() - 0.5) * range);
      setFacingRight(next > patrolX);
      setPatrolX(next);
    }, isSick ? 6500 : 4600);
    return () => window.clearInterval(interval);
  }, [allowPatrol, activity, isSpeaking, isSick, patrolX, facingRightDefault]);

  // Fur coat deepens gently from pale baby cream-gold -> rich honey-gold adult
  const furColor = blendHex('#FBE0A3', '#F2C06B', m);
  const furShade = blendHex('#E5BA72', '#D89E4A', m);
  const muzzleColor = blendHex('#FFF5DF', '#F8F6F1', senior);
  const collarColor = '#F28482';

  // Proportional morphing:
  // Puppies have proportionally bigger heads, shorter legs, and plumper bodies;
  // Adults have longer legs, fuller chest fluff, and feathered tails!
  const headScale = lerp(1.13, 0.94, m);
  const bodyScaleX = lerp(0.92, 1.09, m);
  const legStretchY = lerp(0.84, 1.09, m);
  const earScale = lerp(1.1, 0.97, m);

  const isSleeping = activity === 'sleeping';
  const isEating = activity === 'eating';
  const isDrinking = activity === 'drinking';
  const isHappy = activity === 'happy-pet' || activity === 'brushing' || isSpeaking;
  const isSoapy = activity === 'soapy' || activity === 'bathing';
  const isDrying = activity === 'drying';

  const tailSpeed = isSleeping ? 0 : isSick ? 1.4 : isHappy || isEating ? 0.24 : 0.65;

  return (
    <motion.div
      onClick={onClick}
      className="relative flex h-full w-full cursor-pointer items-end justify-center"
      animate={{
        x: patrolX,
        y: isHappy && !isSick ? [0, -10, 0, -5, 0] : 0,
      }}
      transition={{
        x: { duration: 1.5, ease: 'easeInOut' },
        y: isHappy && !isSick ? { duration: 0.72, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 },
      }}
      whileHover={isSleeping ? undefined : { scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
    >
      {/* Floating status effects */}
      {isHappy && !isSick && !isSleeping && (
        <div className="pointer-events-none absolute -top-4 inset-x-0 flex justify-center gap-2">
          {[0, 1].map((i) => (
            <motion.span
              key={i}
              className="text-sm text-[#F28482]"
              initial={{ y: 6, opacity: 0 }}
              animate={{ y: -20, opacity: [0, 1, 0], scale: [0.7, 1.25, 0.9] }}
              transition={{ duration: 1.2, delay: i * 0.35, repeat: Infinity }}
            >
              ♥
            </motion.span>
          ))}
        </div>
      )}

      {isSleeping && (
        <div className="pointer-events-none absolute -top-2 right-[18%] flex flex-col items-end">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="font-hand text-xs font-bold text-[#7C89A6]"
              initial={{ opacity: 0, y: 10, x: 0 }}
              animate={{
                opacity: [0, 0.95, 0],
                y: [10, -18 - i * 8],
                x: [0, 6 + i * 5],
                scale: [0.8, 1.15, 0.95],
              }}
              transition={{ duration: 2.6, delay: i * 0.75, repeat: Infinity, ease: 'easeOut' }}
            >
              Z
            </motion.span>
          ))}
        </div>
      )}

      {isSick && !isSleeping && (
        <motion.div
          className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border-2 border-[#2C2623]/30 bg-[#FFF3EE] px-2 py-0.5 text-[10px] font-bold text-[#C85A53] sketch-shadow-sm"
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          🤒 ไม่สบายตัว
        </motion.div>
      )}

      {isSleeping ? (
        /* Curled-up cozy sleeping Golden Retriever */
        <svg viewBox="0 0 195 140" className="h-full w-full overflow-visible" fill="none">
          <ellipse cx="98" cy="126" rx="64" ry="11" fill="#2C2623" fillOpacity="0.14" />

          {/* Curled breathing body */}
          <motion.g
            animate={{ scaleY: [1, 1.045, 1], scaleX: [1, 1.015, 1] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '104px 104px' }}
          >
            {/* Fluffy curled tail tucked around */}
            <path
              d="M 142 98 C 166 94, 174 114, 152 122 C 136 127, 120 122, 118 112 Z"
              fill={furColor}
              stroke="#2C2623"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Main sleeping torso */}
            <path
              d="M 46 86 C 56 58, 128 56, 148 82 C 160 98, 150 122, 124 124 L 64 124 C 44 124, 38 104, 46 86 Z"
              fill={furColor}
              stroke="#2C2623"
              strokeWidth="3.4"
              strokeLinejoin="round"
            />
            {/* Collar peeking */}
            <path d="M 60 88 Q 74 96 86 86" stroke={collarColor} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="72" cy="95" r="4.5" fill="#FFE082" stroke="#2C2623" strokeWidth="1.8" />
          </motion.g>

          {/* Resting paws */}
          <ellipse cx="48" cy="118" rx="14" ry="7" fill={furColor} stroke="#2C2623" strokeWidth="3" />
          <ellipse cx="78" cy="121" rx="13" ry="6.5" fill={furColor} stroke="#2C2623" strokeWidth="3" />

          {/* Resting Head */}
          <g transform={`translate(16, 14) scale(${lerp(1.04, 0.94, m)})`} style={{ transformOrigin: '60px 92px' }}>
            <path
              d="M 24 84 C 24 62, 46 50, 68 54 C 88 58, 96 76, 90 94 C 84 110, 62 114, 44 110 C 28 106, 22 96, 24 84 Z"
              fill={furColor}
              stroke="#2C2623"
              strokeWidth="3.3"
            />
            <ellipse cx="46" cy="94" rx="17" ry="11" fill={muzzleColor} />
            {/* Floppy ear draped warmly */}
            <path
              d="M 74 62 C 92 64, 98 86, 88 100 C 82 106, 72 100, 72 86 Z"
              fill={furShade}
              stroke="#2C2623"
              strokeWidth="3"
            />
            {/* Closed peaceful eyes */}
            <path d="M 38 82 Q 44 87 50 82" stroke="#2C2623" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 58 84 Q 64 89 70 84" stroke="#2C2623" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="34" cy="90" r="4" fill="#F9B4AB" opacity="0.6" />
            <ellipse cx="48" cy="92" rx="5" ry="3.5" fill="#2C2623" />
            <path d="M 48 96 Q 45 100 41 99" stroke="#2C2623" strokeWidth="2.3" strokeLinecap="round" />
          </g>
        </svg>
      ) : (
        /* Standing / Active Age-Evolving Golden Retriever */
        <svg
          viewBox="0 0 195 162"
          className="h-full w-full overflow-visible"
          style={{
            transform: facingRight ? 'scaleX(-1)' : 'scaleX(1)',
            transition: 'transform 0.35s ease',
          }}
          fill="none"
        >
          {/* Ground shadow */}
          <ellipse cx="100" cy="150" rx={lerp(46, 58, m)} ry="9" fill="#2C2623" fillOpacity="0.14" />

          {/* Fluffy feathered Golden Retriever tail (gets fuller & more feathered as adult!) */}
          <motion.g
            animate={
              tailSpeed > 0
                ? { rotate: isSick ? [-6, 8, -6] : isHappy || isEating ? [-24, 28, -24] : [-12, 16, -12] }
                : undefined
            }
            transition={{ duration: tailSpeed || 1, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '138px 94px' }}
          >
            <path
              d={
                m > 0.45
                  ? 'M 136 96 C 160 82, 176 58, 170 40 C 166 29, 152 33, 150 46 C 146 62, 141 74, 128 84 Z'
                  : 'M 135 96 C 153 84, 164 66, 160 52 C 157 42, 148 45, 147 54 C 145 66, 140 76, 128 86 Z'
              }
              fill={furColor}
              stroke="#2C2623"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Tail feathering lines for growing/adult Golden */}
            {m > 0.3 && (
              <path
                d="M 157 52 C 154 66, 148 77, 138 86 M 163 62 C 157 73, 151 82, 143 89"
                stroke={furShade}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}
          </motion.g>

          {/* Back legs (lengthen naturally from baby puppy to adult) */}
          <g style={{ transformOrigin: '115px 112px', transform: `scaleY(${legStretchY})` }}>
            <path
              d="M 118 112 C 123 124, 125 136, 121 143 C 116 147, 106 146, 105 139 C 104 133, 106 122, 106 114"
              fill={furShade}
              stroke="#2C2623"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          </g>

          {/* Body with gentle breathing + age proportion morph */}
          <motion.g
            animate={{ scaleY: [1, 1.038, 1], scaleX: [bodyScaleX, bodyScaleX * 1.015, bodyScaleX] }}
            transition={{ duration: isSick ? 3.1 : 2.3, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '102px 115px' }}
          >
            <path
              d="M 64 85 C 74 71, 124 71, 138 85 C 150 98, 148 123, 130 129 C 112 136, 80 136, 64 127 C 54 121, 56 97, 64 85 Z"
              fill={furColor}
              stroke="#2C2623"
              strokeWidth="3.4"
              strokeLinejoin="round"
            />
            {/* Cream chest ruff (becomes extra lush in adult Golden Retriever) */}
            <path
              d={
                m > 0.45
                  ? 'M 60 90 C 64 106, 74 118, 88 120 C 79 129, 62 126, 56 112 C 53 104, 56 96, 60 90 Z'
                  : 'M 62 94 C 66 104, 72 112, 82 114 C 76 122, 64 120, 58 110 C 56 104, 58 98, 62 94 Z'
              }
              fill="#FFF3D6"
            />

            {/* Gentle garden dust/mud smudges when dirty */}
            {isDirty && !isSoapy && (
              <g opacity="0.65">
                <ellipse cx="118" cy="108" rx="9" ry="5" fill="#B59372" />
                <ellipse cx="105" cy="119" rx="6" ry="3.5" fill="#B59372" />
                <circle cx="129" cy="116" r="3.5" fill="#A68262" />
              </g>
            )}
          </motion.g>

          {/* Front legs */}
          <g style={{ transformOrigin: '82px 114px', transform: `scaleY(${legStretchY})` }}>
            <path
              d="M 68 114 L 66 141 C 66 146, 78 147, 79 141 L 80 116"
              fill={furColor}
              stroke="#2C2623"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path
              d="M 86 116 L 86 142 C 86 147, 98 147, 99 142 L 98 116"
              fill={furColor}
              stroke="#2C2623"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M 71 143 L 71 139 M 91 144 L 91 140" stroke="#2C2623" strokeWidth="2" strokeLinecap="round" />
            {isDirty && !isSoapy && (
              <>
                <ellipse cx="72" cy="141" rx="6" ry="3" fill="#A68262" opacity="0.7" />
                <ellipse cx="92" cy="142" rx="6" ry="3" fill="#A68262" opacity="0.7" />
              </>
            )}
          </g>

          {/* Collar with golden heart tag */}
          <path d="M 59 86 Q 76 96 92 84" stroke={collarColor} strokeWidth="6.5" strokeLinecap="round" />
          <path d="M 59 86 Q 76 96 92 84" stroke="#2C2623" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
          <circle cx="72" cy="95" r="5" fill="#FFE082" stroke="#2C2623" strokeWidth="2" />

          {/* Expressive Head (morphs proportionally from big baby puppy head to adult) */}
          <motion.g
            animate={
              isEating || isDrinking
                ? { rotate: [-18, -28, -16], y: [8, 16, 8] }
                : isSick
                  ? { rotate: [-7, -11, -7], y: [2, 3, 2] }
                  : { rotate: [-3, 5, -3], y: 0 }
            }
            transition={{
              duration: isEating || isDrinking ? 0.55 : isSick ? 3.5 : 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ transformOrigin: '68px 74px' }}
          >
            <g style={{ transformOrigin: '64px 66px', transform: `scale(${headScale})` }}>
              {/* Back floppy ear */}
              <motion.path
                d="M 84 44 C 102 42, 110 64, 102 80 C 97 88, 86 84, 85 72 Z"
                fill={furShade}
                stroke="#2C2623"
                strokeWidth="3.2"
                strokeLinejoin="round"
                animate={isHappy && !isSick ? { rotate: [-6, 10, -6] } : undefined}
                transition={{ duration: 0.45, repeat: Infinity }}
                style={{ transformOrigin: '86px 48px', transform: `scale(${earScale})` }}
              />

              {/* Round fluffy Golden Retriever head */}
              <path
                d="M 30 58 C 28 36, 48 22, 69 24 C 89 26, 100 44, 96 66 C 92 84, 74 90, 56 88 C 38 86, 28 74, 30 58 Z"
                fill={furColor}
                stroke="#2C2623"
                strokeWidth="3.4"
                strokeLinejoin="round"
              />

              {/* Fluffy head tuft */}
              <path
                d="M 58 25 C 62 17, 68 18, 67 24 C 72 18, 78 21, 74 26"
                fill={furColor}
                stroke="#2C2623"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Soft cream muzzle (turns gentle sugar-white in senior stage!) */}
              <ellipse cx="52" cy="70" rx={lerp(17, 20, m)} ry={lerp(12.5, 13.5, m)} fill={muzzleColor} />
              {senior > 0.2 && (
                <>
                  <ellipse cx="47" cy="48" rx="6" ry="2.5" fill="#F8F6F1" opacity={senior * 0.85} />
                  <ellipse cx="69" cy="48" rx="6" ry="2.5" fill="#F8F6F1" opacity={senior * 0.85} />
                </>
              )}

              {/* Front floppy ear (droops gently when unwell) */}
              <motion.path
                d="M 42 40 C 24 44, 18 68, 28 82 C 34 88, 44 82, 44 68 Z"
                fill={furShade}
                stroke="#2C2623"
                strokeWidth="3.2"
                strokeLinejoin="round"
                animate={
                  isSick
                    ? { rotate: 10 }
                    : isHappy
                      ? { rotate: [6, -12, 6] }
                      : undefined
                }
                transition={{ duration: 0.45, repeat: isHappy ? Infinity : 0 }}
                style={{ transformOrigin: '40px 44px', transform: `scale(${earScale})` }}
              />

              {/* Expressive Eyes */}
              {isBlinking ? (
                <>
                  <path d="M 43 56 Q 48 60 53 56" stroke="#2C2623" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M 65 56 Q 70 60 75 56" stroke="#2C2623" strokeWidth="2.8" strokeLinecap="round" />
                </>
              ) : isSick ? (
                <>
                  {/* Soft droopy unwell eyes */}
                  <circle cx="48" cy="57" r="4.3" fill="#2C2623" />
                  <circle cx="46.8" cy="55.8" r="1.4" fill="#FFFFFF" />
                  <circle cx="70" cy="57" r="4.3" fill="#2C2623" />
                  <circle cx="68.8" cy="55.8" r="1.4" fill="#FFFFFF" />
                  <path d="M 42 50 L 53 53 M 76 50 L 65 53" stroke="#2C2623" strokeWidth="2.2" strokeLinecap="round" />
                </>
              ) : isHappy || isEating || isDrying ? (
                <>
                  <path d="M 43 58 Q 48 51 53 58" stroke="#2C2623" strokeWidth="3" strokeLinecap="round" />
                  <path d="M 65 58 Q 70 51 75 58" stroke="#2C2623" strokeWidth="3" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="48" cy="56" r={lerp(5.1, 4.5, m)} fill="#2C2623" />
                  <circle cx="46.5" cy="54.2" r="1.8" fill="#FFFFFF" />
                  <circle cx="70" cy="56" r={lerp(5.1, 4.5, m)} fill="#2C2623" />
                  <circle cx="68.5" cy="54.2" r="1.8" fill="#FFFFFF" />
                </>
              )}

              {/* Rosy cheeks */}
              <circle cx="38" cy="65" r="4.5" fill="#F9B4AB" opacity={isSick ? 0.85 : 0.65} />
              <circle cx="78" cy="65" r="4.5" fill="#F9B4AB" opacity={isSick ? 0.85 : 0.65} />

              {/* Cute dark button nose */}
              <ellipse cx="56" cy="66" rx="5.5" ry="4" fill="#2C2623" />
              <ellipse cx="54.5" cy="64.8" rx="1.8" ry="1.1" fill="#FFFFFF" opacity="0.6" />

              {/* Mouth */}
              {isSick ? (
                <path
                  d="M 50 74 Q 56 71 62 74"
                  stroke="#2C2623"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : (
                <>
                  <path
                    d="M 56 70 Q 52 76 47 74 M 56 70 Q 60 76 66 74"
                    stroke="#2C2623"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {(isHappy || isDrinking || isHungry) && (
                    <motion.path
                      d="M 52 74 C 52 84, 62 84, 62 74 Z"
                      fill="#FF8FA3"
                      stroke="#2C2623"
                      strokeWidth="2.2"
                      animate={{ scaleY: [0.85, 1.18, 0.85] }}
                      transition={{ duration: 0.42, repeat: Infinity }}
                      style={{ transformOrigin: '57px 74px' }}
                    />
                  )}
                </>
              )}

              {/* Soap foam crown when bathing! */}
              {isSoapy && (
                <g>
                  <circle cx="52" cy="24" r="9" fill="#FFFFFF" stroke="#89C2D9" strokeWidth="2" />
                  <circle cx="66" cy="20" r="11" fill="#FFFFFF" stroke="#89C2D9" strokeWidth="2" />
                  <circle cx="79" cy="26" r="8" fill="#FFFFFF" stroke="#89C2D9" strokeWidth="2" />
                </g>
              )}
            </g>
          </motion.g>

          {/* Extra bath soap bubbles on back */}
          {isSoapy && (
            <g>
              <circle cx="102" cy="76" r="10" fill="#FFFFFF" stroke="#89C2D9" strokeWidth="2" />
              <circle cx="118" cy="79" r="8.5" fill="#FFFFFF" stroke="#89C2D9" strokeWidth="2" />
              <circle cx="132" cy="86" r="7" fill="#FFFFFF" stroke="#89C2D9" strokeWidth="2" />
            </g>
          )}

          {/* Sparkles when freshly dried or brushed */}
          {(isDrying || activity === 'brushing') && (
            <motion.g
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.15, 0.85] }}
              transition={{ duration: 0.9, repeat: Infinity }}
            >
              <path d="M 148 48 L 151 40 L 154 48 L 162 51 L 154 54 L 151 62 L 148 54 L 140 51 Z" fill="#FFE69A" stroke="#2C2623" strokeWidth="1.4" />
              <path d="M 24 38 L 26 32 L 28 38 L 34 40 L 28 42 L 26 48 L 24 42 L 18 40 Z" fill="#FFE69A" stroke="#2C2623" strokeWidth="1.4" />
            </motion.g>
          )}
        </svg>
      )}
    </motion.div>
  );
}
