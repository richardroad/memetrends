export type Category = 'veg' | 'fruit' | 'prot' | 'dairy' | 'leg' | 'grain' | 'nut' | 'fat' | 'junk' | 'drink';

export type Food = {
  id: string;
  ru: string;
  en: string;
  cat: Category | string;
  color: string;
  kcal: number;
  p: number;
  f: number;
  c: number;
  fib: number;
  sug: number;
  vc: number;
  k: number;
  fe: number;
  ca: number;
  mg: number;
  portion: number;
  portionRu: string;
  portionEn: string;
  aliases: string[];
  score: number;
  benefitRu: string;
  benefitEn: string;
  swap?: string;
};

export type Activity = { id: string; ru: string; en: string; met: number; aliases: string[] };

export type Goal = 'lose' | 'keep' | 'gain' | 'energy';
export type Sex = 'm' | 'f';

export type Profile = {
  name: string;
  goal: Goal;
  sex: Sex;
  age: number;
  height: number;
  weight: number;
  target: number;
  activity: number;
  pace: number; // kg per week
};

export type LoggedFood = { id: string; g: number; at: number };
export type LoggedActivity = { id: string; min: number; kcal: number; at: number };
export type Day = { foods: LoggedFood[]; acts: LoggedActivity[] };
