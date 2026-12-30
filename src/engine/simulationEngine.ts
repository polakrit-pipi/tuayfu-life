import { ILLNESS_CATALOG, VACCINE_SCHEDULE } from '../data/veterinaryData';
import type {
  ActiveIllness,
  CaretakerId,
  DiaryEntry,
  IllnessId,
  TuayfuState,
} from '../types/tuayfu';
import {
  computeGrowthSnapshot,
  DEFAULT_STARTING_AGE_DAYS,
  MS_PER_DAY,
} from './growthEngine';

const MS_PER_HOUR = 60 * 60 * 1000;

export function getLocalDateKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, n));
}

export function createInitialTuayfuState(now = Date.now()): TuayfuState {
  const todayKey = getLocalDateKey(now);
  return {
    version: 1,
    name: 'ถ้วยฟู',
    adoptedAt: now,
    startingAgeDays: DEFAULT_STARTING_AGE_DAYS, // 2 months 15 days
    lastUpdatedAt: now,
    lastDailyHealthRollDate: todayKey,
    caretaker: 'together',

    fullness: 76,
    hydration: 82,
    cleanliness: 94,
    energy: 86,

    lastFedAt: now - 2.5 * MS_PER_HOUR,
    lastWaterAt: now - 1.5 * MS_PER_HOUR,
    lastBathedAt: now - 4 * MS_PER_DAY,
    lastBrushedAt: now - 12 * MS_PER_HOUR,
    mealsToday: 1,
    mealsDate: todayKey,

    isSleeping: false,
    sleepStartedAt: null,

    activeIllness: null,
    lastRecoveredAt: null,
    // 8-week DHPP #1 already given before Tuayfu arrived at 2.5 months old
    completedVaccines: ['dhpp-1'],
    vetHistory: [
      {
        id: 'vet-init-1',
        date: now - 19 * MS_PER_DAY,
        type: 'vaccine',
        titleTh: 'วัคซีนรวม 5 โรค เข็มที่ 1 (DHPP)',
        notesTh: 'ตรวจสุขภาพแรกเกิดแข็งแรงดี ก่อนย้ายมาอยู่บ้านพี่พีกับแบม',
        weightKg: 5.4,
        temperatureC: 38.5,
        caretaker: 'together',
      },
    ],

    diary: [
      {
        id: `diary-welcome-${now}`,
        timestamp: now,
        caretaker: 'together',
        category: 'milestone',
        textTh: 'พาถ้วยฟูวัย 2 เดือนครึ่งกลับบ้านมาอยู่ด้วยกันวันแรก 🏡🐶',
      },
    ],
  };
}

/**
 * Deterministic-feeling, realistic low-frequency daily illness roll grounded in VetCompass data.
 * - Healthy, well-cared-for dogs have a VERY low daily probability (~0.45% / day, ~1-2 mild episodes/year).
 * - Minimum 14-day cooldown after recovery so Tuayfu NEVER gets sick repeatedly or annoyingly.
 * - Care factors realistically nudge specific breed-authentic conditions (dirty coat -> otitis/hot-spot;
 *   missed hydration/food -> mild tummy upset; overdue puppy vaccine -> mild URI).
 */
