import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInRight, FadeOutLeft } from 'react-native-reanimated';

import { LogoMark } from '@/brand/Logo';
import { C, F, R } from '@/brand/theme';
import { FoodAvatar } from '@/components/FoodAvatar';
import { Icon } from '@/components/Icon';
import { Bar, Button, Press, Screen, Txt, fmt, useCountUp } from '@/components/ui';
import type { Goal, Profile } from '@/data/types';
import { FOOD_BY_ID, plan } from '@/lib/nutrition';
import { useApp } from '@/lib/store';

type Step = 'hello' | 'name' | 'goal' | 'body' | 'target' | 'activity' | 'calc' | 'result';

export default function Onboarding() {
  const { t, lang, setLang, saveProfile, profile: saved } = useApp();
  const [step, setStep] = useState<Step>('hello');
  const [p, setP] = useState<Profile>(
    saved ?? { name: '', goal: 'lose', sex: 'm', age: 30, height: 175, weight: 85, target: 75, activity: 1.375, pace: 0.5 },
  );
  const set = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));

  const flow: Step[] = useMemo(
    () => ['hello', 'name', 'goal', 'body', ...(p.goal === 'lose' || p.goal === 'gain' ? (['target'] as Step[]) : []), 'activity', 'calc', 'result'],
    [p.goal],
  );
  const i = flow.indexOf(step);
  const next = () => setStep(flow[Math.min(flow.length - 1, i + 1)]);
  const back = () => setStep(flow[Math.max(0, i - 1)]);

  useEffect(() => {
    if (step === 'calc') {
      const id = setTimeout(next, 2800);
      return () => clearTimeout(id);
    }
  });

  const finish = () => {
    saveProfile({ ...p, name: p.name.trim() || (lang === 'ru' ? 'Друг' : 'Friend') });
    router.replace('/(tabs)');
  };

  const showChrome = step !== 'hello' && step !== 'calc' && step !== 'result';

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {showChrome && (
          <View style={styles.top}>
            <Press onPress={back} style={styles.round}>
              <Icon name="back" color={C.ink} size={20} />
            </Press>
            <View style={{ flex: 1 }}>
              <Bar value={i / (flow.length - 3)} color={C.accent} height={6} />
            </View>
          </View>
        )}
        <Animated.View key={step} entering={FadeInRight.springify().damping(18)} exiting={FadeOutLeft.duration(160)} style={{ flex: 1 }}>
          {step === 'hello' && (
            <View style={styles.hello}>
              <Press onPress={() => setLang(lang === 'ru' ? 'en' : 'ru')} style={styles.lang}>
                <Txt v="small" color={C.ink}>{t.lang}</Txt>
              </Press>
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <LogoMark size={128} animate />
                <Animated.View entering={FadeInDown.delay(500).springify()}>
                  <Txt v="h1" style={{ textAlign: 'center', marginTop: 28 }}>{t.hello}</Txt>
                  <Txt style={{ textAlign: 'center', color: C.mute, marginTop: 10, maxWidth: 320 }}>{t.helloSub}</Txt>
                </Animated.View>
              </View>
              <Animated.View entering={FadeInDown.delay(800).springify()} style={{ padding: 24 }}>
                <Button title={t.start} onPress={next} />
              </Animated.View>
            </View>
          )}

          {step === 'name' && (
            <Body title={t.askName} footer={<Button title={t.next} onPress={next} disabled={!p.name.trim()} />}>
              <TextInput
                autoFocus
                value={p.name}
                onChangeText={(name) => set({ name })}
                placeholder={t.namePh}
                placeholderTextColor={C.faint}
                onSubmitEditing={() => p.name.trim() && next()}
                style={styles.nameInput}
              />
            </Body>
          )}

          {step === 'goal' && (
            <Body title={t.askGoal}>
              {(['lose', 'keep', 'gain', 'energy'] as Goal[]).map((g, k) => (
                <Option
                  key={g}
                  index={k}
                  title={t[`goal_${g}`]}
                  sub={t[`goal_${g}_d`]}
                  emojiColor={[C.accent, C.leaf, C.protein, C.berry][k]}
                  avatar={['apple', 'avocado', 'chicken', 'banana'][k]}
                  active={p.goal === g}
                  onPress={() => {
                    set({ goal: g, target: g === 'lose' ? Math.round(p.weight * 0.9) : g === 'gain' ? Math.round(p.weight * 1.06) : p.weight });
                    setTimeout(next, 180);
                  }}
                />
              ))}
            </Body>
          )}

          {step === 'body' && (
            <Body title={t.askBody} sub={t.bodySub} footer={<Button title={t.next} onPress={next} />}>
              <View style={styles.seg}>
                {(['m', 'f'] as const).map((s) => (
                  <Press key={s} outer={{ flex: 1 }} onPress={() => set({ sex: s })} style={[styles.segItem, p.sex === s && styles.segOn]}>
                    <Txt style={{ fontFamily: F.semi, color: p.sex === s ? C.bg : C.ink }}>{s === 'm' ? t.male : t.female}</Txt>
                  </Press>
                ))}
              </View>
              <Stepper label={t.age} unit={t.years} value={p.age} step={1} min={14} max={99} onChange={(age) => set({ age })} />
              <Stepper label={t.height} unit={t.cm} value={p.height} step={1} min={120} max={230} onChange={(height) => set({ height })} />
              <Stepper label={t.weight} unit={t.kg} value={p.weight} step={0.5} min={35} max={300} onChange={(weight) => set({ weight })} />
            </Body>
          )}

          {step === 'target' && (
            <Body title={t.askTarget} footer={<Button title={t.next} onPress={next} />}>
              <Stepper label={t.target} unit={t.kg} value={p.target} step={0.5} min={35} max={300} onChange={(target) => set({ target })} big />
              <Txt v="label" style={{ marginTop: 18, marginBottom: 8 }}>{t.pace}</Txt>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {[[0.25, t.pace_soft], [0.5, t.pace_opt], [0.75, t.pace_fast]].map(([v, l]) => (
                  <Press key={String(v)} outer={{ flex: 1 }} onPress={() => set({ pace: v as number })} style={[styles.paceCard, p.pace === v && styles.cardOn]}>
                    <Txt v="num" color={p.pace === v ? C.accentHi : C.ink}>{String(v).replace('.', lang === 'ru' ? ',' : '.')}</Txt>
                    <Txt v="small">{t.perWeek}</Txt>
                    <Txt style={{ fontFamily: F.semi, fontSize: 13, marginTop: 4 }} numberOfLines={1} adjustsFontSizeToFit>{l as string}</Txt>
                  </Press>
                ))}
              </View>
            </Body>
          )}

          {step === 'activity' && (
            <Body title={t.askActivity}>
              {[[1.2, t.act1, t.act1d], [1.375, t.act2, t.act2d], [1.55, t.act3, t.act3d], [1.725, t.act4, t.act4d]].map(([v, ti, d], k) => (
                <Option
                  key={String(v)}
                  index={k}
                  title={ti as string}
                  sub={d as string}
                  emojiColor={[C.faint, C.leaf, C.accentHi, C.accent][k]}
                  dots={k + 1}
                  active={p.activity === v}
                  onPress={() => {
                    set({ activity: v as number });
                    setTimeout(next, 180);
                  }}
                />
              ))}
            </Body>
          )}

          {step === 'calc' && <Calculating />}
          {step === 'result' && <Result p={p} onDone={finish} />}
        </Animated.View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Body({ title, sub, children, footer }: { title: string; sub?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 12, gap: 12 }} keyboardShouldPersistTaps="handled">
        <Txt v="h1" style={{ marginBottom: sub ? 0 : 8 }}>{title}</Txt>
        {sub && <Txt style={{ color: C.mute, marginBottom: 8 }}>{sub}</Txt>}
        {children}
      </ScrollView>
      {footer && <View style={{ padding: 24, paddingTop: 8 }}>{footer}</View>}
    </View>
  );
}

