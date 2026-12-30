import { ILLNESS_CATALOG } from '../data/veterinaryData';
import type { DialogueLine, GrowthSnapshot, TuayfuState } from '../types/tuayfu';

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getPipiDialogue(state: TuayfuState, growth: GrowthSnapshot): DialogueLine[] {
  if (state.activeIllness) {
    const ill = ILLNESS_CATALOG[state.activeIllness.id];
    if (state.activeIllness.vetTreatedAt) {
      return [
        {
          id: `pipi-sick-treated-${Date.now()}`,
          speaker: 'pipi',
          text: `คุณหมอดูแลถ้วยฟูเรียบร้อยแล้วนะแบม เดี๋ยวเราช่วยกันดูแลให้ถ้วยฟูพักผ่อนเยอะๆ นะ 💛`,
          emotion: 'caring',
        },
      ];
    }
    return [
      {
        id: `pipi-sick-1-${Date.now()}`,
        speaker: 'pipi',
        text: `หมูตุ๋น ดูเหมือนถ้วยฟูจะมีอาการ${ill.nameTh}นะ ตัวดูหงอยๆ ลองพาไปหาคุณหมอกันเถอะ`,
        emotion: 'worried',
      },
      {
        id: `pipi-sick-2-${Date.now()}`,
        speaker: 'bam',
        text: `โอเคเลยพี่พี เดี๋ยวเราพาถ้วยฟูไปคลินิกสัตว์ด้วยกันนะ ไม่ต้องกลัวนะลูก`,
        emotion: 'caring',
      },
    ];
  }

  if (state.isSleeping) {
    return [
      {
        id: `pipi-sleep-${Date.now()}`,
        speaker: 'pipi',
        text: 'ชู่วว... ถ้วยฟูกำลังหลับปุ๋ยเลย น่ารักจัง ปล่อยให้น้องนอนพักก่อนนะแบม 🌙',
        emotion: 'romantic',
      },
    ];
  }

  if (state.fullness < 40) {
    return [
      {
        id: `pipi-hungry-${Date.now()}`,
        speaker: 'pipi',
        text: `ถ้วยฟูเดินวนรอบชามข้าวแล้วนะหมูตุ๋น น่าจะเริ่มหิวแล้ว ป้อนข้าวกันเถอะ 🥣`,
        emotion: 'caring',
      },
    ];
  }

  if (state.cleanliness < 40) {
    return [
      {
        id: `pipi-dirty-${Date.now()}`,
        speaker: 'pipi',
        text: 'ขนถ้วยฟูเริ่มมอมแมมนิดหน่อยแล้วนะ เดี๋ยวพี่ช่วยเตรียมน้ำอุ่นพาอาบน้ำด้วยกันไหม 🫧',
        emotion: 'playful',
      },
    ];
  }

  const lines: DialogueLine[][] = [
    [
      {
        id: `pipi-norm-1-${Date.now()}`,
        speaker: 'pipi',
        text: `ตอนนี้ถ้วยฟูอายุ ${growth.ageLabelTh} แล้วนะ หนักประมาณ ${growth.weightKg} กก. โตขึ้นทุกวันเลย ❤️`,
        emotion: 'romantic',
      },
      {
        id: `pipi-norm-2-${Date.now()}`,
        speaker: 'tuayfu',
        text: 'บ๊อกๆ รักรัก! 🐾',
        emotion: 'happy',
      },
    ],
    [
      {
        id: `pipi-norm-3-${Date.now()}`,
        speaker: 'pipi',
        text: 'ดีใจจังที่ได้เลี้ยงถ้วยฟูด้วยกันแบบนี้ มีความสุขทุกวันที่ได้ดูแลลูกด้วยกันนะหมูตุ๋น',
        emotion: 'romantic',
      },
    ],
    [
      {
        id: `pipi-norm-4-${Date.now()}`,
        speaker: 'pipi',
        text: `วัย${growth.stageLabelTh}แบบนี้ต้องนอนวันละ ${growth.recommendedSleepHoursPerDay} เลยนะ คืนนี้อย่าลืมส่งถ้วยฟูเข้านอนด้วยกันนะ`,
        emotion: 'caring',
      },
    ],
  ];

  return pick(lines);
}

