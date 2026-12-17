export enum TabType {
  MENU = 'Planowanie Menu',
  ABONAMENT = 'Abonamenty',
  TABLICA = 'Menu TV',
  DANIA = 'Baza Dań',
  WIDOK_DANIA = 'Widok Dania',
  WIDOK_ZUPY = 'Widok Zupy'
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  portion: string; // e.g. "2szt", "100g"
  isVeg: boolean;
  isDaily: boolean; // Served every day in general menu
  isSubDaily: boolean; // Served every day in subscription menu
  dailyOrder?: number;
  subDailyOrder?: number;
  isPopular?: boolean;
}

export interface SubscriptionPlan {
  id: string;
  title: string;
  price: number;
  benefits: string[];
  period: string;
  color: string;
  isActive: boolean;
}

export interface BoardConfig {
  date: string;
  mainDishId: string;
  promoText: string;
  activePromoIds: string[];
}

export interface BoardNotice {
  id: string;
  title: string;
  content: string;
  date: string;
  type: 'event' | 'promo' | 'news';
}

export interface DishGalleryItem {
  id: string;
  title: string;
  image: string;
  description: string;
}

export type MenuCategory = 'Zupy' | 'Dodatki' | 'Dania' | 'Pierogi' | 'Sałatki';
export type SubCategory = 'Zupy' | 'Dania' | 'Dodatki' | 'Pierogi';

export interface DailyMenu {
  [key: string]: string[] | undefined; // category -> array of dish IDs
  novelties?: string[]; // List of dish IDs marked as new for this day
}

export interface FullPlannerState {
  [date: string]: DailyMenu;
}
