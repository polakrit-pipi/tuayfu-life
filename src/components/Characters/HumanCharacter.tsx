import { motion } from 'framer-motion';
import { FaceCutout } from './FaceCutout';

interface HumanCharacterProps {
  person: 'pipi' | 'bam';
  isSpeaking?: boolean;
  isRomantic?: boolean;
  isActiveCaretaker?: boolean;
  facing?: 'left' | 'right' | 'center';
  onClick?: () => void;
}

export function HumanCharacter({
  person,
  isSpeaking = false,
  isRomantic = false,
  isActiveCaretaker = false,
  facing = 'center',
  onClick,
}: HumanCharacterProps) {
  const isGirl = person === 'bam';
  const name = isGirl ? 'Bam' : 'Pipi';
  const faceUrl = isGirl
    ? '/assets/characters/human-2/face.png'
    : '/assets/characters/human-1/face.png';
  const shirtColor = isGirl ? '#FBC4AB' : '#A9D6E5';
  const accentColor = isGirl ? '#F08080' : '#5B7B8C';
  const skinTone = isGirl ? '#F8DFC8' : '#F6D8BE';

  const headTilt = facing === 'left' ? -4 : facing === 'right' ? 4 : 0;

  return (
    <motion.div
      onClick={onClick}
      className="relative flex h-full w-full cursor-pointer flex-col items-center justify-end"
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      animate={isSpeaking ? { y: [0, -5, 0] } : { y: [0, -2.5, 0] }}
      transition={{
        duration: isSpeaking ? 0.78 : 3.2,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      {/* Subtle caretaker indicator halo above head */}
      {isActiveCaretaker && (
        <motion.span
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: [0, -3, 0] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="pointer-events-none absolute -top-5 rounded-full border border-[#2C2623]/25 bg-[#FFFDF7]/90 px-2 py-0.5 text-[10px] font-semibold text-[#5B4F49] sketch-shadow-sm"
        >
          {isGirl ? '🌸 แบม' : '💙 พี่พี'}
        </motion.span>
      )}

      {isRomantic && (
        <div className="pointer-events-none absolute -top-6 inset-x-0 flex justify-center gap-2">
          {[0, 1].map((i) => (
            <motion.span
              key={i}
              className="text-sm text-[#F28482]"
              initial={{ y: 6, opacity: 0 }}
              animate={{ y: -18, opacity: [0, 1, 0], scale: [0.7, 1.2, 0.9] }}
              transition={{ duration: 1.4, delay: i * 0.35, repeat: Infinity }}
            >
              ♥
            </motion.span>
          ))}
        </div>
      )}

      {/* Real face cutout */}
      <motion.div
        className="relative z-20 -mb-[17%] aspect-square w-[76%] origin-bottom"
        animate={{
          rotate: isSpeaking
            ? [headTilt - 2, headTilt + 3, headTilt - 2]
            : [headTilt - 1, headTilt + 1.5, headTilt - 1],
          y: isSpeaking ? [0, -2, 0] : [0, -1, 0],
        }}
        transition={{
          duration: isSpeaking ? 1.05 : 3.6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <FaceCutout
          imageUrl={faceUrl}
          alt={name}
          offsetY={isGirl ? 6 : 4}
          scale={isGirl ? 1.1 : 1.06}
          blush={isRomantic}
        />
      </motion.div>

      {/* Hand-drawn cartoon body matching the original Pipi & Bam style */}
      <div className="relative z-10 h-[58%] w-[86%] origin-top">
        <svg viewBox="0 0 150 185" className="h-full w-full overflow-visible" fill="none">
          <ellipse cx="75" cy="176" rx="42" ry="8" fill="#2C2623" fillOpacity="0.12" />

          <path
            d="M 66 12 L 66 28 C 66 32, 84 32, 84 28 L 84 12 Z"
            fill={skinTone}
            stroke="#2C2623"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Left Arm */}
          <motion.g
            animate={
              isSpeaking
                ? { rotate: [0, -20, 4, -16, 0] }
                : { rotate: [-2, 3, -2] }
            }
            transition={{ duration: isSpeaking ? 0.95 : 3.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '48px 38px' }}
          >
            <path d="M 48 36 C 28 48, 22 72, 26 94" stroke="#2C2623" strokeWidth="12" strokeLinecap="round" />
            <path d="M 48 36 C 28 48, 22 72, 26 94" stroke={shirtColor} strokeWidth="6.5" strokeLinecap="round" />
            <circle cx="26" cy="96" r="7.5" fill={skinTone} stroke="#2C2623" strokeWidth="3" />
          </motion.g>

          {/* Right Arm */}
          <motion.g
            animate={
              isSpeaking
                ? { rotate: [0, 12, -4, 10, 0] }
                : { rotate: [2, -2.5, 2] }
            }
            transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '102px 38px' }}
          >
            <path d="M 102 36 C 122 48, 128 72, 124 94" stroke="#2C2623" strokeWidth="12" strokeLinecap="round" />
            <path d="M 102 36 C 122 48, 128 72, 124 94" stroke={shirtColor} strokeWidth="6.5" strokeLinecap="round" />
            <circle cx="124" cy="96" r="7.5" fill={skinTone} stroke="#2C2623" strokeWidth="3" />
          </motion.g>

          {/* Legs */}
          {isGirl ? (
            <>
              <path d="M 62 126 L 58 164" stroke="#2C2623" strokeWidth="11" strokeLinecap="round" />
              <path d="M 62 126 L 58 164" stroke={skinTone} strokeWidth="5.5" strokeLinecap="round" />
              <path d="M 88 126 L 92 164" stroke="#2C2623" strokeWidth="11" strokeLinecap="round" />
              <path d="M 88 126 L 92 164" stroke={skinTone} strokeWidth="5.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M 60 112 L 56 164" stroke="#2C2623" strokeWidth="14" strokeLinecap="round" />
              <path d="M 60 112 L 56 164" stroke={accentColor} strokeWidth="8.5" strokeLinecap="round" />
              <path d="M 90 112 L 94 164" stroke="#2C2623" strokeWidth="14" strokeLinecap="round" />
              <path d="M 90 112 L 94 164" stroke={accentColor} strokeWidth="8.5" strokeLinecap="round" />
            </>
          )}

          <ellipse cx="53" cy="170" rx="13" ry="6.5" fill="#FFFDF7" stroke="#2C2623" strokeWidth="3" />
          <ellipse cx="97" cy="170" rx="13" ry="6.5" fill="#FFFDF7" stroke="#2C2623" strokeWidth="3" />

          {/* Torso */}
          <motion.g
            animate={{ scaleY: [1, 1.022, 1], scaleX: [1, 1.015, 1] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '75px 110px' }}
          >
            {isGirl ? (
              <>
                <path
                  d="M 48 30 C 48 22, 102 22, 102 30 L 116 128 C 94 136, 56 136, 34 128 Z"
                  fill={shirtColor}
                  stroke="#2C2623"
                  strokeWidth="3.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M 59 26 Q 66 39 75 30 Q 84 39 91 26"
                  fill="#FFFDF7"
                  stroke="#2C2623"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />
                <path d="M 44 82 Q 75 89 106 82" stroke={accentColor} strokeWidth="5" strokeLinecap="round" />
                <path
                  d="M 75 64 C 75 64, 67 58, 67 53 C 67 50, 70 48, 73 50 C 74 51, 75 52, 75 52 C 75 52, 76 51, 77 50 C 80 48, 83 50, 83 53 C 83 58, 75 64, 75 64 Z"
                  fill={accentColor}
                  stroke="#2C2623"
                  strokeWidth="2"
                />
              </>
            ) : (
              <>
                <path
                  d="M 44 30 C 44 22, 106 22, 106 30 L 108 112 C 108 117, 42 117, 42 112 Z"
                  fill={shirtColor}
                  stroke="#2C2623"
                  strokeWidth="3.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M 60 26 Q 75 38 90 26"
                  fill="#FFFDF7"
                  stroke="#2C2623"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />
                <rect
                  x="80"
                  y="52"
                  width="18"
                  height="18"
                  rx="4"
                  fill="#FFFDF7"
                  fillOpacity="0.65"
                  stroke="#2C2623"
                  strokeWidth="2.2"
                />
                <path
                  d="M 89 64 C 89 64, 84 60, 84 57 C 84 55, 86 54, 88 55.5 L 89 56.5 L 90 55.5 C 92 54, 94 55, 94 57 C 94 60, 89 64, 89 64 Z"
                  fill="#F28482"
                />
              </>
            )}
          </motion.g>
        </svg>
      </div>
    </motion.div>
  );
}
