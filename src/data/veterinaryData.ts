import type { IllnessId, LifeStageId, MealTypeId } from '../types/tuayfu';

export interface IllnessDefinition {
  id: IllnessId;
  nameTh: string;
  nameEn: string;
  /** Typical symptoms shown gently in UI & Tuayfu's animation */
  symptomsTh: string[];
  /** Friendly vet explanation grounded in real veterinary research */
  vetExplanationTh: string;
  treatmentTh: string;
  homeCareAdviceTh: string;
  researchCitation: string;
  /** Recovery hours after vet visit (gentle rest) */
  recoveryHoursAfterVet: number;
  /** Normal dog temp is 38.0-39.2°C */
  typicalTempC: [number, number];
  /** Eligible life stages */
  stages: LifeStageId[];
  /** Annual baseline incidence weight (VetCompass / Golden Retriever Lifetime Study) */
  baseWeight: number;
}

/**
 * Evidence-based canine morbidity profiles for Golden Retrievers across life stages.
 * Grounded in:
 * - O'Neill et al. (VetCompass, Royal Veterinary College UK) Golden Retriever & Canine Demography/Disorder studies
 * - Morris Animal Foundation: Golden Retriever Lifetime Study
 * - AAHA Canine Life Stage Guidelines (2019/2022)
 */