function rollDailyHealthCheck(
  state: TuayfuState,
  now: number
): ActiveIllness | null {
  if (state.activeIllness) return state.activeIllness;

  // Never get sick in the first 3 real days of bringing Tuayfu home
  if (now - state.adoptedAt < 3 * MS_PER_DAY) return null;

  // Realistic minimum 14-day healthy cooldown after recovering from a previous illness
  if (state.lastRecoveredAt && now - state.lastRecoveredAt < 14 * MS_PER_DAY) {
    return null;
  }

  const growth = computeGrowthSnapshot(state.adoptedAt, state.startingAgeDays, now);
  const daysSinceBath = (now - state.lastBathedAt) / MS_PER_DAY;
  const daysSinceBrush = (now - state.lastBrushedAt) / MS_PER_DAY;

  // Check if any recommended vaccine is overdue by > 14 days
  const hasOverdueVaccine = VACCINE_SCHEDULE.some(
    (v) =>
      growth.ageDays > v.recommendedAgeDays + 14 &&
      !state.completedVaccines.includes(v.id)
  );

  // Realistic baseline daily risk:
  // Puppy < 6m: ~0.55% per day | Adult: ~0.35% per day | Senior: ~0.55% per day
  let dailyChance =
    growth.stage === 'baby-puppy' || growth.stage === 'growing-puppy'
      ? 0.0055
      : growth.stage === 'senior'
        ? 0.0055
        : 0.0035;

  // Gentle realistic modifiers only when care is meaningfully neglected
  if (state.cleanliness < 25 || daysSinceBath > 28) dailyChance += 0.015;
  if (state.hydration < 20) dailyChance += 0.012;
  if (state.fullness < 18) dailyChance += 0.01;
  if (state.energy < 18) dailyChance += 0.008;
  if (hasOverdueVaccine) dailyChance += 0.006;

  // Cap maximum daily probability so even after returning from a long trip, it's never guaranteed every day
  dailyChance = Math.min(0.055, dailyChance);

  if (Math.random() >= dailyChance) {
    return null;
  }

  // Pick a biologically plausible condition weighted by stage & care context
  const eligible = Object.values(ILLNESS_CATALOG).filter((ill) =>
    ill.stages.includes(growth.stage)
  );

  const weighted = eligible.map((ill) => {
    let w = ill.baseWeight;
    if (ill.id === 'otitis-externa' && (daysSinceBath > 24 || state.cleanliness < 35)) {
      w *= 2.4;
    }
    if (ill.id === 'hot-spot' && (daysSinceBrush > 10 || state.cleanliness < 30)) {
      w *= 2.2;
    }
    if (ill.id === 'acute-gastroenteritis' && (state.fullness < 25 || state.hydration < 25)) {
      w *= 2.1;
    }
    if (ill.id === 'mild-uri' && (hasOverdueVaccine || state.energy < 25)) {
      w *= 2.0;
    }
    return { ill, w };
  });

  const totalW = weighted.reduce((sum, item) => sum + item.w, 0);
  let pick = Math.random() * totalW;
  let chosen = weighted[0].ill;
  for (const item of weighted) {
    pick -= item.w;
    if (pick <= 0) {
      chosen = item.ill;
      break;
    }
  }

  const [tMin, tMax] = chosen.typicalTempC;
  const temperatureC = Math.round((tMin + Math.random() * (tMax - tMin)) * 10) / 10;

  let triggerNoteTh = 'เกิดขึ้นได้ตามธรรมชาติในสุนัขพันธุ์โกลเด้น';
  if (chosen.id === 'otitis-externa' && state.cleanliness < 40) {
    triggerNoteTh = 'ใบหูพับยาวอาจอับชื้นหรือมีฝุ่นสะสมเล็กน้อย';
  } else if (chosen.id === 'acute-gastroenteritis' && (state.fullness < 30 || state.hydration < 30)) {
    triggerNoteTh = 'ช่วงนี้กินน้ำหรือทานข้าวไม่ค่อยตรงเวลา ท้องเลยแปรปรวนเล็กน้อย';
  } else if (chosen.id === 'hot-spot' && state.cleanliness < 40) {
    triggerNoteTh = 'ขนสองชั้นค่อนข้างหนาและไม่ได้แปรงขนหลายวัน';
  }

  return {
    id: chosen.id,
    startedAt: now,
    severity: temperatureC >= 39.3 ? 'moderate' : 'mild',
    vetTreatedAt: null,
    recoverAt: null,
    temperatureC,
    triggerNoteTh,
  };
}

/**
 * Advances Tuayfu's real-time physiological state smoothly over elapsed wall-clock time.
 * Never punishes or kills — gentle floors keep the experience loving and stress-free.
 */
