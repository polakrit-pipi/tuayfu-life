import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getBamDialogue,
  getPipiDialogue,
  getTuayfuDialogue,
} from '../data/dialogueBank';
import {
  ILLNESS_CATALOG,
  MEAL_OPTIONS,
  VACCINE_SCHEDULE,
} from '../data/veterinaryData';
import {
  computeGrowthSnapshot,
  MS_PER_DAY,
} from '../engine/growthEngine';
import {
  advanceSimulation,
  appendDiary,
  caretakerDisplayTh,
  clamp,
  createInitialTuayfuState,
  getLocalDateKey,
} from '../engine/simulationEngine';
import {
  decodeShareCode,
  encodeShareCode,
  loadDeviceCaretaker,
  loadTuayfuState,
  saveDeviceCaretaker,
  saveTuayfuState,
} from '../engine/storage';
import {
  fetchRemoteHome,
  getActiveHomeCode,
  isSupabaseConfigured,
  pushRemoteHome,
  setActiveHomeCode,
  subscribeToRemoteHome,
  type SyncStatus,
} from '../engine/supabaseSync';
import type {
  CaretakerId,
  DialogueLine,
  MealTypeId,
  SceneId,
  TuayfuActivity,
  TuayfuState,
} from '../types/tuayfu';

export function useTuayfuLife() {
  const [state, setState] = useState<TuayfuState>(() => loadTuayfuState());
  const [now, setNow] = useState<number>(() => Date.now());
  const [scene, setScene] = useState<SceneId>(() =>
    loadTuayfuState().isSleeping ? 'bedroom' : 'garden'
  );
  const [activity, setActivity] = useState<TuayfuActivity>(() =>
    loadTuayfuState().isSleeping ? 'sleeping' : 'idle'
  );
  const [previewAgeDays, setPreviewAgeDays] = useState<number | null>(null);
  const [dialogueQueue, setDialogueQueue] = useState<DialogueLine[]>([]);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [bowlFilled, setBowlFilled] = useState(false);

  // Supabase cloud sync state
  const supabaseEnabled = isSupabaseConfigured();
  const [homeCode, setHomeCodeState] = useState<string>(() => getActiveHomeCode());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    supabaseEnabled ? 'connecting' : 'offline'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const revisionRef = useRef<number>(1);
  const stateRef = useRef<TuayfuState>(state);
  stateRef.current = state;

  const activityTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3500);
  }, []);

  const speak = useCallback((lines: DialogueLine[]) => {
    setDialogueQueue(lines);
    setDialogueIndex(0);
  }, []);

  const advanceDialogue = useCallback(() => {
    setDialogueIndex((idx) => {
      if (idx + 1 < dialogueQueue.length) {
        return idx + 1;
      }
      setDialogueQueue([]);
      return 0;
    });
  }, [dialogueQueue.length]);

  const closeDialogue = useCallback(() => {
    setDialogueQueue([]);
    setDialogueIndex(0);
  }, []);

  const activeDialogue = dialogueQueue[dialogueIndex] ?? null;

  // Push meaningful care updates to Supabase immediately
  const pushStateToCloud = useCallback(
    async (nextState: TuayfuState, updatedBy: CaretakerId) => {
      if (!isSupabaseConfigured()) return;
      setSyncStatus('syncing');
      const nextRev = revisionRef.current + 1;
      revisionRef.current = nextRev;

      const res = await pushRemoteHome({
        homeCode,
        state: nextState,
        updatedBy,
        nextRevision: nextRev,
      });

      if (res.ok) {
        setSyncStatus('connected');
        setSyncError(null);
        setLastSyncedAt(Date.now());
      } else {
        setSyncStatus('error');
        setSyncError(res.error ?? 'ซิงค์ไม่สำเร็จ');
      }
    },
    [homeCode]
  );

  // Helper to commit a care mutation locally + push to Supabase immediately
  const commitCareUpdate = useCallback(
    (updater: (prev: TuayfuState) => TuayfuState) => {
      setState((prev) => {
        const next = updater(prev);
        saveTuayfuState(next);
        void pushStateToCloud(next, next.caretaker);
        return next;
      });
    },
    [pushStateToCloud]
  );

  // Pull latest state from Supabase (on mount, tab focus, or manual refresh)
  const syncFromCloud = useCallback(
    async (silent = true) => {
      if (!isSupabaseConfigured()) {
        setSyncStatus('offline');
        return;
      }
      setSyncStatus('syncing');
      const { record, error } = await fetchRemoteHome(homeCode);
      if (error) {
        setSyncStatus('error');
        setSyncError(error);
        if (!silent) showToast('เชื่อมต่อ Supabase ไม่สำเร็จ ลองตรวจการตั้งค่านะ');
        return;
      }

      const localCaretaker = loadDeviceCaretaker();

      if (record) {
        revisionRef.current = Math.max(revisionRef.current, record.revision || 1);
        const merged: TuayfuState = {
          ...record.state,
          caretaker: localCaretaker,
        };
        setState(merged);
        saveTuayfuState(merged);
        setScene((curr) =>
          merged.isSleeping && curr === 'garden' ? 'bedroom' : curr
        );
        setSyncStatus('connected');
        setSyncError(null);
        setLastSyncedAt(Date.now());
        if (!silent) showToast('ซิงค์บ้านถ้วยฟูเรียบร้อยแล้ว ☁️');
      } else {
        // First time this home_code is used: upload our initial Tuayfu state!
        const seedState = stateRef.current;
        const res = await pushRemoteHome({
          homeCode,
          state: seedState,
          updatedBy: localCaretaker,
          nextRevision: 1,
        });
        if (res.ok) {
          revisionRef.current = 1;
          setSyncStatus('connected');
          setSyncError(null);
          setLastSyncedAt(Date.now());
          if (!silent) showToast('สร้างบ้านถ้วยฟูบนคลาวด์เรียบร้อย 🏡☁️');
        } else {
          setSyncStatus('error');
          setSyncError(res.error ?? 'สร้างข้อมูลบนคลาวด์ไม่สำเร็จ');
        }
      }
    },
    [homeCode, showToast]
  );

  // Initial cloud sync + Supabase Realtime subscription
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setSyncStatus('offline');
      return;
    }

    void syncFromCloud(true);

    const unsubscribe = subscribeToRemoteHome(
      homeCode,
      (remoteRecord) => {
        // Ignore stale revisions
        if (remoteRecord.revision && remoteRecord.revision < revisionRef.current) {
          return;
        }
        revisionRef.current = Math.max(
          revisionRef.current,
          remoteRecord.revision || 1
        );

        const localCaretaker = loadDeviceCaretaker();
        const merged: TuayfuState = {
          ...remoteRecord.state,
          caretaker: localCaretaker,
        };
        setState(merged);
        saveTuayfuState(merged);
        setLastSyncedAt(Date.now());

        const partnerLabel =
          remoteRecord.updated_by === 'pipi'
            ? '💙 พี่พี'
            : remoteRecord.updated_by === 'bam'
              ? '🌸 แบม'
              : '❤️ บ้านถ้วยฟู';
        const latestDiary = merged.diary[0]?.textTh;
        showToast(
          latestDiary
            ? `${partnerLabel}อัปเดต: ${latestDiary}`
            : `${partnerLabel}เพิ่งดูแลถ้วยฟูเมื่อกี้!`
        );
      },
      (status) => {
        setSyncStatus(status);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [homeCode, syncFromCloud, showToast]);

  // Real-time simulation heartbeat every 30 seconds + re-sync on phone app focus
  useEffect(() => {
    const tickLocal = () => {
      const t = Date.now();
      setNow(t);
      setState((prev) => {
        const next = advanceSimulation(prev, t);
        if (next !== prev) {
          saveTuayfuState(next);
          // Push to cloud if a daily milestone happened (e.g. recovered or new daily roll)
          if (
            next.lastDailyHealthRollDate !== prev.lastDailyHealthRollDate ||
            Boolean(next.activeIllness) !== Boolean(prev.activeIllness)
          ) {
            void pushStateToCloud(next, next.caretaker);
          }
        }
        return next;
      });
    };

    const interval = window.setInterval(tickLocal, 30_000);
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        tickLocal();
        if (isSupabaseConfigured()) {
          void syncFromCloud(true);
        }
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [pushStateToCloud, syncFromCloud]);

  // Persist locally whenever state changes
  useEffect(() => {
    saveTuayfuState(state);
  }, [state]);

  // Keep activity aligned with sleep state when idle
  useEffect(() => {
    if (state.isSleeping) {
      setActivity('sleeping');
    } else if (activity === 'sleeping') {
      setActivity('idle');
    }
  }, [state.isSleeping, activity]);

  const growth = useMemo(
    () =>
      computeGrowthSnapshot(
        state.adoptedAt,
        state.startingAgeDays,
        now,
        previewAgeDays
      ),
    [state.adoptedAt, state.startingAgeDays, now, previewAgeDays]
  );

  const realGrowth = useMemo(
    () => computeGrowthSnapshot(state.adoptedAt, state.startingAgeDays, now, null),
    [state.adoptedAt, state.startingAgeDays, now]
  );

  const setTemporaryActivity = useCallback(
    (nextAct: TuayfuActivity, durationMs: number) => {
      if (activityTimerRef.current) window.clearTimeout(activityTimerRef.current);
      setActivity(nextAct);
      activityTimerRef.current = window.setTimeout(() => {
        setActivity((curr) => (curr === nextAct ? 'idle' : curr));
      }, durationMs);
    },
    []
  );

  // Per-device caretaker switcher (does NOT overwrite partner's phone!)
  const setCaretaker = useCallback((caretaker: CaretakerId) => {
    saveDeviceCaretaker(caretaker);
    setState((prev) => ({ ...prev, caretaker }));
  }, []);

  const changeHomeCode = useCallback(
    (newCode: string): boolean => {
      const cleaned = newCode.trim();
      if (cleaned.length < 6) {
        showToast('รหัสบ้านต้องยาวอย่างน้อย 6 ตัวอักษรนะ');
        return false;
      }
      const saved = setActiveHomeCode(cleaned);
      revisionRef.current = 1;
      setHomeCodeState(saved);
      showToast(`สลับมาใช้รหัสบ้าน "${saved}" แล้ว 🏡`);
      return true;
    },
    [showToast]
  );

  // ---- CARE ACTIONS ----

  const feedTuayfu = useCallback(
    (mealId: MealTypeId) => {
      const meal = MEAL_OPTIONS.find((m) => m.id === mealId) ?? MEAL_OPTIONS[0];
      const t = Date.now();

      if (state.isSleeping) {
        speak([
          {
            id: `feed-sleep-${t}`,
            speaker: 'pipi',
            text: 'ถ้วยฟูกำลังหลับอยู่เลย รอปลุกน้องก่อนค่อยป้อนข้าวนะ 🌙',
            emotion: 'caring',
          },
        ]);
        return;
      }

      if (state.fullness >= 93) {
        speak([
          {
            id: `feed-full-${t}`,
            speaker: 'bam',
            text: 'พุงถ้วยฟูกำลังอิ่มตึงเลย รออีกสักพักค่อยป้อนมื้อถัดไปนะ เดี๋ยวน้องแน่นท้อง 🥣',
            emotion: 'caring',
          },
        ]);
        return;
      }

      setScene('garden');
      setBowlFilled(true);
      window.setTimeout(() => setBowlFilled(false), 3800);
      setTemporaryActivity('eating', 3800);

      const who = caretakerDisplayTh(state.caretaker);
      const todayKey = getLocalDateKey(t);

      commitCareUpdate((prev) => ({
        ...prev,
        fullness: clamp(prev.fullness + meal.fullnessGain),
        hydration: clamp(prev.hydration + meal.hydrationGain),
        lastFedAt: t,
        mealsToday: prev.mealsDate === todayKey ? prev.mealsToday + 1 : 1,
        mealsDate: todayKey,
        lastUpdatedAt: t,
        diary: appendDiary(prev.diary, {
          timestamp: t,
          caretaker: prev.caretaker,
          category: 'feed',
          textTh: `${who}ป้อน${meal.nameTh}ให้ถ้วยฟู ${meal.emoji}`,
        }),
      }));

      speak([
        {
          id: `feed-tuayfu-${t}`,
          speaker: 'tuayfu',
          text:
            state.activeIllness && mealId === 'gentle-recovery'
              ? 'งั่มๆ อุ่นท้องจังเลย ขอบคุณนะพี่พีกับแบม 💛'
              : 'งั่มงั่ม! อร่อยที่สุดเลย หางกระดิกดุ๊กดิ๊ก 🥣✨',
          emotion: 'happy',
        },
      ]);
      showToast(`ป้อน${meal.nameTh}เรียบร้อยแล้ว`);
    },
    [state.isSleeping, state.fullness, state.caretaker, state.activeIllness, setTemporaryActivity, commitCareUpdate, speak, showToast]
  );

  const giveWater = useCallback(() => {
    const t = Date.now();
    if (state.isSleeping) {
      speak([
        {
          id: `water-sleep-${t}`,
          speaker: 'bam',
          text: 'ถ้วยฟูหลับอยู่ เดี๋ยววางชามน้ำสะอาดไว้ข้างๆ ตื่นมาจะได้ดื่มนะ 💧',
          emotion: 'caring',
        },
      ]);
      commitCareUpdate((prev) => ({
        ...prev,
        hydration: clamp(prev.hydration + 32),
        lastWaterAt: t,
        lastUpdatedAt: t,
      }));
      return;
    }

    setScene('garden');
    setTemporaryActivity('drinking', 3200);
    const who = caretakerDisplayTh(state.caretaker);

    commitCareUpdate((prev) => ({
      ...prev,
      hydration: clamp(prev.hydration + 42),
      lastWaterAt: t,
      lastUpdatedAt: t,
      diary: appendDiary(prev.diary, {
        timestamp: t,
        caretaker: prev.caretaker,
        category: 'water',
        textTh: `${who}เติมน้ำสะอาดเย็นๆ ให้ถ้วยฟู 💧`,
      }),
    }));

    speak([
      {
        id: `water-tuayfu-${t}`,
        speaker: 'tuayfu',
        text: 'แผล็บๆ ชื่นใจจังเลย ขอบคุณนะ 💧💛',
        emotion: 'happy',
      },
    ]);
    showToast('เติมน้ำสะอาดให้ถ้วยฟูแล้ว 💧');
  }, [state.isSleeping, state.caretaker, setTemporaryActivity, commitCareUpdate, speak, showToast]);

  const completeBath = useCallback(() => {
    const t = Date.now();
    const who = caretakerDisplayTh(state.caretaker);

    commitCareUpdate((prev) => ({
      ...prev,
      cleanliness: 100,
      lastBathedAt: t,
      lastBrushedAt: t,
      lastUpdatedAt: t,
      diary: appendDiary(prev.diary, {
        timestamp: t,
        caretaker: prev.caretaker,
        category: 'bath',
        textTh: `${who}พาถ้วยฟูอาบน้ำอุ่นและเป่าขนกับใบหูจนแห้งหอมฟู 🫧`,
      }),
    }));

    setTemporaryActivity('drying', 2600);
    speak([
      {
        id: `bath-done-${t}`,
        speaker: 'tuayfu',
        text: 'ตัวหอมฟุ้ง ขนฟูเป็นก้อนเมฆเลย! เป่าหูแห้งสบายมาก 🫧✨',
        emotion: 'excited',
      },
    ]);
    showToast('อาบน้ำและเป่าขนให้ถ้วยฟูเสร็จเรียบร้อย!');
  }, [state.caretaker, commitCareUpdate, setTemporaryActivity, speak, showToast]);

  const brushCoat = useCallback(() => {
    const t = Date.now();
    const who = caretakerDisplayTh(state.caretaker);
    setTemporaryActivity('brushing', 2800);

    commitCareUpdate((prev) => ({
      ...prev,
      cleanliness: clamp(prev.cleanliness + 18),
      lastBrushedAt: t,
      lastUpdatedAt: t,
      diary: appendDiary(prev.diary, {
        timestamp: t,
        caretaker: prev.caretaker,
        category: 'brush',
        textTh: `${who}ช่วยแปรงขนสีทองให้ถ้วยฟู ขนนุ่มไม่พันกัน 🪮`,
      }),
    }));

    speak([
      {
        id: `brush-done-${t}`,
        speaker: 'tuayfu',
        text: 'สบายตัวจังเลย เขินเขิน 💛',
        emotion: 'shy',
      },
    ]);
    showToast('แปรงขนให้ถ้วยฟูนุ่มฟูแล้ว');
  }, [state.caretaker, setTemporaryActivity, commitCareUpdate, speak, showToast]);

  const tuckIntoBed = useCallback(() => {
    const t = Date.now();
    const who = caretakerDisplayTh(state.caretaker);
    setScene('bedroom');
    setActivity('sleeping');

    commitCareUpdate((prev) => ({
      ...prev,
      isSleeping: true,
      sleepStartedAt: t,
      lastUpdatedAt: t,
      diary: appendDiary(prev.diary, {
        timestamp: t,
        caretaker: prev.caretaker,
        category: 'sleep',
        textTh: `${who}ห่มผ้าส่งถ้วยฟูเข้านอน ฝันดีนะตัวเล็ก 🌙`,
      }),
    }));

    speak([
      {
        id: `bed-1-${t}`,
        speaker: state.caretaker === 'bam' ? 'bam' : 'pipi',
        text: 'ห่มผ้าให้แล้วนะถ้วยฟู หลับฝันดีนะลูก เดี๋ยวพรุ่งนี้เล่นกันใหม่ 🌙❤️',
        emotion: 'romantic',
      },
      {
        id: `bed-2-${t}`,
        speaker: 'tuayfu',
        text: 'หาววว... รักรักพี่พีกับแบม... 💤',
        emotion: 'sleepy',
      },
    ]);
    showToast('ส่งถ้วยฟูเข้านอนแล้ว 🌙');
  }, [state.caretaker, commitCareUpdate, speak, showToast]);

  const wakeTuayfu = useCallback(() => {
    const t = Date.now();
    const who = caretakerDisplayTh(state.caretaker);
    setActivity('happy-pet');
    window.setTimeout(() => setActivity('idle'), 2400);

    commitCareUpdate((prev) => ({
      ...prev,
      isSleeping: false,
      sleepStartedAt: null,
      lastUpdatedAt: t,
      diary: appendDiary(prev.diary, {
        timestamp: t,
        caretaker: prev.caretaker,
        category: 'wake',
        textTh: `${who}ปลุกถ้วยฟูเบาๆ ตื่นมาบิดขี้เกียจสดใส ☀️`,
      }),
    }));

    speak([
      {
        id: `wake-${t}`,
        speaker: 'tuayfu',
        text: 'อรุณสวัสดิ์! บิดขี้เกียจหนึ่งที พร้อมอยู่กับพี่พีกับแบมแล้ว ☀️🐾',
        emotion: 'happy',
      },
    ]);
  }, [state.caretaker, commitCareUpdate, speak]);

  const petTuayfu = useCallback(() => {
    if (state.isSleeping) {
      speak(getTuayfuDialogue(state));
      return;
    }
    setTemporaryActivity('happy-pet', 2400);
    speak(getTuayfuDialogue(state));
  }, [state, setTemporaryActivity, speak]);

  const talkToPipi = useCallback(() => {
    speak(getPipiDialogue(state, growth));
  }, [state, growth, speak]);

  const talkToBam = useCallback(() => {
    speak(getBamDialogue(state, growth));
  }, [state, growth, speak]);

  // ---- VETERINARY HOSPITAL ACTIONS ----

  const treatIllnessAtVet = useCallback(() => {
    if (!state.activeIllness) return;
    const t = Date.now();
    const illDef = ILLNESS_CATALOG[state.activeIllness.id];
    const who = caretakerDisplayTh(state.caretaker);
    const recoverAt = t + illDef.recoveryHoursAfterVet * 60 * 60 * 1000;

    commitCareUpdate((prev) => {
      if (!prev.activeIllness) return prev;
      return {
        ...prev,
        activeIllness: {
          ...prev.activeIllness,
          vetTreatedAt: t,
          recoverAt,
        },
        vetHistory: [
          {
            id: `vet-${t}`,
            date: t,
            type: 'illness',
            titleTh: `รักษาอาการ${illDef.nameTh}`,
            notesTh: illDef.treatmentTh,
            weightKg: realGrowth.weightKg,
            temperatureC: prev.activeIllness.temperatureC,
            caretaker: prev.caretaker,
          },
          ...prev.vetHistory,
        ],
        diary: appendDiary(prev.diary, {
          timestamp: t,
          caretaker: prev.caretaker,
          category: 'vet',
          textTh: `${who}พาถ้วยฟูมาหาคุณหมอ รักษา${illDef.nameTh}เรียบร้อย 🩺`,
        }),
        lastUpdatedAt: t,
      };
    });

    speak([
      {
        id: `vet-treat-1-${t}`,
        speaker: 'vet',
        text: `คุณหมอให้ยาและดูแลเรียบร้อยแล้วนะครับ กลับไปนอนพักผ่อนให้อุ่นๆ อีกไม่กี่ชั่วโมงถ้วยฟูก็จะกลับมาซนเหมือนเดิมครับ 🩺💛`,
        emotion: 'caring',
      },
      {
        id: `vet-treat-2-${t}`,
        speaker: 'tuayfu',
        text: 'ถ้วยฟูเป็นเด็กดีไม่ร้องเลย... ขอกลับไปนอนกอดผ้าห่มนะ 💛',
        emotion: 'shy',
      },
    ]);
    showToast('คุณหมอตรวจและให้ยาถ้วยฟูเรียบร้อยแล้ว 🩺');
  }, [state.activeIllness, state.caretaker, realGrowth.weightKg, commitCareUpdate, speak, showToast]);

  const performWellnessCheckup = useCallback(() => {
    const t = Date.now();
    const who = caretakerDisplayTh(state.caretaker);
    const temp = 38.4;

    commitCareUpdate((prev) => ({
      ...prev,
      vetHistory: [
        {
          id: `checkup-${t}`,
          date: t,
          type: 'checkup',
          titleTh: `ตรวจสุขภาพประจำวัย (${realGrowth.ageLabelTh})`,
          notesTh: `หัวใจเต้นสม่ำเสมอ ฟันและหูสะอาด น้ำหนัก ${realGrowth.weightKg} กก. อยู่ในเกณฑ์มาตรฐานโกลเด้น`,
          weightKg: realGrowth.weightKg,
          temperatureC: temp,
          caretaker: prev.caretaker,
        },
        ...prev.vetHistory,
      ],
      diary: appendDiary(prev.diary, {
        timestamp: t,
        caretaker: prev.caretaker,
        category: 'vet',
        textTh: `${who}พาถ้วยฟูมาตรวจสุขภาพทั่วไป แข็งแรงดีมาก (${realGrowth.weightKg} กก.) 🩺`,
      }),
      lastUpdatedAt: t,
    }));

    speak([
      {
        id: `vet-check-${t}`,
        speaker: 'vet',
        text: `ถ้วยฟูแข็งแรงดีมากเลยครับ! อุณหภูมิ ${temp}°C ปกติดี น้ำหนัก ${realGrowth.weightKg} กก. โตสมวัยโกลเด้นเป๊ะเลย พี่พีกับแบมดูแลดีมากครับ 🌟`,
        emotion: 'happy',
      },
    ]);
    showToast('ตรวจสุขภาพเรียบร้อย ถ้วยฟูแข็งแรงดีมาก!');
  }, [state.caretaker, realGrowth.ageLabelTh, realGrowth.weightKg, commitCareUpdate, speak, showToast]);

  const receiveVaccine = useCallback(
    (vaccineId: string) => {
      const vac = VACCINE_SCHEDULE.find((v) => v.id === vaccineId);
      if (!vac || state.completedVaccines.includes(vaccineId)) return;
      const t = Date.now();
      const who = caretakerDisplayTh(state.caretaker);

      commitCareUpdate((prev) => ({
        ...prev,
        completedVaccines: [...prev.completedVaccines, vaccineId],
        vetHistory: [
          {
            id: `vac-${t}`,
            date: t,
            type: 'vaccine',
            titleTh: vac.nameTh,
            notesTh: vac.descriptionTh,
            weightKg: realGrowth.weightKg,
            temperatureC: 38.5,
            caretaker: prev.caretaker,
          },
          ...prev.vetHistory,
        ],
        diary: appendDiary(prev.diary, {
          timestamp: t,
          caretaker: prev.caretaker,
          category: 'vet',
          textTh: `${who}พาถ้วยฟูมารับ${vac.nameTh} ฉีดเสร็จไม่ร้องเลย 💉`,
        }),
        lastUpdatedAt: t,
      }));

      speak([
        {
          id: `vet-vac-${t}`,
          speaker: 'vet',
          text: `ฉีด${vac.nameTh}เรียบร้อยครับ! วันนี้อาจจะง่วงนิดหน่อย ให้ถ้วยฟูนอนพักและงดอาบน้ำสัก 3–5 วันนะครับ 💉💛`,
          emotion: 'caring',
        },
      ]);
      showToast(`บันทึกการรับ${vac.nameTh}เรียบร้อย!`);
    },
    [state.completedVaccines, state.caretaker, realGrowth.weightKg, commitCareUpdate, speak, showToast]
  );

  // ---- SYNC / SHARE / SETTINGS ----

  const getShareCode = useCallback(() => encodeShareCode(state), [state]);

  const importShareCode = useCallback(
    (code: string): boolean => {
      const decoded = decodeShareCode(code);
      if (!decoded) {
        showToast('โค้ดบันทึกไม่ถูกต้อง ลองคัดลอกใหม่อีกครั้งนะ');
        return false;
      }
      setState(decoded);
      saveTuayfuState(decoded);
      void pushStateToCloud(decoded, decoded.caretaker);
      showToast('อัปเดตข้อมูลบ้านถ้วยฟูเรียบร้อยแล้ว 💛');
      return true;
    },
    [pushStateToCloud, showToast]
  );

  const resetAdoptionToday = useCallback(() => {
    const fresh: TuayfuState = {
      ...createInitialTuayfuState(Date.now()),
      caretaker: loadDeviceCaretaker(),
    };
    setState(fresh);
    saveTuayfuState(fresh);
    void pushStateToCloud(fresh, fresh.caretaker);
    setPreviewAgeDays(null);
    setScene('garden');
    setActivity('idle');
    showToast('เริ่มบันทึกวันรับเลี้ยงถ้วยฟูวัย 2 เดือนครึ่งใหม่แล้ว');
  }, [pushStateToCloud, showToast]);

  const daysSinceBath = Math.max(0, (now - state.lastBathedAt) / MS_PER_DAY);

  return {
    state,
    growth,
    realGrowth,
    scene,
    setScene,
    activity,
    setActivity,
    bowlFilled,
    previewAgeDays,
    setPreviewAgeDays,
    daysSinceBath,
    activeDialogue,
    dialogueStep: dialogueQueue.length > 1 ? dialogueIndex + 1 : undefined,
    dialogueTotal: dialogueQueue.length > 1 ? dialogueQueue.length : undefined,
    toast,
    supabaseEnabled,
    homeCode,
    syncStatus,
    lastSyncedAt,
    syncError,
    changeHomeCode,
    syncFromCloud,
    setCaretaker,
    feedTuayfu,
    giveWater,
    completeBath,
    brushCoat,
    tuckIntoBed,
    wakeTuayfu,
    petTuayfu,
    talkToPipi,
    talkToBam,
    treatIllnessAtVet,
    performWellnessCheckup,
    receiveVaccine,
    advanceDialogue,
    closeDialogue,
    getShareCode,
    importShareCode,
    resetAdoptionToday,
  };
}
