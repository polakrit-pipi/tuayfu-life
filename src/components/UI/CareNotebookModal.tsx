import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookHeart, Cloud, CloudOff, Copy, Check, RefreshCw, Share2, Stethoscope, TrendingUp, X } from 'lucide-react';
import { RESEARCH_NOTES } from '../../data/veterinaryData';
import { calculateGoldenWeightKg } from '../../engine/growthEngine';
import { caretakerDisplayTh } from '../../engine/simulationEngine';
import type { SyncStatus } from '../../engine/supabaseSync';
import type { GrowthSnapshot, TuayfuState } from '../../types/tuayfu';

interface CareNotebookModalProps {
  open: boolean;
  state: TuayfuState;
  realGrowth: GrowthSnapshot;
  previewAgeDays: number | null;
  supabaseEnabled: boolean;
  homeCode: string;
  syncStatus: SyncStatus;
  lastSyncedAt: number | null;
  syncError: string | null;
  onChangeHomeCode: (code: string) => boolean;
  onManualSync: () => void;
  onChangePreviewAge: (days: number | null) => void;
  onClose: () => void;
  onGetShareCode: () => string;
  onImportShareCode: (code: string) => boolean;
  onResetAdoption: () => void;
}

type NotebookTab = 'growth' | 'diary' | 'health' | 'together';

const PREVIEW_PRESETS = [
  { label: 'อายุจริงตอนนี้', days: null },
  { label: '2.5 เดือน (เบบี๋)', days: 75 },
  { label: '5 เดือน (กำลังโต)', days: 150 },
  { label: '9 เดือน (วัยรุ่น)', days: 270 },
  { label: '1.5 ปี (โตเต็มวัย)', days: 540 },
  { label: '8 ปี (ซีเนียร์)', days: 2920 },
];