export const ILLNESS_CATALOG: Record<IllnessId, IllnessDefinition> = {
  'acute-gastroenteritis': {
    id: 'acute-gastroenteritis',
    nameTh: 'ท้องเสียอ่อนๆ / กระเพาะลำไส้ระคายเคือง',
    nameEn: 'Mild Acute Gastroenteritis',
    symptomsTh: [
      'เบื่ออาหารเล็กน้อย เดินช้าลง',
      'ท้องร้องเบาๆ และอยากนอนพักใกล้ๆ',
      'ดื่มน้ำบ่อยขึ้นแต่กินข้าวน้อยลง',
    ],
    vetExplanationTh:
      'ลูกหมาและสุนัขพันธุ์โกลเด้นมักมีกระเพาะที่ค่อนข้างบอบบาง โดยเฉพาะวัย 2–6 เดือน (พบได้บ่อยอันดับต้นๆ ในงานวิจัย VetCompass) อาจเกิดจากการเปลี่ยนอาหารหรือดื่มน้ำไม่สม่ำเสมอครับ',
    treatmentTh: 'ให้เกลือแร่สำหรับสุนัข ยาเคลือบกระเพาะ และโปรไบโอติกช่วยปรับสมดุลลำไส้',
    homeCareAdviceTh:
      'พักท้องด้วยอาหารย่อยง่ายอย่างอกไก่ต้มฟักทอง เติมน้ำสะอาดไว้ใกล้ๆ และให้ถ้วยฟูนอนพักผ่อนเยอะๆ นะครับ',
    researchCitation: 'VetCompass (RVC UK): Acute diarrhoea/gastroenteritis is among the top 3 puppy veterinary presentations.',
    recoveryHoursAfterVet: 6,
    typicalTempC: [38.7, 39.4],
    stages: ['baby-puppy', 'growing-puppy', 'adolescent', 'adult', 'senior'],
    baseWeight: 1.35,
  },
  'otitis-externa': {
    id: 'otitis-externa',
    nameTh: 'ช่องหูชั้นนอกอักเสบเล็กน้อย',
    nameEn: 'Mild Otitis Externa',
    symptomsTh: [
      'เอียงหูหรือสะบัดหัวเบาๆ บ่อยกว่าปกติ',
      'ใบหูตกอุ่นๆ และดูหงอยนิดหน่อย',
      'อยากให้พี่พีกับแบมช่วยลูบเบาๆ',
    ],
    vetExplanationTh:
      'โกลเด้นรีทรีฟเวอร์มีใบหูพับยาว จึงอับชื้นง่ายหลังเล่นหรืออาบน้ำ จากข้อมูล VetCompass พบว่าภาวะหูอักเสบเป็นปัญหาที่พบบ่อยที่สุดอันดับ 1 ในโกลเด้น (~7.7–10% ต่อปี) แต่รักษาหายขาดได้ง่ายถ้าพามาเช็ดหูและหยอดยาครับ',
    treatmentTh: 'ทำความสะอาดช่องหูอย่างอ่อนโยน และหยอดยาลดการอักเสบสำหรับสุนัข',
    homeCareAdviceTh:
      'หลังอาบน้ำทุกครั้งอย่าลืมเป่าขนและเช็ดบริเวณใบหูให้แห้งสนิท รวมถึงแปรงขนเป็นประจำนะครับ',
    researchCitation: 'O’Neill et al., VetCompass UK: Otitis externa is the #1 prevalent non-dental disorder in Golden Retrievers.',
    recoveryHoursAfterVet: 8,
    typicalTempC: [38.5, 39.1],
    stages: ['baby-puppy', 'growing-puppy', 'adolescent', 'adult', 'senior'],
    baseWeight: 1.45,
  },
  'hot-spot': {
    id: 'hot-spot',
    nameTh: 'ผิวหนังอักเสบชื้น (ฮอตสปอต)',
    nameEn: 'Acute Moist Dermatitis (Hot Spot)',
    symptomsTh: [
      'คันบริเวณคอหรือโคนขนจนเลียบ่อย',
      'ขนดูชื้นหรือพันกันเป็นก้อนเล็กๆ',
      'หงุดหงิดเล็กน้อย อยากให้ช่วยเกาเบาๆ',
    ],
    vetExplanationTh:
      'โกลเด้นมีขนสองชั้นหนาแน่น (Double Coat) หากไม่ได้แปรงขนหรือขนอับชื้นนานๆ ผิวหนังจะระคายเคืองเกิดเป็นจุดอักเสบชื้นได้ง่าย (งานวิจัย Golden Retriever Lifetime Study พบว่ากลุ่มโรคผิวหนังพบบ่อยมากในพันธุ์นี้ครับ)',
    treatmentTh: 'ทำความสะอาดผิวหนังด้วยน้ำยาอ่อนโยน ทายาลดการระคายเคือง และเป่าขนให้โปร่งแห้ง',
    homeCareAdviceTh:
      'หมั่นแปรงขนช่วยให้ผิวหนังระบายอากาศได้ดี และเป่าขนชั้นในให้แห้งทุกครั้งหลังอาบน้ำครับ',
    researchCitation: 'Morris Animal Foundation (Golden Retriever Lifetime Study): Dermatological conditions are top annual diagnoses.',
    recoveryHoursAfterVet: 8,
    typicalTempC: [38.4, 39.0],
    stages: ['growing-puppy', 'adolescent', 'adult', 'senior'],
    baseWeight: 1.0,
  },
  'mild-uri': {
    id: 'mild-uri',
    nameTh: 'หวัดสุนัข / จามคัดจมูกเล็กน้อย',
    nameEn: 'Mild Canine Upper Respiratory Irritation',
    symptomsTh: [
      'จามฟุดฟิดเบาๆ มีน้ำมูกใสเล็กน้อย',
      'ง่วงนอนมากกว่าปกติและซุกตัวอุ่นๆ',
      'เล่นน้อยลง อยากนอนกอดผ้าห่ม',
    ],
    vetExplanationTh:
      'ลูกหมาวัย 2–6 เดือนภูมิคุ้มกันยังพัฒนาไม่เต็มที่ หากพักผ่อนน้อยหรืออากาศเปลี่ยนอาจเป็นหวัดอ่อนๆ ได้ การรับวัคซีนตามช่วงวัยจะช่วยลดโอกาสเป็นได้มากเลยครับ',
    treatmentTh: 'ตรวจฟังเสียงปอด ให้วิตามินเสริมภูมิคุ้มกัน และยาลดอาการคัดจมูกสำหรับลูกหมา',
    homeCareAdviceTh:
      'ให้ถ้วยฟูนอนพักในที่อุ่นๆ เติมน้ำสะอาด และหลีกเลี่ยงการอาบน้ำจนกว่าจะหายดีนะครับ',
    researchCitation: 'AAHA Canine Vaccination & Puppy Care Guidelines: Immature maternal-antibody window (8–16 weeks).',
    recoveryHoursAfterVet: 7,
    typicalTempC: [39.1, 39.7],
    stages: ['baby-puppy', 'growing-puppy'],
    baseWeight: 0.9,
  },
  'seasonal-allergy': {
    id: 'seasonal-allergy',
    nameTh: 'ภูมิแพ้ผิวหนังตามฤดูกาล',
    nameEn: 'Mild Seasonal Atopic Dermatitis',
    symptomsTh: [
      'เกาอุ้งเท้าเบาๆ และจามเป็นพักๆ',
      'ผิวชมพูอ่อนๆ จากละอองเกสรในสวน',
      'ยังร่าเริงแต่ดูรำคาญคันนิดหน่อย',
    ],
    vetExplanationTh:
      'สุนัขโกลเด้นโตเต็มวัยมีแนวโน้มแพ้ละอองเกสรหรือฝุ่นตามฤดูกาลได้บ้าง เป็นภาวะที่ไม่รุนแรงและดูแลควบคุมได้ง่ายมากครับ',
    treatmentTh: 'ให้ยาแก้แพ้อ่อนๆ สำหรับสุนัข และแชมพูสูตรปลอบประโลมผิว (Oatmeal)',
    homeCareAdviceTh:
      'เช็ดอุ้งเท้าและแปรงขนหลังวิ่งเล่นในสวน จะช่วยลดละอองฝุ่นได้ดีมากครับ',
    researchCitation: 'VetCompass / Veterinary Dermatology: Golden Retrievers have elevated predisposition to mild seasonal atopy.',
    recoveryHoursAfterVet: 6,
    typicalTempC: [38.3, 38.9],
    stages: ['adolescent', 'adult', 'senior'],
    baseWeight: 0.85,
  },
  'joint-stiffness': {
    id: 'joint-stiffness',
    nameTh: 'ข้อต่อล้าและตึงตามวัย',
    nameEn: 'Mild Age-Related Joint Stiffness',
    symptomsTh: [
      'ลุกขึ้นช้ากว่าปกติเล็กน้อย',
      'ชอบนอนบนเบาะนุ่มๆ มากกว่าวิ่งกระโดด',
      'ขี้อ้อนและอยากอยู่ใกล้พี่พีกับแบม',
    ],
    vetExplanationTh:
      'เมื่อโกลเด้นเข้าสู่วัยผู้ใหญ่ตอนปลายหรือวัยซีเนียร์ (7 ปีขึ้นไป) ข้อต่อจะเริ่มต้องการการดูแลเป็นพิเศษ การคุมน้ำหนักและเสริมกลูโคซามีนจะช่วยให้ถ้วยฟูเดินสบายขึ้นมากครับ',
    treatmentTh: 'นวดประคบอุ่นเบาๆ ตรวจข้อต่อ และให้วิตามินบำรุงข้อต่อสำหรับสุนัข',
    homeCareAdviceTh:
      'จัดเบาะนอนหนานุ่ม หลีกเลี่ยงการกระโดดสูง และควบคุมปริมาณอาหารให้อยู่ในเกณฑ์พอดีครับ',
    researchCitation: 'AAHA Senior Care Guidelines & Golden Retriever Lifetime Study: Osteoarthritis management in senior large breeds.',
    recoveryHoursAfterVet: 8,
    typicalTempC: [38.2, 38.8],
    stages: ['senior'],
    baseWeight: 1.1,
  },
};

