import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { DialogueLine, SpeakerId } from '../../types/tuayfu';

interface DialogueBubbleProps {
  dialogue: DialogueLine | null;
  stepIndex?: number;
  totalSteps?: number;
  onAdvance: () => void;
  onClose: () => void;
}

const SPEAKER_META: Record<
  SpeakerId,
  { name: string; pillBg: string; emoji: string; anchorX: number }
> = {
  pipi: { name: 'พี่พี (Pipi)', pillBg: '#DCEFF7', emoji: '💙', anchorX: 40 },
  bam: { name: 'แบม (Bam)', pillBg: '#FDE2E4', emoji: '🌸', anchorX: 52 },
  tuayfu: { name: 'ถ้วยฟู', pillBg: '#FCE8B2', emoji: '🐶', anchorX: 72 },
  vet: { name: 'คุณหมอใจดี', pillBg: '#D8EED5', emoji: '🩺', anchorX: 34 },
};

const EMOTION_BADGE: Record<string, string> = {
  romantic: '❤️',
  shy: '☺️',
  excited: '✨',
  playful: '😄',
  sleepy: '💤',
  worried: '🥺',
  caring: '💛',
  happy: '🌟',
};

export function DialogueBubble({
  dialogue,
  stepIndex,
  totalSteps,
  onAdvance,
  onClose,
}: DialogueBubbleProps) {
  const meta = dialogue ? SPEAKER_META[dialogue.speaker] : null;
  const clampedX = meta ? Math.max(24, Math.min(76, meta.anchorX)) : 50;

  return (
    <AnimatePresence mode="wait">
      {dialogue && meta && (
        <motion.div
          key={dialogue.id}
          initial={{ opacity: 0, scale: 0.78, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 6 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          style={{
            left: `${clampedX}%`,
            top: 'clamp(76px, 24%, 42%)',
            transform: 'translate(-50%, 0)',
          }}
          className="pointer-events-auto absolute z-[70] w-[max-content] min-w-[200px] max-w-[min(84vw,340px)]"
        >
          {/* Floating hearts for romantic lines */}
          {dialogue.emotion === 'romantic' && (
            <div className="pointer-events-none absolute -top-5 inset-x-0 flex justify-around">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="text-sm text-[#F28482]"
                  initial={{ y: 8, opacity: 0, scale: 0.7 }}
                  animate={{ y: -16, opacity: [0, 1, 0], scale: [0.7, 1.2, 0.8] }}
                  transition={{ duration: 1.4, delay: i * 0.25, repeat: Infinity }}
                >
                  ♥
                </motion.span>
              ))}
            </div>
          )}

          {/* Main hand-drawn comic speech bubble matching previous Pipi & Bam project */}
          <motion.div
            animate={{ y: [0, -2.5, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            onClick={onAdvance}
            className="relative cursor-pointer rounded-[20px] border-[2.8px] border-[#2C2623] bg-[#FFFDF9] px-3.5 py-2.5 sketch-shadow transition-transform active:scale-[0.98]"
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  style={{ backgroundColor: meta.pillBg }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#2C2623]/30 px-2 py-0.5 text-[11px] font-semibold text-[#2C2623]"
                >
                  <span>{meta.emoji}</span>
                  <span>{meta.name}</span>
                </span>
                {dialogue.emotion && EMOTION_BADGE[dialogue.emotion] && (
                  <span className="text-xs">{EMOTION_BADGE[dialogue.emotion]}</span>
                )}
              </div>

              <button
                type="button"
                aria-label="ปิดกล่องข้อความ"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="flex h-5 w-5 items-center justify-center rounded-full text-[#6B5E57] hover:bg-[#2C2623]/10 hover:text-[#2C2623]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="font-hand text-[14px] leading-relaxed text-[#2C2623]">
              {dialogue.text}
            </p>

            <div className="mt-1.5 flex items-center justify-between gap-2">
              {stepIndex && totalSteps ? (
                <span className="text-[10px] font-semibold text-[#8B7B73]">
                  {stepIndex}/{totalSteps}
                </span>
              ) : (
                <span />
              )}
              <span className="text-[10px] font-medium text-[#8B7B73]">
                {stepIndex && totalSteps && stepIndex < totalSteps
                  ? 'แตะเพื่ออ่านต่อ ▸'
                  : 'แตะเพื่อปิด ♥'}
              </span>
            </div>

            {/* Speech bubble pointer tail */}
            <svg
              width="20"
              height="14"
              viewBox="0 0 20 14"
              className="pointer-events-none absolute -bottom-[12px] left-1/2 -translate-x-1/2 overflow-visible"
            >
              <path
                d="M 2 0 L 10 12 L 18 0 Z"
                fill="#FFFDF9"
                stroke="#2C2623"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path d="M 3 -1 L 17 -1" stroke="#FFFDF9" strokeWidth="4" />
            </svg>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
