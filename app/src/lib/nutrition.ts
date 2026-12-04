import { FOODS } from '@/data/foods';
import type { Activity, Day, Food, Profile } from '@/data/types';

export const FOOD_BY_ID: Record<string, Food> = Object.fromEntries(FOODS.map((f) => [f.id, f]));

export const ACTIVITIES: Activity[] = [
  { id: 'walk', ru: 'Ходьба', en: 'Walking', met: 3.5, aliases: ['ходьб', 'прогулк', 'гулял', 'погулял', 'шаг', 'walk', 'step'] },
  { id: 'run', ru: 'Бег', en: 'Running', met: 9.8, aliases: ['бег', '=бегал', 'пробежк', 'run', 'jog'] },
  { id: 'bike', ru: 'Велосипед', en: 'Cycling', met: 7.5, aliases: ['велосипед', '=вело', 'велик', 'bike', 'cycl'] },
  { id: 'swim', ru: 'Плавание', en: 'Swimming', met: 7, aliases: ['плав', 'бассейн', 'swim'] },
  { id: 'gym', ru: 'Силовая', en: 'Strength', met: 5, aliases: ['=зал', 'силов', 'трениров', 'штанг', 'gym', 'workout', 'weights'] },
  { id: 'yoga', ru: 'Йога', en: 'Yoga', met: 2.5, aliases: ['йог', 'растяжк', 'yoga', 'stretch'] },
];
export const ACT_BY_ID: Record<string, Activity> = Object.fromEntries(ACTIVITIES.map((a) => [a.id, a]));

export const DAILY_VALUE = { vc: 90, k: 4700, fe: 18, ca: 1300, mg: 420, fib: 28 };
export const KCAL_PER_KG = 7700;

/** Mifflin–St Jeor + activity, target from goal and pace, simple macro split. */
export function plan(p: Profile) {
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161);
  const tdee = bmr * p.activity;
  const dir = p.goal === 'lose' ? -1 : p.goal === 'gain' ? 1 : 0;
  const floor = p.sex === 'm' ? 1500 : 1200;
  let target = tdee + dir * p.pace * (KCAL_PER_KG / 7);
  const floored = dir < 0 && target < floor;
  if (floored) target = floor;
  const protein = Math.round(1.6 * Math.min(p.weight, (dir ? p.target : p.weight) + 10));
  const fat = Math.round(0.8 * (dir ? p.target : p.weight));
  const carbs = Math.max(50, Math.round((target - protein * 4 - fat * 9) / 4));
  const weeklyKg = (7 * (target - tdee)) / KCAL_PER_KG;
  const diff = p.target - p.weight;
  const weeks = dir === 0 || Math.abs(diff) < 0.1 ? 0 : Math.sign(weeklyKg) === Math.sign(diff) ? diff / weeklyKg : Infinity;
  const finish = new Date(Date.now() + weeks * 7 * 864e5);
  return { bmr, tdee, target: Math.round(target), floored, floor, protein, fat, carbs, weeklyKg, weeks, finish };
}

export function totals(day: Day | undefined) {
  let kcal = 0, p = 0, f = 0, c = 0, q = 0;
  for (const it of day?.foods ?? []) {
    const x = FOOD_BY_ID[it.id];
    if (!x) continue;
    const m = it.g / 100;
    kcal += x.kcal * m; p += x.p * m; f += x.f * m; c += x.c * m; q += x.score * x.kcal * m;
  }
  const burned = (day?.acts ?? []).reduce((s, a) => s + a.kcal, 0);
  return { kcal, p, f, c, burned, quality: kcal ? q / kcal : 0 };
}

export const activityKcal = (a: Activity, min: number, weight: number) => Math.round(((a.met - 1) * weight * min) / 60);

// ---------- free-text parser: "200 г гречки, 2 яйца, бег 30 мин" ----------
const NUMW: Record<string, number> = {
  один: 1, одна: 1, одно: 1, одну: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, пол: 0.5, половина: 0.5,
  полтора: 1.5, полторы: 1.5, one: 1, two: 2, three: 3, four: 4, five: 5, half: 0.5, a: 1, an: 1,
};

function best<T extends { aliases: string[] }>(list: T[], chunk: string, words: string[]) {
  let hit: T | null = null, len = 0;
  for (const o of list)
    for (const a of o.aliases) {
      const exact = a[0] === '=';
      const ok = exact ? words.includes(a.slice(1)) : a.includes(' ') ? chunk.includes(a) : words.some((w) => w.startsWith(a));
      const L = a.length - (exact ? 1 : 0);
      if (ok && L > len) { hit = o; len = L; }
    }
  return hit;
}

export type Parsed = {
  foods: { food: Food; g: number }[];
  acts: { act: Activity; min: number }[];
  unknown: string[];
};

export function parseLog(text: string): Parsed {
  const out: Parsed = { foods: [], acts: [], unknown: [] };
  const chunks = text
    .toLowerCase()
    .replace(/ё/g, 'е')
    .split(/[,;\n+]+|\s+и\s+|\s+а также\s+|\s+and\s+|\s+with\s+|\s+с\s+|\s+со\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const ch of chunks) {
    const words = ch.match(/[a-zа-я]+|\d+(?:[.,]\d+)?/g) ?? [];
    let n: number | null = null, unit = '';
    words.forEach((w, i) => {
      if (n !== null) return;
      if (/^\d/.test(w)) n = parseFloat(w.replace(',', '.'));
      else if (NUMW[w] !== undefined) n = NUMW[w];
      if (n !== null) unit = words[i + 1] ?? '';
    });
    const act = best(ACTIVITIES, ch, words);
    if (act) {
      let min = 30;
      if (n !== null) {
        if (/^(час|ч$|h$|hour|hr)/.test(unit)) min = n * 60;
        else if (/^(шаг|step)/.test(unit) || n >= 500) min = n / 110;
        else min = n;
      }
      out.acts.push({ act, min: Math.round(min) });
      continue;
    }
    const food = best(FOODS, ch, words);
    if (!food) { out.unknown.push(ch); continue; }
    let g: number;
    const num = n as number | null;
    if (num === null) g = food.portion;
    else if (/^(кг|kg)/.test(unit)) g = num * 1000;
    else if (/^(г|гр|грам|g$|gr|gram)/.test(unit)) g = num;
    else if (/^(мл|ml)/.test(unit)) g = num;
    else if (/^(л|литр|l$|liter|litre)/.test(unit)) g = num * 1000;
    else if (/^(стакан|кружк|чашк|glass|cup|mug)/.test(unit)) g = num * 250;
    else if (/^(ложк|ст$|spoon|tbsp)/.test(unit)) g = num * (/ложк|spoon/.test(food.portionRu + food.portionEn) ? food.portion : 15);
    else g = num >= 20 ? num : num * food.portion;
    out.foods.push({ food, g: Math.max(1, Math.round(g)) });
  }
  return out;
}

export const dayKey = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const level = (xp: number) => {
  const lvl = Math.floor(Math.sqrt(xp / 40)) + 1;
  const lo = 40 * (lvl - 1) ** 2, hi = 40 * lvl ** 2;
  return { lvl, progress: (xp - lo) / (hi - lo) };
};
