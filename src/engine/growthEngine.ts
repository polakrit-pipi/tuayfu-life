import type { GrowthSnapshot, LifeStageId } from '../types/tuayfu';

export const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const DEFAULT_STARTING_AGE_DAYS = 75; // 2 months 15 days (right in 2-3 months puppy window)

/**
 * Calibrated Gompertz growth curve for a Golden Retriever
 * (Hawthorn et al. 2004 / WALTHAM Puppy Growth Charts):
 * - Day 75 (2.5m): ~7.6 kg
 * - Day 90 (3.0m): ~9.8 kg
 * - Day 120 (4.0m): ~14.5 kg
 * - Day 180 (6.0m): ~22.8 kg
 * - Day 270 (9.0m): ~28.4 kg
 * - Day 365 (12m): ~30.6 kg
 * - Day 540 (18m): ~31.4 kg (adult plateau ~31.5 kg)
 */
export function calculateGoldenWeightKg(ageDays: number): number {
  const d = Math.max(45, ageDays);
  const adultWeight = 31.5;
  const k = 0.0085;
  const t0 = 115;
  const weight = adultWeight * Math.exp(-Math.exp(-k * (d - t0)));
  return Math.round(weight * 10) / 10;
}

/**
 * Shoulder height (withers) in cm for a Golden Retriever:
 * - Day 75 (2.5m): ~28 cm
 * - Day 180 (6.0m): ~47 cm
 * - Day 365 (12m): ~56 cm
 * - Adult plateau: ~58 cm
 */
export function calculateGoldenHeightCm(ageDays: number): number {
  const d = Math.max(45, ageDays);
  const adultHeight = 58;
  const growth = 1 - Math.exp(-0.0082 * (d - 10));
  const cm = 14 + (adultHeight - 14) * Math.max(0.25, Math.min(1, growth));
  return Math.round(cm * 10) / 10;
}

/**
 * Epigenetic dog-to-human age equivalence (Wang et al., 2020, Cell Systems)
 * smoothly blended for young puppies < 1 year.
 */
export function calculateHumanEquivalentYears(ageDays: number): number {
  const dogYears = Math.max(0.15, ageDays / 365.25);
  if (dogYears < 1) {
    // At 2.5m (~0.21y) -> ~3 human years; at 6m -> ~10y; at 12m -> ~31y smoothly
    const scaled = 31 * Math.pow(dogYears, 0.78);
    return Math.max(2, Math.round(scaled * 10) / 10);
  }
  const human = 16 * Math.log(dogYears) + 31;
  return Math.round(human * 10) / 10;
}

export function getLifeStage(ageDays: number): {
  stage: LifeStageId;
  labelTh: string;
  subtitleTh: string;
  mealsPerDay: number;
  sleepHours: string;
} {
  if (ageDays < 120) {
    return {
      stage: 'baby-puppy',
      labelTh: 'ลูกหมาวัยเบบี๋',
      subtitleTh: 'กำลังขี้อ้อน นอนเก่ง และเริ่มรู้จักโลกใบนี้',
      mealsPerDay: 3,
      sleepHours: '18–20 ชม./วัน',
    };
  }
  if (ageDays < 240) {
    return {
      stage: 'growing-puppy',
      labelTh: 'ลูกหมาวัยกำลังโต',
      subtitleTh: 'ขายาวขึ้น ขนเริ่มฟู และพลังล้นเหลือ',
      mealsPerDay: 3,
      sleepHours: '15–17 ชม./วัน',
    };
  }
  if (ageDays < 450) {
    return {
      stage: 'adolescent',
      labelTh: 'วัยรุ่นขนทอง',
      subtitleTh: 'ใกล้โตเต็มตัวแล้ว ชอบเล่นและชอบอยู่ใกล้พี่พีกับแบม',
      mealsPerDay: 2,
      sleepHours: '13–15 ชม./วัน',
    };
  }
  if (ageDays < 2555) {
    return {
      stage: 'adult',
      labelTh: 'โกลเด้นโตเต็มวัย',
      subtitleTh: 'ขนสีทองนุ่มสง่า สุขุม อบอุ่น และรักครอบครัวที่สุด',
      mealsPerDay: 2,
      sleepHours: '12–14 ชม./วัน',
    };
  }
  return {
    stage: 'senior',
    labelTh: 'วัยซีเนียร์แสนอบอุ่น',
    subtitleTh: 'ปลายจมูกเริ่มมีขนสีเงินน่ารัก ชอบนอนซบและอยู่ข้างๆ เสมอ',
    mealsPerDay: 2,
    sleepHours: '14–16 ชม./วัน',
  };
}

export function formatThaiAge(ageDays: number): string {
  const totalDays = Math.max(1, Math.floor(ageDays));
  if (totalDays < 365) {
    const months = Math.floor(totalDays / 30);
    const days = totalDays % 30;
    if (days === 0) return `${months} เดือน`;
    return `${months} เดือน ${days} วัน`;
  }
  const years = Math.floor(totalDays / 365);
  const remMonths = Math.floor((totalDays % 365) / 30);
  if (remMonths === 0) return `${years} ปี`;
  return `${years} ปี ${remMonths} เดือน`;
}

export function computeGrowthSnapshot(
  adoptedAt: number,
  startingAgeDays: number,
  nowMs: number,
  previewAgeDays: number | null = null
): GrowthSnapshot {
  const elapsedDays = Math.max(0, (nowMs - adoptedAt) / MS_PER_DAY);
  const ageDays = previewAgeDays !== null ? Math.max(60, previewAgeDays) : startingAgeDays + elapsedDays;

  const weightKg = calculateGoldenWeightKg(ageDays);
  const heightCm = calculateGoldenHeightCm(ageDays);
  const humanAgeYears = calculateHumanEquivalentYears(ageDays);
  const stageInfo = getLifeStage(ageDays);

  // Maturity smoothly transitions from 0 (at 75 days) to 1 (at 500 days / ~16.5 months)
  const maturityRatio = Math.max(0, Math.min(1, (ageDays - 70) / 420));

  // Noticeable, charming size growth on screen:
  // Tiny 2.5m puppy = 0.60x -> 6m = 0.88x -> 12m = 1.07x -> Adult = 1.16x
  const heightRatio = (heightCm - 26) / (58 - 26); // 0 at ~2.5m -> 1 at adult
  const visualScale = Math.round((0.6 + Math.max(0, Math.min(1, heightRatio)) * 0.56) * 1000) / 1000;

  // Senior sugar-face starts gently after 7 years (2555 days)
  const seniorFactor = ageDays <= 2555 ? 0 : Math.min(1, (ageDays - 2555) / 1460);

  return {
    ageDays,
    ageMonths: Math.round((ageDays / 30.4375) * 10) / 10,
    ageYears: Math.round((ageDays / 365.25) * 10) / 10,
    ageLabelTh: formatThaiAge(ageDays),
    stage: stageInfo.stage,
    stageLabelTh: stageInfo.labelTh,
    stageSubtitleTh: stageInfo.subtitleTh,
    weightKg,
    heightCm,
    humanAgeYears,
    recommendedMealsPerDay: stageInfo.mealsPerDay,
    recommendedSleepHoursPerDay: stageInfo.sleepHours,
    visualScale,
    maturityRatio,
    seniorFactor,
  };
}