export function CareNotebookModal({
  open,
  state,
  realGrowth,
  previewAgeDays,
  supabaseEnabled,
  homeCode,
  syncStatus,
  lastSyncedAt,
  syncError,
  onChangeHomeCode,
  onManualSync,
  onChangePreviewAge,
  onClose,
  onGetShareCode,
  onImportShareCode,
  onResetAdoption,
}: CareNotebookModalProps) {
  const [tab, setTab] = useState<NotebookTab>('growth');
  const [copied, setCopied] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [homeCodeInput, setHomeCodeInput] = useState(homeCode);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleCopyShareCode = async () => {
    const code = onGetShareCode();
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setImportInput(code);
    }
  };

  // Build points for Golden Retriever growth curve (days 60 -> 540)
  const curvePoints = Array.from({ length: 17 }, (_, i) => {
    const d = 60 + i * 30;
    const w = calculateGoldenWeightKg(d);
    const x = 18 + ((d - 60) / 480) * 264;
    const y = 104 - (w / 34) * 86;
    return { d, w, x, y };
  });
  const polylinePath = curvePoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const clampedDotDay = Math.max(60, Math.min(540, realGrowth.ageDays));
  const dotX = 18 + ((clampedDotDay - 60) / 480) * 264;
  const dotY = 104 - (calculateGoldenWeightKg(clampedDotDay) / 34) * 86;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#2C2623]/40 p-3 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[min(88dvh,470px)] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border-[3px] border-[#2C2623] bg-[#FFFDF7] sketch-shadow"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-[#2C2623]/15 bg-[#FFF8EC] px-4 py-2.5">
              <div>
                <h2 className="font-hand text-base font-bold text-[#2C2623]">
                  📖 สมุดบันทึกและสุขภาพของถ้วยฟู
                </h2>
                <p className="text-[11px] text-[#6B5E57]">
                  รับมาอยู่ด้วยกันตั้งแต่{' '}
                  {new Date(state.adoptedAt).toLocaleDateString('th-TH', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#2C2623]/20 bg-[#FFFDF7] text-[#2C2623] hover:bg-[#FDE2E4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1.5 border-b-2 border-[#2C2623]/10 bg-[#FFFDF7] px-4 py-2">
              {[
                { id: 'growth' as const, label: 'การเติบโต', icon: TrendingUp },
                { id: 'diary' as const, label: 'บันทึกรายวัน', icon: BookHeart },
                { id: 'health' as const, label: 'ประวัติหาหมอ & งานวิจัย', icon: Stethoscope },
                { id: 'together' as const, label: 'เลี้ยงด้วยกัน (ซิงค์)', icon: Share2 },
              ].map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-bold transition ${
                      active
                        ? 'border-[#2C2623] bg-[#FFE69A] text-[#2C2623]'
                        : 'border-transparent bg-[#F5EFE6] text-[#6B5E57] hover:text-[#2C2623]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="notebook-scroll flex-1 overflow-y-auto p-4">
              {tab === 'growth' && (
                <div className="space-y-3">
                  {/* Real stats cards */}
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <StatBox label="อายุจริงตอนนี้" value={realGrowth.ageLabelTh} sub={realGrowth.stageLabelTh} bg="#FFF8EC" />
                    <StatBox label="น้ำหนักโดยประมาณ" value={`${realGrowth.weightKg} กก.`} sub="มาตรฐานโกลเด้น" bg="#EDF8F2" />
                    <StatBox label="ส่วนสูงช่วงไหล่" value={`${realGrowth.heightCm} ซม.`} sub="โตขึ้นทุกวันจริง" bg="#E7F4FC" />
                    <StatBox label="เทียบอายุคน" value={`~${realGrowth.humanAgeYears} ปี`} sub="สูตร Wang et al." bg="#FDE2E4" />
                  </div>

                  {/* Golden Retriever Growth Chart SVG */}
                  <div className="rounded-2xl border-2 border-[#2C2623]/20 bg-[#FFFDF9] p-3">
                    <div className="mb-1 flex items-center justify-between text-xs font-bold text-[#2C2623]">
                      <span>📈 กราฟการเติบโตของโกลเด้นรีทรีฟเวอร์ (2 เดือน – 18 เดือน)</span>
                      <span className="text-[10px] font-normal text-[#6B5E57]">โตตามเวลาจริง 1 วัน = 1 วัน</span>
                    </div>
                    <svg viewBox="0 0 300 120" className="h-28 w-full" fill="none">
                      <line x1="18" y1="104" x2="284" y2="104" stroke="#2C2623" strokeOpacity="0.2" strokeWidth="1.5" />
                      <line x1="18" y1="18" x2="18" y2="104" stroke="#2C2623" strokeOpacity="0.2" strokeWidth="1.5" />
                      <polyline
                        points={polylinePath}
                        stroke="#E0AE5F"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Current Tuayfu real dot */}
                      <circle cx={dotX} cy={dotY} r="6" fill="#F28482" stroke="#2C2623" strokeWidth="2.2" />
                      <text x="18" y="116" fontSize="8.5" fill="#6B5E57">2 ด.</text>
                      <text x="104" y="116" fontSize="8.5" fill="#6B5E57">6 ด.</text>
                      <text x="188" y="116" fontSize="8.5" fill="#6B5E57">12 ด.</text>
                      <text x="266" y="116" fontSize="8.5" fill="#6B5E57">18 ด.</text>
                      <text x="22" y="24" fontSize="8.5" fill="#6B5E57">32 กก.</text>
                    </svg>
                  </div>

                  {/* Age preview toggle (does not change real clock!) */}
                  <div className="rounded-2xl border-2 border-[#2C2623]/15 bg-[#FFF8EC] p-3">
                    <div className="text-xs font-bold text-[#2C2623]">
                      👀 ลองแอบดูขนาดตัวถ้วยฟูในอนาคต (ไม่กระทบอายุจริง)
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#6B5E57]">
                      แตะเลือกช่วงวัยเพื่อดูรูปร่างและขนาดตัวของถ้วยฟูตอนโตบนหน้าบ้านได้เลย
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PREVIEW_PRESETS.map((p) => {
                        const selected = previewAgeDays === p.days;
                        return (
                          <button
                            key={p.label}
                            type="button"
                            onClick={() => onChangePreviewAge(p.days)}
                            className={`rounded-full border-2 px-2.5 py-1 text-[11px] font-bold transition ${
                              selected
                                ? 'border-[#2C2623] bg-[#FDE2E4] text-[#2C2623]'
                                : 'border-[#2C2623]/20 bg-[#FFFDF7] text-[#5B4F49] hover:border-[#2C2623]'
                            }`}
                          >
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'diary' && (
                <div className="space-y-2">
                  {state.diary.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start justify-between gap-3 rounded-xl border-2 border-[#2C2623]/12 bg-[#FFFDF9] px-3 py-2"
                    >
                      <div className="text-xs leading-relaxed text-[#2C2623]">
                        {entry.textTh}
                      </div>
                      <div className="shrink-0 text-right text-[10px] text-[#8B7B73]">
                        <div>
                          {new Date(entry.timestamp).toLocaleTimeString('th-TH', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                        <div>
                          {new Date(entry.timestamp).toLocaleDateString('th-TH', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'health' && (
                <div className="space-y-3">
                  <div>
                    <h3 className="mb-1.5 text-xs font-bold text-[#2C2623]">
                      🩺 ประวัติการไปคลินิกของถ้วยฟู
                    </h3>
                    <div className="space-y-1.5">
                      {state.vetHistory.map((rec) => (
                        <div
                          key={rec.id}
                          className="rounded-xl border-2 border-[#2C2623]/15 bg-[#FFFDF9] p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between font-bold text-[#2C2623]">
                            <span>{rec.titleTh}</span>
                            <span className="text-[10px] font-normal text-[#6B5E57]">
                              {new Date(rec.date).toLocaleDateString('th-TH', {
                                day: 'numeric',
                                month: 'short',
                                year: '2-digit',
                              })}{' '}
                              · โดย{caretakerDisplayTh(rec.caretaker)}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-[#5B4F49]">{rec.notesTh}</p>
                          <div className="mt-1 text-[10px] text-[#8B7B73]">
                            น้ำหนัก {rec.weightKg} กก. · อุณหภูมิ {rec.temperatureC}°C
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-1.5 text-xs font-bold text-[#2C2623]">
                      📚 งานวิจัยและข้อมูลสัตวแพทย์ที่ใช้อ้างอิง
                    </h3>
                    <div className="space-y-1.5">
                      {RESEARCH_NOTES.map((n) => (
                        <div
                          key={n.title}
                          className="rounded-xl border border-[#2C2623]/15 bg-[#FFF8EC] p-2.5"
                        >
                          <div className="text-xs font-bold text-[#2C2623]">{n.title}</div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-[#5B4F49]">
                            {n.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'together' && (
                <div className="space-y-3">
                  {/* Supabase Realtime Cloud Sync Card */}
                  <div className="rounded-2xl border-2 border-[#2C2623]/20 bg-[#EDF8F2] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#2C2623]">
                        {supabaseEnabled ? (
                          <Cloud className="h-4 w-4 text-[#2D7A4D]" />
                        ) : (
                          <CloudOff className="h-4 w-4 text-[#8B7B73]" />
                        )}
                        <span>ซิงค์สด 2 เครื่องผ่าน Supabase Realtime</span>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          syncStatus === 'connected'
                            ? 'bg-[#D8EED5] text-[#2D5A27]'
                            : syncStatus === 'syncing' || syncStatus === 'connecting'
                              ? 'bg-[#FFE69A] text-[#7A5410]'
                              : syncStatus === 'error'
                                ? 'bg-[#FFE4E1] text-[#A83832]'
                                : 'bg-[#EFEAE2] text-[#6B5E57]'
                        }`}
                      >
                        {syncStatus === 'connected'
                          ? 'ออนไลน์เรียลไทม์'
                          : syncStatus === 'syncing' || syncStatus === 'connecting'
                            ? 'กำลังซิงค์...'
                            : syncStatus === 'error'
                              ? 'เชื่อมต่อขัดข้อง'
                              : 'ยังไม่ตั้งค่า Supabase'}
                      </span>
                    </div>

                    {supabaseEnabled ? (
                      <div className="mt-2 space-y-2">
                        <p className="text-[11px] leading-relaxed text-[#433A36]">
                          ตั้ง <strong>รหัสบ้านเดียวกัน</strong> บนมือถือพี่พีกับแบมได้เลย เวลาใครป้อนข้าว อาบน้ำ หรือส่งถ้วยฟูเข้านอน อีกเครื่องจะอัปเดตให้ทันทีโดยที่แต่ละเครื่องจำชื่อคนดูแลของตัวเองแยกกัน
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <input
                            type="text"
                            value={homeCodeInput}
                            onChange={(e) => setHomeCodeInput(e.target.value)}
                            placeholder="รหัสบ้านอย่างน้อย 6 ตัวอักษร"
                            className="min-w-[170px] flex-1 rounded-xl border-2 border-[#2C2623]/25 bg-[#FFFDF7] px-2.5 py-1.5 text-xs font-semibold text-[#2C2623] focus:border-[#2C2623] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => onChangeHomeCode(homeCodeInput)}
                            className="rounded-xl border-2 border-[#2C2623] bg-[#FFE69A] px-3 py-1.5 text-xs font-bold text-[#2C2623] sketch-shadow-sm"
                          >
                            ใช้รหัสนี้
                          </button>
                          <button
                            type="button"
                            onClick={onManualSync}
                            className="inline-flex items-center gap-1 rounded-xl border-2 border-[#2C2623] bg-[#FFFDF7] px-3 py-1.5 text-xs font-bold text-[#2C2623] sketch-shadow-sm"
                          >
                            <RefreshCw className="h-3 w-3" /> ซิงค์ตอนนี้
                          </button>
                        </div>
                        {lastSyncedAt && (
                          <div className="text-[10px] text-[#4F6D5A]">
                            ซิงค์ล่าสุดเมื่อ{' '}
                            {new Date(lastSyncedAt).toLocaleTimeString('th-TH', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </div>
                        )}
                        {syncError && (
                          <div className="rounded-lg bg-[#FFE4E1] px-2 py-1 text-[10px] text-[#A83832]">
                            ⚠️ {syncError}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#5B4F49]">
                        ตอนนี้ทำงานแบบเก็บในเครื่องนี้ก่อน ถ้าต้องการซิงค์สด 2 เครื่อง ให้สร้างไฟล์{' '}
                        <code className="rounded bg-white/80 px-1 font-mono text-[10px]">.env.local</code>{' '}
                        ใส่ค่า <code className="rounded bg-white/80 px-1 font-mono text-[10px]">VITE_SUPABASE_URL</code>{' '}
                        และ <code className="rounded bg-white/80 px-1 font-mono text-[10px]">VITE_SUPABASE_ANON_KEY</code>{' '}
                        ตามคู่มือ <code className="rounded bg-white/80 px-1 font-mono text-[10px]">SUPABASE_SETUP.md</code> ได้เลย
                      </p>
                    )}
                  </div>

                  {/* Manual offline share code backup */}
                  <div className="rounded-2xl border-2 border-[#2C2623]/15 bg-[#FFF8EC] p-3">
                    <h3 className="text-xs font-bold text-[#2C2623]">
                      📋 สำรองข้อมูล / ส่งโค้ดแบบออฟไลน์
                    </h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#5B4F49]">
                      ใช้สำรองข้อมูลหรือส่งให้กันในแชทกรณีที่ยังไม่ได้เชื่อม Supabase
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyShareCode}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-xl border-2 border-[#2C2623] bg-[#FDE2E4] px-3 py-1.5 text-xs font-bold text-[#2C2623] sketch-shadow-sm transition hover:bg-[#FBC4AB]"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? 'คัดลอกโค้ดบันทึกแล้ว!' : 'คัดลอกโค้ดบันทึก'}
                    </button>

                    <div className="mt-2.5 flex gap-1.5">
                      <input
                        type="text"
                        value={importInput}
                        onChange={(e) => setImportInput(e.target.value)}
                        placeholder="วางโค้ด TUAYFU1:... ที่นี่"
                        className="flex-1 rounded-xl border-2 border-[#2C2623]/25 bg-[#FFFDF7] px-2.5 py-1.5 text-xs text-[#2C2623] focus:border-[#2C2623] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (onImportShareCode(importInput)) setImportInput('');
                        }}
                        className="rounded-xl border-2 border-[#2C2623] bg-[#D8EED5] px-3 py-1.5 text-xs font-bold text-[#2C2623] sketch-shadow-sm"
                      >
                        นำเข้า
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#2C2623]/15 bg-[#FFFDF9] p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#6B5E57]">เริ่มเลี้ยงใหม่ตั้งแต่วัย 2 เดือนครึ่ง</span>
                      {!confirmReset ? (
                        <button
                          type="button"
                          onClick={() => setConfirmReset(true)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#C85A53]/40 px-2.5 py-1 text-[11px] font-semibold text-[#A83832]"
                        >
                          <RefreshCw className="h-3 w-3" /> เริ่มใหม่
                        </button>
                      ) : (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onResetAdoption();
                              setConfirmReset(false);
                            }}
                            className="rounded-full bg-[#C85A53] px-2.5 py-1 text-[11px] font-bold text-white"
                          >
                            ยืนยันเริ่มใหม่
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="rounded-full bg-[#EFEAE2] px-2.5 py-1 text-[11px] font-semibold text-[#5B4F49]"
                          >
                            ยกเลิก
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function StatBox({
  label,
  value,
  sub,
  bg,
}: {
  label: string;
  value: string;
  sub: string;
  bg: string;
}) {
  return (
    <div
      style={{ backgroundColor: bg }}
      className="rounded-2xl border-2 border-[#2C2623]/15 p-2.5"
    >
      <div className="text-[10px] font-semibold text-[#6B5E57]">{label}</div>
      <div className="font-hand mt-0.5 text-sm font-bold text-[#2C2623]">{value}</div>
      <div className="text-[10px] text-[#7A6B63]">{sub}</div>
    </div>
  );
}
