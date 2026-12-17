import React, { useEffect, useRef, useState } from 'react';
import { FullPlannerState, MenuItem } from '../types';
import { DaniaScreen, ZupyScreen } from './TvScreens';
import { Maximize, X } from 'lucide-react';

interface TvViewProps {
  screen: 'dania' | 'zupy';
  onExit: () => void;
}

const BASE_W = 1920;
const BASE_H = 1080;
const REFRESH_MS = 60_000; // odświeżanie danych co minutę

const getLocalDateString = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Pełnoekranowy widok TV. Renderuje dokładnie ten sam ekran 1920x1080,
 * który jest eksportowany do JPG w zakładce "Menu TV", i skaluje go
 * do rozmiaru ekranu (1:1 na telewizorze Full HD).
 */
const TvView: React.FC<TvViewProps> = ({ screen, onExit }) => {
  const [planner, setPlanner] = useState<FullPlannerState>({});
  const [subPlanner, setSubPlanner] = useState<FullPlannerState>({});
  const [dishes, setDishes] = useState<MenuItem[]>([]);
  const [today, setToday] = useState(getLocalDateString(new Date()));
  const [scale, setScale] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);

  // Pobieranie danych + cykliczne odświeżanie (zmiany z panelu pojawią się same)
  useEffect(() => {
    const load = () => {
      setToday(getLocalDateString(new Date()));
      fetch('/api/board-planner').then(r => r.json()).then(d => setPlanner(d || {})).catch(() => {});
      fetch('/api/subscription-planner').then(r => r.json()).then(d => setSubPlanner(d || {})).catch(() => {});
      fetch('/api/menu').then(r => r.json()).then(d => setDishes(Array.isArray(d) ? d : [])).catch(() => {});
    };
    load();
    const t = window.setInterval(load, REFRESH_MS);
    return () => window.clearInterval(t);
  }, []);

  // Skalowanie 1920x1080 do rozmiaru okna
  useEffect(() => {
    const onResize = () => setScale(Math.min(window.innerWidth / BASE_W, window.innerHeight / BASE_H));
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Ukrywanie przycisków i kursora po 3s bez ruchu myszy
  useEffect(() => {
    const wake = () => {
      setShowControls(true);
      window.clearTimeout(hideTimer.current);
      hideTimer.current = window.setTimeout(() => setShowControls(false), 3000);
    };
    wake();
    window.addEventListener('mousemove', wake);
    window.addEventListener('touchstart', wake);
    return () => {
      window.removeEventListener('mousemove', wake);
      window.removeEventListener('touchstart', wake);
      window.clearTimeout(hideTimer.current);
    };
  }, []);

  // ESC = wyjście z widoku (gdy nie jesteśmy w trybie pełnoekranowym)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) onExit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit]);

  const enterFullscreen = () => {
    rootRef.current?.requestFullscreen?.().catch(() => {});
  };

  const exit = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    onExit();
  };

  const props = { dayPlan: planner[today], subDayPlan: subPlanner[today], availableDishes: dishes };

  return (
    <div
      ref={rootRef}
      onDoubleClick={enterFullscreen}
      className="fixed inset-0 z-[10000] bg-black flex items-center justify-center overflow-hidden"
      style={{ cursor: showControls ? 'default' : 'none' }}
    >
      {/* Kontener o rozmiarze ekranu po przeskalowaniu */}
      <div style={{ width: BASE_W * scale, height: BASE_H * scale, position: 'relative' }}>
        <div
          style={{
            width: BASE_W,
            height: BASE_H,
            position: 'absolute',
            top: 0,
            left: 0,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {screen === 'dania' ? <DaniaScreen {...props} /> : <ZupyScreen {...props} />}
        </div>
      </div>

      {/* Przyciski sterujące (znikają po 3s) */}
      <div
        className={`absolute top-4 right-4 flex gap-2 transition-opacity duration-500 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
        <button
          id="tv-fullscreen-btn"
          onClick={enterFullscreen}
          className="flex items-center gap-2 bg-white/15 hover:bg-white/30 text-white px-4 py-2 rounded-xl backdrop-blur text-sm font-bold"
        >
          <Maximize size={18} /> PEŁNY EKRAN
        </button>
        <button
          id="tv-exit-btn"
          onClick={exit}
          className="flex items-center gap-2 bg-[#C32026]/80 hover:bg-[#C32026] text-white px-4 py-2 rounded-xl backdrop-blur text-sm font-bold"
        >
          <X size={18} /> ZAMKNIJ
        </button>
      </div>
    </div>
  );
};

export default TvView;