export function advanceSimulation(state: TuayfuState, now = Date.now()): TuayfuState {
  const deltaMs = Math.max(0, now - state.lastUpdatedAt);
  if (deltaMs < 1000) return state;

  const deltaHours = deltaMs / MS_PER_HOUR;
  const deltaDays = deltaMs / MS_PER_DAY;
  const growth = computeGrowthSnapshot(state.adoptedAt, state.startingAgeDays, now);
  const isPuppy = growth.stage === 'baby-puppy' || growth.stage === 'growing-puppy';

  const todayKey = getLocalDateKey(now);
  const mealsToday = state.mealsDate === todayKey ? state.mealsToday : 0;

  // Realistic decay rates (in real wall-clock hours/days!)
  // Puppies get hungry every ~6-8 hours (3 meals/day); adults every ~10-12 hours (2 meals/day)
  const sleepSlowdown = state.isSleeping ? 0.45 : 1;
  const fullnessDecayPerHr = (isPuppy ? 7.8 : 5.2) * sleepSlowdown;
  const hydrationDecayPerHr = (isPuppy ? 7.2 : 5.8) * sleepSlowdown;
  // Cleanliness decays gently over ~18-24 real days (real Goldens bathe every 2-4 weeks)
  const cleanlinessDecayPerDay = state.isSleeping ? 1.8 : 3.6;

  // Energy: puppies nap more frequently; sleeping restores energy cleanly over ~6-8 hrs
  let nextEnergy = state.energy;
  let nextIsSleeping = state.isSleeping;
  let nextSleepStartedAt = state.sleepStartedAt;

  if (state.isSleeping) {
    nextEnergy = clamp(state.energy + deltaHours * 14.5, 10, 100);
    // If Tuayfu has slept long enough (> 8 hours) and is fully rested during daytime, gently wakes up
    const hourOfDay = new Date(now).getHours();
    const sleptHours = state.sleepStartedAt ? (now - state.sleepStartedAt) / MS_PER_HOUR : 0;
    if (nextEnergy >= 98 && sleptHours >= 6 && hourOfDay >= 7 && hourOfDay < 21) {
      nextIsSleeping = false;
      nextSleepStartedAt = null;
    }
  } else {
    const energyDecayPerHr = isPuppy ? 6.2 : 4.1;
    // Slight extra fatigue if currently unwell
    const sickMultiplier = state.activeIllness ? 1.35 : 1;
    nextEnergy = clamp(state.energy - deltaHours * energyDecayPerHr * sickMultiplier, 12, 100);
  }

  // Gentle floors (10-15) so returning after a busy week shows "hungry / thirsty / messy" realistically without cruelty
  const nextFullness = clamp(state.fullness - deltaHours * fullnessDecayPerHr, 12, 100);
  const nextHydration = clamp(state.hydration - deltaHours * hydrationDecayPerHr, 14, 100);
  const nextCleanliness = clamp(state.cleanliness - deltaDays * cleanlinessDecayPerDay, 18, 100);

  let nextIllness = state.activeIllness;
  let nextLastRecoveredAt = state.lastRecoveredAt;
  let nextDiary = state.diary;

  // Check if treated illness has now finished recovering!
  if (nextIllness && nextIllness.recoverAt && now >= nextIllness.recoverAt) {
    const def = ILLNESS_CATALOG[nextIllness.id];
    nextDiary = appendDiary(nextDiary, {
      caretaker: 'together',
      category: 'vet',
      textTh: `ถ้วยฟูหายจากอาการ${def.nameTh}แล้ว กลับมาร่าเริงเหมือนเดิม 💛`,
      timestamp: now,
    });
    nextIllness = null;
    nextLastRecoveredAt = now;
  }

  // Perform at most ONE daily health roll per real calendar day
  let nextRollDate = state.lastDailyHealthRollDate;
  if (todayKey !== state.lastDailyHealthRollDate) {
    nextRollDate = todayKey;
    if (!nextIllness) {
      const candidate = rollDailyHealthCheck(
        {
          ...state,
          fullness: nextFullness,
          hydration: nextHydration,
          cleanliness: nextCleanliness,
          energy: nextEnergy,
        },
        now
      );
      if (candidate) {
        nextIllness = candidate;
        const def = ILLNESS_CATALOG[candidate.id];
        nextDiary = appendDiary(nextDiary, {
          caretaker: 'together',
          category: 'vet',
          textTh: `สังเกตเห็นถ้วยฟูดูซึมๆ มีอาการคล้าย${def.nameTh} ลองพาไปตรวจที่คลินิกดูนะ`,
          timestamp: now,
        });
      }
    }
  }

  return {
    ...state,
    lastUpdatedAt: now,
    lastDailyHealthRollDate: nextRollDate,
    fullness: Math.round(nextFullness * 10) / 10,
    hydration: Math.round(nextHydration * 10) / 10,
    cleanliness: Math.round(nextCleanliness * 10) / 10,
    energy: Math.round(nextEnergy * 10) / 10,
    mealsToday,
    mealsDate: todayKey,
    isSleeping: nextIsSleeping,
    sleepStartedAt: nextSleepStartedAt,
    activeIllness: nextIllness,
    lastRecoveredAt: nextLastRecoveredAt,
    diary: nextDiary,
  };
}

