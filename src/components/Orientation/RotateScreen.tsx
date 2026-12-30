import { AnimatePresence, motion } from 'framer-motion';

interface RotateScreenProps {
  visible: boolean;
}

export function RotateScreen({ visible }: RotateScreenProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="rotate-screen"
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeOut' } }}
          className="fixed inset-0 z-[9999] flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#FFFDF7] paper-grain px-6 text-center"
          style={{ height: 'var(--app-height, 100dvh)' }}
        >
          {/* Floating pastel hearts in background */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {[
              { left: '15%', top: '20%', delay: 0, scale: 0.9 },
              { left: '78%', top: '18%', delay: 0.6, scale: 1.1 },
              { left: '22%', top: '76%', delay: 1.1, scale: 0.8 },
              { left: '80%', top: '74%', delay: 0.3, scale: 1.0 },
            ].map((h, i) => (
              <motion.span
                key={i}
                style={{ left: h.left, top: h.top }}
                className="absolute text-2xl text-[#F28482]/50"
                animate={{
                  y: [0, -14, 0],
                  rotate: [-6, 6, -6],
                  scale: [h.scale, h.scale * 1.12, h.scale],
                }}
                transition={{ duration: 3.4, repeat: Infinity, delay: h.delay, ease: 'easeInOut' }}
              >
                ♥
              </motion.span>
            ))}
          </div>

          {/* Animated hand-drawn rotating phone */}
          <div className="relative mb-8 flex h-44 w-44 items-center justify-center">
            <motion.div
              className="absolute h-36 w-36 rounded-full bg-[#FDE2E4]/70"
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            />

            <svg
              viewBox="0 0 140 140"
              className="pointer-events-none absolute inset-0 h-full w-full"
              fill="none"
            >
              <motion.path
                d="M 108 32 A 54 54 0 0 1 114 96"
                stroke="#F28482"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="6 6"
                animate={{ opacity: [0.35, 1, 0.35] }}
                transition={{ duration: 2.2, repeat: Infinity }}
              />
              <path
                d="M 105 90 L 114 98 L 122 88"
                stroke="#F28482"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <motion.div
              animate={{ rotate: [0, 0, -90, -90, 0] }}
              transition={{
                duration: 3.0,
                times: [0, 0.22, 0.52, 0.84, 1],
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="relative flex h-28 w-16 flex-col items-center justify-between rounded-[16px] border-[3px] border-[#2C2623] bg-[#FFF8EC] p-2 sketch-shadow"
            >
              <div className="h-1.5 w-6 rounded-full bg-[#2C2623]/75" />
              <div className="my-1.5 flex h-full w-full flex-col items-center justify-center rounded-[8px] border-2 border-[#2C2623]/25 bg-gradient-to-b from-[#E9F5FC] via-[#FFFDF7] to-[#D8EED5]">
                <span className="text-lg">🏡</span>
                <span className="text-xs leading-none">🐶</span>
              </div>
              <div className="h-1.5 w-1.5 rounded-full bg-[#2C2623]/70" />
            </motion.div>
          </div>

          <h1 className="font-hand max-w-[330px] text-2xl font-bold leading-snug tracking-wide text-[#2C2623] sm:text-3xl">
            พลิกหน้าจอเป็นแนวนอนก่อนนะ ❤️
          </h1>

          <p className="mt-3 max-w-xs text-sm text-[#6B5E57]">
            บ้านของถ้วยฟูกำลังรอพี่พีกับแบมอยู่ในมุมมองแนวนอนนะ 🐶🏡
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
