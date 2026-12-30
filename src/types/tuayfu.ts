export type CaretakerId = 'pipi' | 'bam' | 'together';

export type SceneId = 'garden' | 'bath' | 'bedroom' | 'vet';

export type LifeStageId =
  | 'baby-puppy'
  | 'growing-puppy'
  | 'adolescent'
  | 'adult'
  | 'senior';

export type IllnessId =
  | 'otitis-externa'
  | 'acute-gastroenteritis'
  | 'mild-uri'
  | 'hot-spot'
  | 'seasonal-allergy'
  | 'joint-stiffness';

export type MealTypeId =
  | 'puppy-kibble'
  | 'chicken-pumpkin'
  | 'adult-kibble'
  | 'gentle-recovery';

export type TuayfuActivity =
  | 'idle'
  | 'eating'
  | 'drinking'
  | 'happy-pet'
  | 'sleeping'
  | 'bathing'
  | 'soapy'
  | 'drying'
  | 'brushing'
  | 'vet-check';

export type SpeakerId = 'pipi' | 'bam' | 'tuayfu' | 'vet';

export type DialogueEmotion =
  | 'happy'
  | 'romantic'
  | 'shy'
  | 'playful'
  | 'sleepy'
  | 'worried'
  | 'caring'
  | 'excited';

export interface DialogueLine {
  id: string;
  speaker: SpeakerId;
  text: string;
  emotion?: DialogueEmotion;
}

export interface ActiveIllness {
  id: IllnessId;
  startedAt: number;
  severity: 'mild' | 'moderate';
  vetTreatedAt: number | null;
  recoverAt: number | null;
  temperatureC: number;
  triggerNoteTh: string;
}

export interface VetRecord {
  id: string;
  date: number;
  type: 'illness' | 'checkup' | 'vaccine';
  titleTh: string;
  notesTh: string;
  weightKg: number;
  temperatureC: number;
  caretaker: CaretakerId;
}

export interface DiaryEntry {
  id: string;
  timestamp: number;
  caretaker: CaretakerId;
  category: 'feed' | 'water' | 'bath' | 'brush' | 'sleep' | 'wake' | 'vet' | 'milestone';
  textTh: string;
}

export interface TuayfuState {
  version: number;
  name: string;
  adoptedAt: number;
  startingAgeDays: number;
  lastUpdatedAt: number;
  lastDailyHealthRollDate: string;
  caretaker: CaretakerId;

  // Realistic real-time physiological meters (0-100)
  fullness: number;
  hydration: number;
  cleanliness: number;
  energy: number;

  // Care timestamps & daily tracking
  lastFedAt: number;
  lastWaterAt: number;
  lastBathedAt: number;
  lastBrushedAt: number;
  mealsToday: number;
  mealsDate: string;

  // Sleep tracking
  isSleeping: boolean;
  sleepStartedAt: number | null;

  // Health & veterinary care
  activeIllness: ActiveIllness | null;
  lastRecoveredAt: number | null;
  completedVaccines: string[];
  vetHistory: VetRecord[];

  // Shared diary between Pipi & Bam
  diary: DiaryEntry[];
}

export interface GrowthSnapshot {
  ageDays: number;
  ageMonths: number;
  ageYears: number;
  ageLabelTh: string;
  stage: LifeStageId;
  stageLabelTh: string;
  stageSubtitleTh: string;
  weightKg: number;
  heightCm: number;
  humanAgeYears: number;
  recommendedMealsPerDay: number;
  recommendedSleepHoursPerDay: string;
  /** Visual scaling factor (0.60 at 2.5m -> 1.15 at full adult) */
  visualScale: number;
  /** Proportional maturity 0 (tiny 2.5m puppy) -> 1 (full adult) */
  maturityRatio: number;
  /** Subtle silver-muzzle factor for seniors (7+ years) */
  seniorFactor: number;
}