function Option({ title, sub, active, onPress, index, emojiColor, dots, avatar }: { title: string; sub: string; active: boolean; onPress: () => void; index: number; emojiColor: string; dots?: number; avatar?: string }) {
  return (
    <Animated.View entering={FadeInDown.delay(80 + index * 70).springify().damping(16)}>
      <Press onPress={onPress} style={[styles.option, active && styles.cardOn]}>
        {avatar ? <FoodAvatar id={avatar} color={FOOD_BY_ID[avatar]?.color ?? emojiColor} size={52} /> : <View style={[styles.optDot, { backgroundColor: emojiColor }]}>
          {dots ? (
            <View style={{ flexDirection: 'row', gap: 2 }}>
              {Array.from({ length: dots }, (_, k) => <View key={k} style={{ width: 4, height: 10 + k * 3, borderRadius: 2, backgroundColor: C.bg }} />)}
            </View>
          ) : null}
        </View>}
        <View style={{ flex: 1 }}>
          <Txt v="h3">{title}</Txt>
          <Txt v="small">{sub}</Txt>
        </View>
      </Press>
    </Animated.View>
  );
}

function Stepper({ label, unit, value, step, min, max, onChange, big }: { label: string; unit: string; value: number; step: number; min: number; max: number; onChange: (v: number) => void; big?: boolean }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const clamp = (v: number) => Math.max(min, Math.min(max, Math.round(v / step) * step));
  return (
    <View style={[styles.stepper, big && { paddingVertical: 26 }]}>
      <Txt v="label" style={{ width: 70 }}>{label}</Txt>
      <Press onPress={() => onChange(clamp(value - step))} style={styles.round}>
        <Icon name="minus" color={C.ink} size={20} />
      </Press>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 6 }}>
        <TextInput
          value={text}
          keyboardType="decimal-pad"
          onChangeText={setText}
          onEndEditing={() => { const v = parseFloat(text.replace(',', '.')); onChange(isFinite(v) ? clamp(v) : value); }}
          onBlur={() => { const v = parseFloat(text.replace(',', '.')); onChange(isFinite(v) ? clamp(v) : value); }}
          style={[styles.stepNum, big && { fontSize: 44 }]}
        />
        <Txt v="small">{unit}</Txt>
      </View>
      <Press onPress={() => onChange(clamp(value + step))} style={styles.round}>
        <Icon name="plus" color={C.ink} size={20} />
      </Press>
    </View>
  );
}

