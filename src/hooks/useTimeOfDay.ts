import { useEffect, useState } from 'react';

export type DayPhase = 'morning' | 'day' | 'sunset' | 'night';

export interface TimeOfDayInfo {
  hour: number;
  minute: number;
  clockLabel: string;
  phase: DayPhase;
  phaseLabelTh: string;
  skyTop: string;
  skyBottom: string;
  hillColor: string;
  groundColor: string;
  isNight: boolean;
}

function computeTimeInfo(date: Date): TimeOfDayInfo {
  const hour = date.getHours();
  const minute = date.getMinutes();
  const clockLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  if (hour >= 6 && hour < 10) {
    return {
      hour,
      minute,
      clockLabel,
      phase: 'morning',
      phaseLabelTh: 'ยามเช้าสดใส',
      skyTop: '#DFF1FC',
      skyBottom: '#FFF8EA',
      hillColor: '#E5F4DF',
      groundColor: '#D6EED2',
      isNight: false,
    };
  }
  if (hour >= 10 && hour < 17) {
    return {
      hour,
      minute,
      clockLabel,
      phase: 'day',
      phaseLabelTh: 'กลางวันอบอุ่น',
      skyTop: '#E9F5FC',
      skyBottom: '#FFFDF7',
      hillColor: '#E8F5E3',
      groundColor: '#D8EED5',
      isNight: false,
    };
  }
  if (hour >= 17 && hour < 19) {
    return {
      hour,
      minute,
      clockLabel,
      phase: 'sunset',
      phaseLabelTh: 'ยามเย็นสีพีช',
      skyTop: '#F8D5C4',
      skyBottom: '#FFF3DF',
      hillColor: '#DCE8CE',
      groundColor: '#C9DFC2',
      isNight: false,
    };
  }
  return {
    hour,
    minute,
    clockLabel,
    phase: 'night',
    phaseLabelTh: 'ยามค่ำคืน',
    skyTop: '#2E3B59',
    skyBottom: '#5A678A',
    hillColor: '#3C515C',
    groundColor: '#48665B',
    isNight: true,
  };
}

export function useTimeOfDay(): TimeOfDayInfo {
  const [info, setInfo] = useState<TimeOfDayInfo>(() => computeTimeInfo(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setInfo(computeTimeInfo(new Date()));
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return info;
}