export function appendDiary(
  existing: DiaryEntry[],
  entry: Omit<DiaryEntry, 'id'>
): DiaryEntry[] {
  const next: DiaryEntry = {
    ...entry,
    id: `diary-${entry.timestamp}-${Math.random().toString(36).slice(2, 7)}`,
  };
  return [next, ...existing].slice(0, 60);
}

export function caretakerDisplayTh(c: CaretakerId): string {
  if (c === 'pipi') return 'พี่พี';
  if (c === 'bam') return 'แบม';
  return 'พี่พีกับแบม';
}

export function getObservationLabels(state: TuayfuState): {
  hunger: { labelTh: string; tone: 'good' | 'soft' | 'need' };
  water: { labelTh: string; tone: 'good' | 'soft' | 'need' };
  clean: { labelTh: string; tone: 'good' | 'soft' | 'need' };
  energy: { labelTh: string; tone: 'good' | 'soft' | 'need' };
} {
  const hunger =
    state.fullness >= 68
      ? { labelTh: 'อิ่มสบายท้อง', tone: 'good' as const }
      : state.fullness >= 38
        ? { labelTh: 'เริ่มหิวนิดๆ', tone: 'soft' as const }
        : { labelTh: 'หิวข้าวแล้ว', tone: 'need' as const };

  const water =
    state.hydration >= 68
      ? { labelTh: 'ดื่มน้ำพอดี', tone: 'good' as const }
      : state.hydration >= 38
        ? { labelTh: 'อยากจิบน้ำ', tone: 'soft' as const }
        : { labelTh: 'กระหายน้ำ', tone: 'need' as const };

  const clean =
    state.cleanliness >= 68
      ? { labelTh: 'ขนหอมฟู', tone: 'good' as const }
      : state.cleanliness >= 38
        ? { labelTh: 'ขนเริ่มมีฝุ่น', tone: 'soft' as const }
        : { labelTh: 'น่าอาบน้ำแล้ว', tone: 'need' as const };

  const energy = state.isSleeping
    ? { labelTh: 'กำลังหลับปุ๋ย', tone: 'good' as const }
    : state.energy >= 65
      ? { labelTh: 'สดชื่นร่าเริง', tone: 'good' as const }
      : state.energy >= 35
        ? { labelTh: 'เริ่มง่วงแล้ว', tone: 'soft' as const }
        : { labelTh: 'ง่วงนอนมาก', tone: 'need' as const };

  return { hunger, water, clean, energy };
}
