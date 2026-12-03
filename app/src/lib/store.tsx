import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Day, Food, Profile } from '@/data/types';

import { STRINGS, type Lang } from './i18n';
import { activityKcal, dayKey, parseLog, type Parsed } from './nutrition';

type State = {
  lang: Lang;
  profile: Profile | null;
  days: Record<string, Day>;
  weights: { d: string; w: number }[];
  xp: number;
  seen: string[];
};

const KEY = 'eatlas.v1';
const EMPTY: State = { lang: 'ru', profile: null, days: {}, weights: [], xp: 0, seen: [] };

type Ctx = State & {
  ready: boolean;
  t: (typeof STRINGS)['ru'];
  name: (o: { ru: string; en: string }) => string;
  setLang: (l: Lang) => void;
  saveProfile: (p: Profile) => void;
  resetProfile: () => void;
  today: Day;
  logText: (text: string) => Parsed & { discovered: number };
  addFood: (food: Food, g: number) => void;
  removeEntry: (kind: 'food' | 'act', index: number) => void;
  discover: (id: string) => void;
  logWeight: (w: number) => void;
  streak: number;
};

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => v && setS({ ...EMPTY, ...JSON.parse(v) }))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const update = useCallback((fn: (prev: State) => State) => {
    setS((prev) => {
      const next = fn(prev);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const k = dayKey();
  const today = s.days[k] ?? { foods: [], acts: [] };

  const logText = useCallback(
    (text: string) => {
      const r = parseLog(text);
      let discovered = 0;
      update((prev) => {
        const day = prev.days[k] ?? { foods: [], acts: [] };
        const seen = [...prev.seen];
        r.foods.forEach(({ food }) => {
          if (!seen.includes(food.id)) { seen.push(food.id); discovered++; }
        });
        const w = prev.profile?.weight ?? 75;
        return {
          ...prev,
          seen,
          xp: prev.xp + 10 * (r.foods.length + r.acts.length) + 5 * discovered,
          days: {
            ...prev.days,
            [k]: {
              foods: [...day.foods, ...r.foods.map(({ food, g }) => ({ id: food.id, g, at: Date.now() }))],
              acts: [...day.acts, ...r.acts.map(({ act, min }) => ({ id: act.id, min, kcal: activityKcal(act, min, w), at: Date.now() }))],
            },
          },
        };
      });
      // the updater runs later, so count new foods from the current state for the reply
      const fresh = new Set(r.foods.filter(({ food }) => !s.seen.includes(food.id)).map(({ food }) => food.id)).size;
      return { ...r, discovered: fresh };
    },
    [k, s.seen, update],
  );

  const value = useMemo<Ctx>(() => {
    let streak = 0;
    for (let o = today.foods.length ? 0 : -1; (s.days[dayKey(o)]?.foods.length ?? 0) > 0; o--) streak++;
    return {
      ...s,
      ready,
      t: STRINGS[s.lang],
      name: (o) => (s.lang === 'ru' ? o.ru : o.en),
      setLang: (lang) => update((p) => ({ ...p, lang })),
      saveProfile: (profile) =>
        update((p) => ({ ...p, profile, weights: p.weights.length ? p.weights : [{ d: dayKey(), w: profile.weight }], xp: p.xp || 50 })),
      resetProfile: () => update((p) => ({ ...p, profile: null })),
      today,
      logText,
      addFood: (food, g) =>
        update((p) => {
          const day = p.days[k] ?? { foods: [], acts: [] };
          return { ...p, xp: p.xp + 10, days: { ...p.days, [k]: { ...day, foods: [...day.foods, { id: food.id, g, at: Date.now() }] } } };
        }),
      removeEntry: (kind, i) =>
        update((p) => {
          const day = p.days[k] ?? { foods: [], acts: [] };
          const next = { foods: [...day.foods], acts: [...day.acts] };
          (kind === 'food' ? next.foods : next.acts).splice(i, 1);
          return { ...p, days: { ...p.days, [k]: next } };
        }),
      discover: (id) => update((p) => (p.seen.includes(id) ? p : { ...p, seen: [...p.seen, id], xp: p.xp + 5 })),
      logWeight: (w) =>
        update((p) => ({
          ...p,
          xp: p.xp + 15,
          weights: [...p.weights.filter((x) => x.d !== k), { d: k, w }],
          profile: p.profile ? { ...p.profile, weight: w } : p.profile,
        })),
      streak,
    };
  }, [s, ready, today, logText, update, k]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const c = useContext(AppContext);
  if (!c) throw new Error('useApp must be used inside AppProvider');
  return c;
}
