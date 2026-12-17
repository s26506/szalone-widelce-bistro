import React from 'react';
import { DailyMenu, MenuItem } from '../types';

// Wspólne ekrany TV (1920x1080) – używane zarówno do eksportu JPG w "Menu TV",
// jak i do widoku na żywo w zakładkach "Widok Dania" / "Widok Zupy".

interface ScreenProps {
  dayPlan: DailyMenu | undefined;          // plan tablicy na dany dzień
  subDayPlan: DailyMenu | undefined;       // plan abonamentowy na dany dzień
  availableDishes: MenuItem[];
}

const getIds = (plan: DailyMenu | undefined, cat: string): string[] =>
  (plan && Array.isArray(plan[cat]) ? (plan[cat] as string[]) : []);

const isInSub = (subDayPlan: DailyMenu | undefined, cat: string, id: string) =>
  getIds(subDayPlan, cat).includes(id);

// 1. DANIA GŁÓWNE
export const DaniaScreen = React.forwardRef<HTMLDivElement, ScreenProps>(
  ({ dayPlan, subDayPlan, availableDishes }, ref) => {
    const ids = getIds(dayPlan, 'Dania');
    const half = Math.ceil(ids.length / 2);
    const col1 = ids.slice(0, half);
    const col2 = ids.slice(half);

    const totalUnits = ids.reduce((acc, currId) => {
      const i = availableDishes.find(d => d.id === currId);
      if (!i) return acc;
      let u = 1;
      if (i.name.length > 24) u += 0.95;
      if (i.name.length > 48) u += 0.95;
      if (i.name.length > 72) u += 0.95;
      u += 0.2;
      return acc + u;
    }, 0);

    const colUnits = totalUnits / 2;

    let containerClass = "py-4";
    let nameSize = "text-4xl";
    let metaSize = "text-3xl";
    let priceSize = "text-4xl";

    if (colUnits <= 5.0) {
      containerClass = "py-8"; nameSize = "text-6xl"; metaSize = "text-5xl"; priceSize = "text-6xl";
    } else if (colUnits <= 7.5) {
      containerClass = "py-6"; nameSize = "text-5xl"; metaSize = "text-4xl"; priceSize = "text-5xl";
    } else if (colUnits <= 10.0) {
      containerClass = "py-4"; nameSize = "text-4xl"; metaSize = "text-3xl"; priceSize = "text-4xl";
    } else if (colUnits <= 19.5) {
      containerClass = "py-1"; nameSize = "text-4xl"; metaSize = "text-3xl"; priceSize = "text-4xl";
    } else {
      containerClass = "py-0";
      nameSize = "text-[35px] leading-[39px]";
      metaSize = "text-[30px] leading-[34px]";
      priceSize = "text-[35px] leading-[39px]";
    }

    const renderItem = (id: string) => {
      const item = availableDishes.find(i => i.id === id);
      if (!item) return null;
      const isSub = isInSub(subDayPlan, 'Dania', id);
      const isNew = dayPlan?.novelties?.includes(item.id);
      return (
        <div key={id} className={`border-b border-white flex flex-col justify-center ${containerClass}`}>
          <div className="flex justify-between items-end mb-1 w-full">
            <div className="flex-1 mr-4">
              <span className={`${nameSize} font-bold uppercase tracking-wide leading-tight ${isSub ? 'text-[#F4D03F]' : 'text-white'}`}>
                {item.name}
                {item.isVeg && <span className={`${metaSize} font-bold text-green-500 ml-3`}>WEGE</span>}
                {isNew && <span className={`${metaSize} font-bold text-red-500 ml-3`}>NOWOŚĆ</span>}
              </span>
            </div>
            <span className={`text-right ${priceSize} font-bold whitespace-nowrap mb-1 ${isSub ? 'text-[#F4D03F]' : 'text-white'}`}>
              {item.price.toFixed(2)}zł<span className={`${metaSize} font-normal normal-case opacity-80`}>/{item.portion}</span>
            </span>
          </div>
        </div>
      );
    };

    return (
      <div ref={ref} style={{ width: '1920px', height: '1080px' }} className="bg-black text-white p-12 flex flex-col font-sans relative overflow-hidden">
        <h1 className="text-6xl font-['Playfair_Display'] font-bold mb-4 uppercase tracking-wider text-white border-b-4 border-white pb-4">
          DANIA GŁÓWNE:
        </h1>

        <div className="flex-grow flex gap-12 h-full pb-20">
          <div className="w-1/2 flex flex-col gap-0 border-r border-white/20 pr-12 h-full">
            {col1.map(renderItem)}
          </div>
          <div className="w-1/2 flex flex-col gap-0 relative h-full">
            {col2.map(renderItem)}
          </div>
        </div>

        <div className="absolute bottom-6 right-12 text-right">
          <span className="text-4xl font-extrabold text-[#F4D03F]">ŻÓŁTY - DANIA ABONAMENTOWE</span>
        </div>
      </div>
    );
  }
);
DaniaScreen.displayName = 'DaniaScreen';

