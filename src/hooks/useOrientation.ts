import { useEffect, useState } from 'react';

export interface OrientationState {
  isPortrait: boolean;
  isMobileLike: boolean;
  shouldShowRotatePrompt: boolean;
  width: number;
  height: number;
}

function getVisibleViewportSize(): { width: number; height: number } {
  const vv = window.visualViewport;
  if (vv && vv.width > 0 && vv.height > 0 && Math.abs(vv.scale - 1) < 0.05) {
    return {
      width: Math.round(vv.width),
      height: Math.round(vv.height),
    };
  }
  return {
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

function syncAppViewportHeight(height: number) {
  if (typeof document !== 'undefined' && height > 0) {
    document.documentElement.style.setProperty('--app-height', `${height}px`);
  }
}

function measureOrientation(): OrientationState {
  if (typeof window === 'undefined') {
    return {
      isPortrait: false,
      isMobileLike: false,
      shouldShowRotatePrompt: false,
      width: 1280,
      height: 720,
    };
  }

  const { width, height } = getVisibleViewportSize();
  syncAppViewportHeight(height);

  const mqPortrait = window.matchMedia?.('(orientation: portrait)').matches ?? false;
  const isPortrait = height > width || (mqPortrait && height >= width);

  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const smallViewport = Math.min(width, height) <= 600 || width < 768;
  const isMobileLike = coarsePointer || smallViewport;

  // Same landscape gate as the previous Pipi & Bam project:
  // Mobile/narrow portrait devices must rotate to landscape before entering.
  const shouldShowRotatePrompt = isPortrait && isMobileLike;

  return {
    isPortrait,
    isMobileLike,
    shouldShowRotatePrompt,
    width,
    height,
  };
}

export function useOrientation(): OrientationState {
  const [state, setState] = useState<OrientationState>(() => measureOrientation());

  useEffect(() => {
    const update = () => setState(measureOrientation());

    update();
    window.addEventListener('resize', update);

    const vv = window.visualViewport;
    vv?.addEventListener('resize', update);

    const mq = window.matchMedia?.('(orientation: portrait)');
    mq?.addEventListener?.('change', update);

    const timers: number[] = [];
    const handleOrientationDelay = () => {
      window.scrollTo(0, 0);
      update();
      timers.push(window.setTimeout(() => { window.scrollTo(0, 0); update(); }, 180));
      timers.push(window.setTimeout(() => { window.scrollTo(0, 0); update(); }, 420));
    };
    window.addEventListener('orientationchange', handleOrientationDelay);
    window.screen?.orientation?.addEventListener?.('change', handleOrientationDelay);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', handleOrientationDelay);
      window.screen?.orientation?.removeEventListener?.('change', handleOrientationDelay);
      vv?.removeEventListener('resize', update);
      mq?.removeEventListener?.('change', update);
    };
  }, []);

  return state;
}