function Calculating() {
  const { t } = useApp();
  const lines = [t.calc1, t.calc2, t.calc3, t.calc4];
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((x) => Math.min(lines.length - 1, x + 1)), 650);
    return () => clearInterval(id);
  }, [lines.length]);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <LogoMark size={110} spin />
      <View style={{ height: 120, marginTop: 36, alignItems: 'center' }}>
        {lines.slice(0, n + 1).map((l, k) => (
          <Animated.View key={l} entering={FadeInDown.springify()}>
            <Txt style={{ color: k === n ? C.ink : C.faint, fontFamily: k === n ? F.semi : F.body, marginVertical: 3 }}>
              {k < n ? '✓ ' : ''}{l}
            </Txt>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

function Result({ p, onDone }: { p: Profile; onDone: () => void }) {
  const { t, lang } = useApp();
  const r = plan(p);
  const kcal = useCountUp(r.target, 1400);
  const date = isFinite(r.weeks) && r.weeks > 0 ? r.finish.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : null;
  const macros: [string, number, string][] = [[t.protein, r.protein, C.protein], [t.fat, r.fat, C.fat], [t.carbs, r.carbs, C.carb]];
  const totalKcal = r.protein * 4 + r.fat * 9 + r.carbs * 4;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <Animated.View entering={FadeIn.duration(500)}>
          <Txt v="label" color={C.accentHi}>{t.yourPlan}, {p.name.trim()}</Txt>
          <Txt style={{ fontFamily: F.display, fontSize: 68, lineHeight: 76, color: C.ink, letterSpacing: -3 }}>{fmt(kcal)}</Txt>
          <Txt v="label">{t.perDay}</Txt>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.resultCard}>
          {macros.map(([l, g, col], k) => (
            <View key={l} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Txt style={{ fontFamily: F.semi }}>{l}</Txt>
                <Txt v="label" color={C.ink}>{g} {t.g}</Txt>
              </View>
              <Bar value={((k === 1 ? 9 : 4) * g) / totalKcal / 0.6} color={col} delay={500 + k * 150} />
            </View>
          ))}
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(600).springify()} style={[styles.resultCard, { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
          <LogoMark size={46} />
          <View style={{ flex: 1 }}>
            {date ? (
              <>
                <Txt v="small">{t.goalBy} · {p.target} {t.kg}</Txt>
                <Txt v="h3">{date}</Txt>
                <Txt v="small">{Math.ceil(r.weeks)} {t.weeksShort}</Txt>
              </>
            ) : (
              <Txt>{t.keepPlan}</Txt>
            )}
          </View>
        </Animated.View>
        {r.floored && <Txt v="small" color={C.tomato}>{t.floored}</Txt>}
      </ScrollView>
      <Animated.View entering={FadeInDown.delay(900).springify()} style={{ padding: 24, paddingTop: 8 }}>
        <Button title={t.letsGo} onPress={onDone} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 6 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(246,239,230,0.08)' },
  hello: { flex: 1 },
  lang: { alignSelf: 'flex-end', margin: 16, paddingVertical: 8, paddingHorizontal: 14, borderRadius: R.pill, borderWidth: 1, borderColor: C.line },
  nameInput: { fontFamily: F.display, fontSize: 34, color: C.ink, borderBottomWidth: 2, borderBottomColor: C.accent, paddingVertical: 10 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, borderRadius: R.l, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.line },
  cardOn: { borderColor: C.accent, backgroundColor: C.cardHi },
  optDot: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  seg: { flexDirection: 'row', backgroundColor: C.card, borderRadius: R.pill, padding: 4, borderWidth: 1, borderColor: C.line },
  segItem: { flex: 1, paddingVertical: 12, borderRadius: R.pill, alignItems: 'center' },
  segOn: { backgroundColor: C.accentHi },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderRadius: R.l, padding: 14, borderWidth: 1, borderColor: C.line },
  stepNum: { fontFamily: F.display, fontSize: 30, color: C.ink, textAlign: 'center', minWidth: 70, padding: 0 },
  paceCard: { flex: 1, padding: 14, borderRadius: R.m, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.line, gap: 2 },
  resultCard: { backgroundColor: C.card, borderRadius: R.l, padding: 18, gap: 14, borderWidth: 1, borderColor: C.line },
});