export function getBamDialogue(state: TuayfuState, growth: GrowthSnapshot): DialogueLine[] {
  if (state.activeIllness) {
    if (state.activeIllness.vetTreatedAt) {
      return [
        {
          id: `bam-sick-treated-${Date.now()}`,
          speaker: 'bam',
          text: 'ถ้วยฟูเก่งมากเลย ไม่ร้องตอนเจอคุณหมอด้วย นอนพักเยอะๆ นะเดี๋ยวก็หายแล้ว 💛',
          emotion: 'caring',
        },
      ];
    }
    return [
      {
        id: `bam-sick-${Date.now()}`,
        speaker: 'bam',
        text: 'พี่พี ถ้วยฟูดูซึมๆ อะ แบมเป็นห่วงจัง รีบพาไปตรวจที่โรงพยาบาลสัตว์กันนะ 🥺',
        emotion: 'worried',
      },
    ];
  }

  if (state.isSleeping) {
    return [
      {
        id: `bam-sleep-${Date.now()}`,
        speaker: 'bam',
        text: 'ฝันดีนะถ้วยฟู หลับปุ๋ยเลยตัวเล็กของแม่ 🌙✨',
        emotion: 'romantic',
      },
    ];
  }

  if (state.hydration < 40) {
    return [
      {
        id: `bam-water-${Date.now()}`,
        speaker: 'bam',
        text: 'ชามน้ำถ้วยฟูใกล้หมดแล้วนะพี่พี เติมน้ำเย็นๆ สะอาดๆ ให้ถ้วยฟูกันเถอะ 💧',
        emotion: 'caring',
      },
    ];
  }

  const lines: DialogueLine[][] = [
    [
      {
        id: `bam-norm-1-${Date.now()}`,
        speaker: 'bam',
        text: 'เย้เย้ ถ้วยฟูตัวฟูขึ้นอีกนิดแล้วนะ ดูหางกระดิกดุ๊กดิ๊กสิ น่ารักที่สุดเลย 🐶💛',
        emotion: 'excited',
      },
      {
        id: `bam-norm-2-${Date.now()}`,
        speaker: 'tuayfu',
        text: 'เขินเขิน จุ้บจุ้บ 💛',
        emotion: 'shy',
      },
    ],
    [
      {
        id: `bam-norm-3-${Date.now()}`,
        speaker: 'bam',
        text: `วันนี้ถ้วยฟูกินข้าวไป ${state.mealsToday} มื้อแล้วนะ วัยนี้ควรกินวันละ ${growth.recommendedMealsPerDay} มื้อกำลังดีเลย`,
        emotion: 'happy',
      },
    ],
    [
      {
        id: `bam-norm-4-${Date.now()}`,
        speaker: 'bam',
        text: 'อยู่ดูแลถ้วยฟูไปด้วยกันทุกวันแบบนี้เลยนะพี่พี รักทั้งพี่พีทั้งถ้วยฟูเลย ❤️',
        emotion: 'romantic',
      },
    ],
  ];

  return pick(lines);
}

export function getTuayfuDialogue(state: TuayfuState): DialogueLine[] {
  if (state.activeIllness) {
    return [
      {
        id: `tuayfu-sick-${Date.now()}`,
        speaker: 'tuayfu',
        text: state.activeIllness.vetTreatedAt
          ? 'หงิง... ขอกอดหน่อยนะ เดี๋ยวถ้วยฟูนอนพักก็หายแล้ว 💛'
          : 'หงิงๆ... วันนี้ถ้วยฟูไม่ค่อยสบายตัวเลย พาไปหาคุณหมอหน่อยนะ 🥺',
        emotion: 'worried',
      },
    ];
  }

  if (state.isSleeping) {
    return [
      {
        id: `tuayfu-sleep-${Date.now()}`,
        speaker: 'tuayfu',
        text: 'คร่อกฟี้... งั่มงั่มในฝัน... 💤',
        emotion: 'sleepy',
      },
    ];
  }

  if (state.fullness < 38) {
    return [
      {
        id: `tuayfu-hungry-${Date.now()}`,
        speaker: 'tuayfu',
        text: 'งั่มงั่ม... ท้องร้องจ๊อกๆ แล้ว ป้อนข้าวถ้วยฟูหน่อยนะ 🥣',
        emotion: 'playful',
      },
    ];
  }

  if (state.hydration < 38) {
    return [
      {
        id: `tuayfu-thirsty-${Date.now()}`,
        speaker: 'tuayfu',
        text: 'แฮ่กๆ ขอน้ำเย็นๆ หน่อยนะพี่พีกับแบม 💧',
        emotion: 'playful',
      },
    ];
  }

  if (state.energy < 35) {
    return [
      {
        id: `tuayfu-tired-${Date.now()}`,
        speaker: 'tuayfu',
        text: 'หาววว... ตาจะปิดแล้ว ส่งถ้วยฟูเข้านอนหน่อยนะ 🌙',
        emotion: 'sleepy',
      },
    ];
  }

  const cuteWords: Array<{ text: string; emotion: DialogueLine['emotion'] }> = [
    { text: 'รักรัก! หางกระดิกดุ๊กดิ๊ก 💛', emotion: 'romantic' },
    { text: 'เขินเขิน ลูบหัวอีกสิ 🐾', emotion: 'shy' },
    { text: 'จุ้บจุ้บ พี่พีกับแบม! ❤️', emotion: 'romantic' },
    { text: 'งั่มงั่ม วันนี้อากาศดีจัง ☀️', emotion: 'playful' },
  ];
  const chosen = pick(cuteWords);
  return [
    {
      id: `tuayfu-happy-${Date.now()}`,
      speaker: 'tuayfu',
      text: chosen.text,
      emotion: chosen.emotion,
    },
  ];
}