// 2. ZUPY I DODATKI (+ PIEROGI)
export const ZupyScreen = React.forwardRef<HTMLDivElement, ScreenProps>(
  ({ dayPlan, subDayPlan, availableDishes }, ref) => {
    const zupyIds = getIds(dayPlan, 'Zupy');
    const dodatkiIds = getIds(dayPlan, 'Dodatki');
    const pierogiIds = getIds(dayPlan, 'Pierogi');

    const renderSmallItem = (id: string, cat: string, sizes: { containerClass: string; nameSize: string; metaSize: string }) => {
      const item = availableDishes.find(i => i.id === id);
      if (!item) return null;
      const isSub = isInSub(subDayPlan, cat, id);
      const isNew = dayPlan?.novelties?.includes(item.id);
      const { containerClass, nameSize, metaSize } = sizes;
      return (
        <div key={id} className={`border-b border-white flex flex-col ${containerClass}`}>
          <div className="flex justify-between items-end mb-1 w-full">
            <div className="flex-1 mr-4">
              <span className={`${nameSize} font-bold uppercase tracking-wide leading-tight ${isSub ? 'text-[#F4D03F]' : 'text-white'}`}>
                {item.name}
                {item.isVeg && <span className={`${metaSize} font-bold text-green-500 ml-3`}>WEGE</span>}
                {isNew && <span className={`${metaSize} font-bold text-red-500 ml-3`}>NOWOŚĆ</span>}
              </span>
            </div>
            <span className={`text-right ${nameSize} font-bold whitespace-nowrap mb-1 ${isSub ? 'text-[#F4D03F]' : 'text-white'}`}>
              {item.price.toFixed(2)}zł<span className={`${metaSize} font-normal normal-case opacity-80`}>/{item.portion}</span>
            </span>
          </div>
        </div>
      );
    };

    // Rozmiary dla Zup
    const zCount = zupyIds.length;
    const zupySizes = { containerClass: "py-4", nameSize: "text-4xl", metaSize: "text-3xl" };
    if (zCount > 8) { zupySizes.containerClass = "py-2"; }
    if (zCount > 12) { zupySizes.containerClass = "py-1"; zupySizes.nameSize = "text-3xl"; zupySizes.metaSize = "text-2xl"; }

    // Rozmiary dla Dodatków + Pierogów
    const dCount = dodatkiIds.length + pierogiIds.length + 3;
    const dodSizes = { containerClass: "py-3", nameSize: "text-5xl", metaSize: "text-4xl" };
    if (dCount > 10) { dodSizes.containerClass = "py-2"; dodSizes.nameSize = "text-4xl"; dodSizes.metaSize = "text-3xl"; }
    if (dCount > 14) { dodSizes.containerClass = "py-[2px]"; dodSizes.nameSize = "text-[32px] leading-[36px]"; dodSizes.metaSize = "text-[28px] leading-[32px]"; }
    if (dCount > 18) { dodSizes.containerClass = "py-0"; dodSizes.nameSize = "text-[26px] leading-[30px]"; dodSizes.metaSize = "text-[22px] leading-[26px]"; }

    return (
      <div ref={ref} style={{ width: '1920px', height: '1080px' }} className="bg-black text-white p-12 flex flex-col font-sans overflow-hidden">
        <div className="flex-grow flex gap-16 h-full">
          {/* ZUPY */}
          <div className="w-1/2 flex flex-col h-full">
            <h1 className="text-6xl font-['Playfair_Display'] font-bold mb-4 uppercase tracking-wider text-white border-b-4 border-white pb-4">
              ZUPY:
            </h1>
            <div className="flex flex-col gap-0">
              {zupyIds.map(id => renderSmallItem(id, 'Zupy', zupySizes))}
            </div>
          </div>

          <div className="w-px bg-white/30 h-full mx-8"></div>

          {/* DODATKI + PIEROGI */}
          <div className="w-1/2 flex flex-col h-full overflow-hidden">
            <h1 className="text-6xl font-['Playfair_Display'] font-bold mb-4 uppercase tracking-wider text-white border-b-4 border-white pb-4">
              DODATKI:
            </h1>
            <div className="flex flex-col gap-0 flex-grow">
              {dodatkiIds.map(id => renderSmallItem(id, 'Dodatki', dodSizes))}

              <h1 className="font-['Playfair_Display'] font-bold mb-4 mt-8 uppercase tracking-wider text-white border-b-4 border-white pb-4 text-6xl">
                PIEROGI:
              </h1>
              {pierogiIds.map(id => renderSmallItem(id, 'Pierogi', dodSizes))}
            </div>

            <div className="absolute bottom-4 right-12 text-right">
              <span className="text-4xl font-extrabold text-[#F4D03F]">ŻÓŁTY - DANIA ABONAMENTOWE</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
ZupyScreen.displayName = 'ZupyScreen';