export interface VaccineMilestone {
  id: string;
  nameTh: string;
  recommendedAgeDays: number;
  ageLabelTh: string;
  descriptionTh: string;
}

/** Real AAHA / Thai Veterinary Association core puppy vaccination schedule */
export const VACCINE_SCHEDULE: VaccineMilestone[] = [
  {
    id: 'dhpp-1',
    nameTh: 'วัคซีนรวม 5 โรค เข็มที่ 1 (DHPP)',
    recommendedAgeDays: 56, // 8 weeks (received before arriving home at ~10.5 weeks)
    ageLabelTh: 'อายุ 8 สัปดาห์ (2 เดือน)',
    descriptionTh: 'ป้องกันไข้หัดสุนัข ลำไส้อักเสบ ตับอักเสบ — ถ้วยฟูฉีดมาก่อนย้ายมาอยู่บ้านพี่พีกับแบมแล้ว',
  },
  {
    id: 'dhpp-2',
    nameTh: 'วัคซีนรวม 5 โรค เข็มที่ 2 (กระตุ้น)',
    recommendedAgeDays: 84, // 12 weeks
    ageLabelTh: 'อายุ 12 สัปดาห์ (~2 เดือน 3 สัปดาห์)',
    descriptionTh: 'กระตุ้นภูมิคุ้มกันต่อเนื่องตามโปรแกรมลูกหมาวัย 3 เดือน',
  },
  {
    id: 'rabies-dhpp-3',
    nameTh: 'วัคซีนรวมเข็มที่ 3 + พิษสุนัขบ้า',
    recommendedAgeDays: 112, // 16 weeks (~3.7 months)
    ageLabelTh: 'อายุ 16 สัปดาห์ (~4 เดือน)',
    descriptionTh: 'ครบโปรแกรมวัคซีนพื้นฐานลูกหมา พร้อมออกไปเดินเล่นได้อย่างมั่นใจ',
  },
  {
    id: 'annual-1',
    nameTh: 'ตรวจสุขภาพและวัคซีนกระตุ้นประจำปี (1 ขวบ)',
    recommendedAgeDays: 365,
    ageLabelTh: 'อายุ 1 ปี',
    descriptionTh: 'กระตุ้นภูมิคุ้มกันประจำปีและตรวจฟัน-หัวใจสำหรับสุนัขโตเต็มวัย',
  },
];

