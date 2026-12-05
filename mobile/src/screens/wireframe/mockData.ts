// Dữ liệu giả cho wireframe. Throwaway: thay bằng API khi chốt thiết kế.
import type { MealType } from '@bepnhaminh/shared';

export type Dish = {
  id: string;
  name: string;
  taste: string;
  nutrients: string[];
  kcal: number;
  mainIngredients: string[];
  ingredients: { name: string; amountPerPerson: number; unit: string }[];
  steps: string[];
};

export type Tray = { id: string; name: string; region: string; dishIds: string[]; minutes: number };

export const DISHES: Dish[] = [
  {
    id: 'd1',
    name: 'Canh chua cá lóc',
    taste: 'Chua ngọt',
    nutrients: ['Canxi', 'Vitamin C', 'Đạm'],
    kcal: 180,
    mainIngredients: ['Cá lóc', 'Me', 'Cà chua', 'Dọc mùng'],
    ingredients: [
      { name: 'Cá lóc', amountPerPerson: 100, unit: 'g' },
      { name: 'Me', amountPerPerson: 10, unit: 'g' },
      { name: 'Cà chua', amountPerPerson: 0.5, unit: 'quả' },
      { name: 'Dọc mùng', amountPerPerson: 30, unit: 'g' },
    ],
    steps: ['Sơ chế cá', 'Dầm me lấy nước', 'Nấu nước dùng', 'Cho cá và rau, nêm nếm'],
  },
  {
    id: 'd2',
    name: 'Thịt kho trứng',
    taste: 'Mặn ngọt',
    nutrients: ['Đạm', 'Sắt', 'Vitamin B12'],
    kcal: 420,
    mainIngredients: ['Thịt ba chỉ', 'Trứng vịt', 'Nước dừa'],
    ingredients: [
      { name: 'Thịt ba chỉ', amountPerPerson: 120, unit: 'g' },
      { name: 'Trứng vịt', amountPerPerson: 1, unit: 'quả' },
      { name: 'Nước dừa', amountPerPerson: 100, unit: 'ml' },
    ],
    steps: ['Luộc trứng', 'Ướp thịt', 'Kho thịt với nước dừa', 'Cho trứng, kho nhỏ lửa'],
  },
  {
    id: 'd3',
    name: 'Rau muống xào tỏi',
    taste: 'Đậm đà',
    nutrients: ['Chất xơ', 'Vitamin A', 'Sắt'],
    kcal: 90,
    mainIngredients: ['Rau muống', 'Tỏi'],
    ingredients: [
      { name: 'Rau muống', amountPerPerson: 150, unit: 'g' },
      { name: 'Tỏi', amountPerPerson: 1, unit: 'tép' },
    ],
    steps: ['Nhặt rửa rau', 'Phi tỏi', 'Xào lửa lớn'],
  },
  {
    id: 'd4',
    name: 'Đậu hũ sốt cà',
    taste: 'Thanh nhẹ',
    nutrients: ['Đạm thực vật', 'Canxi'],
    kcal: 160,
    mainIngredients: ['Đậu hũ', 'Cà chua', 'Hành lá'],
    ingredients: [
      { name: 'Đậu hũ', amountPerPerson: 1, unit: 'bìa' },
      { name: 'Cà chua', amountPerPerson: 1, unit: 'quả' },
    ],
    steps: ['Chiên đậu', 'Làm sốt cà', 'Rim đậu với sốt'],
  },
];

export const TRAYS: Tray[] = [
  { id: 't1', name: 'Mâm cơm miền Nam', region: 'Miền Nam', dishIds: ['d1', 'd2', 'd3'], minutes: 60 },
  { id: 't2', name: 'Mâm cơm thanh đạm', region: 'Miền Bắc', dishIds: ['d4', 'd3'], minutes: 35 },
];

export const getDish = (id: string) => DISHES.find((d) => d.id === id)!;
export const getTray = (id: string) => TRAYS.find((t) => t.id === id)!;

export const TODAY_PLAN: Record<MealType, string | null> = {
  breakfast: 'Phở bò',
  lunch: 'Mâm cơm miền Nam (3 món)',
  dinner: null,
  snack: 'Sữa chua',
};

export const FAMILY = [
  { name: 'Bố', note: 'Ăn ít dầu mỡ' },
  { name: 'Mẹ', note: '—' },
  { name: 'Bé Na', note: 'Dị ứng tôm' },
];

export const INGREDIENT_FILTERS = ['Thịt', 'Cá', 'Rau', 'Đậu', 'Trứng'];
export const TASTE_FILTERS = ['Chua ngọt', 'Mặn ngọt', 'Cay', 'Thanh nhẹ'];
export const REGION_FILTERS = ['Miền Bắc', 'Miền Trung', 'Miền Nam'];