export interface MealOption {
  id: MealTypeId;
  nameTh: string;
  subtitleTh: string;
  emoji: string;
  fullnessGain: number;
  hydrationGain: number;
  bestForTh: string;
}

export const MEAL_OPTIONS: MealOption[] = [
  {
    id: 'puppy-kibble',
    nameTh: 'อาหารเม็ดสูตรลูกหมา (แช่น้ำอุ่นนิดๆ)',
    subtitleTh: 'โภชนาการครบถ้วนสำหรับโกลเด้นกำลังโต',
    emoji: '🥣',
    fullnessGain: 38,
    hydrationGain: 8,
    bestForTh: 'เหมาะสำหรับมื้อหลักวัย 2–12 เดือน',
  },
  {
    id: 'chicken-pumpkin',
    nameTh: 'อกไก่ต้มฉีกคลุกฟักทองนึ่ง',
    subtitleTh: 'สูตรโฮมเมดไม่ปรุงรส ย่อยง่าย สบายท้อง',
    emoji: '🍗',
    fullnessGain: 34,
    hydrationGain: 14,
    bestForTh: 'อ่อนโยนต่อกระเพาะ เหมาะเวลาอยากเอาใจหรือพักฟื้น',
  },
  {
    id: 'adult-kibble',
    nameTh: 'อาหารเม็ดสูตรโกลเด้นบำรุงขนและข้อต่อ',
    subtitleTh: 'มีโอเมก้า 3 ช่วยให้ขนทองนุ่มเงางาม',
    emoji: '🌾',
    fullnessGain: 42,
    hydrationGain: 4,
    bestForTh: 'เหมาะสำหรับสุนัขวัยรุ่นและโตเต็มวัย',
  },
  {
    id: 'gentle-recovery',
    nameTh: 'ข้าวต้มอ่อนๆ สูตรพักฟื้น',
    subtitleTh: 'นุ่มละมุน เติมพลังเวลาไม่สบายท้อง',
    emoji: '🍲',
    fullnessGain: 28,
    hydrationGain: 22,
    bestForTh: 'แนะนำเวลาถ้วยฟูไม่สบายหรือเบื่ออาหาร',
  },
];

export const RESEARCH_NOTES = [
  {
    title: 'การเติบโตตามเวลาจริง (Gompertz Growth Curve)',
    detail:
      'อ้างอิงเส้นกราฟน้ำหนักสุนัขพันธุ์ Golden Retriever (Hawthorn et al., Journal of Nutrition & WALTHAM Puppy Growth Charts) เริ่มที่ 2 เดือนครึ่ง (~7.6 กก.) เติบโตเร็วช่วง 3–8 เดือน และโตเต็มวัยที่ 15–18 เดือน (~30–32 กก.)',
  },
  {
    title: 'โอกาสเจ็บป่วยตามสถิติสัตวแพทย์ (ไม่ป่วยบ่อยเกินจริง)',
    detail:
      'อ้างอิง VetCompass (Royal Veterinary College UK) และ Golden Retriever Lifetime Study: สุนัขที่ดูแลดีมีโอกาสป่วยเฉลี่ยต่ำมาก (~1–2 ครั้ง/ปี) โดยโรคที่พบบ่อยจริงในโกลเด้นคือ หูอักเสบจากใบหูพับ, ผิวหนังชื้น และท้องเสียอ่อนๆ ในวัยลูกหมา',
  },
  {
    title: 'มื้ออาหาร น้ำ การอาบน้ำ และการนอนตามธรรมชาติ',
    detail:
      'อ้างอิง AAHA Canine Life Stage Guidelines: ลูกหมา 2–4 เดือนกิน 3–4 มื้อ/วัน และนอนถึง 18–20 ชม./วัน, โตเต็มวัยกิน 2 มื้อ/วัน นอน 12–14 ชม./วัน และการอาบน้ำควรทำทุก 2–4 สัปดาห์เพื่อไม่ให้ผิวแห้ง แต่แปรงขนได้บ่อย',
  },
  {
    title: 'การเทียบอายุหมาเป็นอายุคน (Epigenetic Clock)',
    detail:
      'อ้างอิงงานวิจัย Wang et al. (2020, UC San Diego, Cell Systems): สูตรอายุสุนัขเทียบมนุษย์ด้วยนาฬิกาอีพิเจเนติกส์ (16 × ln(อายุสุนัข) + 31) สำหรับวัยโต ซึ่งแม่นยำกว่าสูตร ×7 แบบเดิม',
  },
];
