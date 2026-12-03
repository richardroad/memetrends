import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, Easing } from 'react-native-reanimated';

import { C, F, R } from '@/brand/theme';
import { FoodAvatar } from '@/components/FoodAvatar';
import { Icon } from '@/components/Icon';
import { Bar, Button, Card, Press, Screen, Txt } from '@/components/ui';
import { EXTRA, EXTRA_DV } from '@/data/foodsExtra';
import { CATEGORIES } from '@/lib/i18n';
import { DAILY_VALUE, FOOD_BY_ID } from '@/lib/nutrition';
import { useApp } from '@/lib/store';

type Row = { label: string; value: number; unit: string; pct: number };

export default function FoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang, name, discover, addFood } = useApp();
  const f = FOOD_BY_ID[id ?? ''];
  const x = f ? EXTRA[f.id] : undefined;
  const [grams, setGrams] = useState(f?.portion ?? 100);
  const [added, setAdded] = useState(false);
  const [allMicros, setAllMicros] = useState(false);
  const bob = useSharedValue(0);

  useEffect(() => {
    if (f) discover(f.id);
    setGrams(f?.portion ?? 100);
    setAdded(false);
    // discover once per open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f?.id]);
  useEffect(() => {
    bob.value = withRepeat(withSequence(withTiming(-8, { duration: 1400, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) })), -1);
  }, [bob]);
  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));

  if (!f) return null;
  const ru = lang === 'ru';
  const ek = [f.p * 4, f.f * 9, f.c * 4];
  const es = ek.reduce((a, b) => a + b, 0) || 1;
  const swap = f.swap ? FOOD_BY_ID[f.swap] : undefined;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/atlas'));
  const num = (v: number) => String(Math.round(v * 10) / 10).replace('.', ru ? ',' : '.');

  const micros: Row[] = [
    [ru ? 'Витамин C' : 'Vitamin C', f.vc, ru ? 'мг' : 'mg', DAILY_VALUE.vc],
    [ru ? 'Калий' : 'Potassium', f.k, ru ? 'мг' : 'mg', DAILY_VALUE.k],
    [ru ? 'Магний' : 'Magnesium', f.mg, ru ? 'мг' : 'mg', DAILY_VALUE.mg],
    [ru ? 'Железо' : 'Iron', f.fe, ru ? 'мг' : 'mg', DAILY_VALUE.fe],
    [ru ? 'Кальций' : 'Calcium', f.ca, ru ? 'мг' : 'mg', DAILY_VALUE.ca],
    [ru ? 'Клетчатка' : 'Fibre', f.fib, t.g, DAILY_VALUE.fib],
    [ru ? 'Витамин A' : 'Vitamin A', x?.n.a ?? 0, ru ? 'мкг' : 'µg', EXTRA_DV.a],
    [ru ? 'Витамин K' : 'Vitamin K', x?.n.k ?? 0, ru ? 'мкг' : 'µg', EXTRA_DV.k],
    [ru ? 'Фолаты (B9)' : 'Folate (B9)', x?.n.b9 ?? 0, ru ? 'мкг' : 'µg', EXTRA_DV.b9],
    ['B12', x?.n.b12 ?? 0, ru ? 'мкг' : 'µg', EXTRA_DV.b12],
    [ru ? 'Витамин D' : 'Vitamin D', x?.n.d ?? 0, ru ? 'мкг' : 'µg', EXTRA_DV.d],
    [ru ? 'Витамин E' : 'Vitamin E', x?.n.e ?? 0, ru ? 'мг' : 'mg', EXTRA_DV.e],
    [ru ? 'Цинк' : 'Zinc', x?.n.zn ?? 0, ru ? 'мг' : 'mg', EXTRA_DV.zn],
    [ru ? 'Омега-3' : 'Omega-3', x?.n.o3 ?? 0, t.g, EXTRA_DV.o3],
  ]
    .map(([label, value, unit, dv]) => ({ label: label as string, value: value as number, unit: unit as string, pct: Math.round(((value as number) / (dv as number)) * 100) }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.pct - a.pct);
  const shown = allMicros ? micros : micros.slice(0, 6);
  const stars = micros.filter((m) => m.pct >= 20).slice(0, 3);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48, gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Press onPress={close} style={styles.close}>
            <Icon name="close" color={C.ink} size={20} />
          </Press>
        </View>

        <View style={{ alignItems: 'center' }}>
          <View style={[styles.halo, { backgroundColor: f.color }]} />
          <Animated.View entering={ZoomIn.springify().damping(9)}>
            <Animated.View style={bobStyle}>
              <FoodAvatar id={f.id} color={f.color} size={190} />
            </Animated.View>
          </Animated.View>
          <Txt v="h1" style={{ textAlign: 'center', marginTop: 4 }}>{name(f)}</Txt>
          <Txt v="label" style={{ marginTop: 2 }}>{CATEGORIES[f.cat]?.[ru ? 0 : 1]}</Txt>
          <View style={styles.pills}>
            <Pill top={`${f.kcal}`} bottom={`${t.kcal} / 100 ${t.g}`} />
            <Pill top={`${f.score}/5`} bottom={ru ? 'польза' : 'benefit'} color={f.score >= 4 ? C.leaf : f.score >= 3 ? C.accentHi : C.tomato} />
            {x?.gi != null && <Pill top={`${x.gi}`} bottom={ru ? 'гликем. индекс' : 'glycaemic idx'} />}
          </View>
        </View>

        <Section delay={100} title={t.why} accent>
          <Txt style={{ fontSize: 17, lineHeight: 25 }}>{ru ? f.benefitRu : f.benefitEn}</Txt>
          {stars.length > 0 && (
            <View style={styles.tags}>
              {stars.map((s) => (
                <View key={s.label} style={styles.tag}>
                  <Txt v="small" color={C.ink}>{s.label} · {s.pct}%</Txt>
                </View>
              ))}
            </View>
          )}
        </Section>

        {ru && x && (
          <Section delay={160} title="О продукте">
            <Txt style={{ color: C.mute }}>{x.about}</Txt>
          </Section>
        )}

        {ru && x && (
          <Section delay={220} title="Что говорят исследования">
            {x.facts.map((fact, i) => (
              <View key={i} style={styles.fact}>
                <View style={styles.factDot}><Txt style={{ fontFamily: F.bold, fontSize: 12, color: '#1A0F05' }}>{i + 1}</Txt></View>
                <Txt style={{ flex: 1 }}>{fact}</Txt>
              </View>
            ))}
          </Section>
        )}

        <Section delay={280} title={ru ? 'Состав на 100 г' : 'Per 100 g'}>
          <View style={styles.split}>
            {ek.map((v, i) => <View key={i} style={{ flex: v / es, backgroundColor: [C.protein, C.fat, C.carb][i] }} />)}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {([[t.protein, f.p, C.protein], [t.fat, f.f, C.fat], [t.carbs, f.c, C.carb]] as const).map(([l, v, col], i) => (
              <View key={l} style={{ alignItems: 'center', flex: 1 }}>
                <Txt v="num" color={col}>{num(v)}</Txt>
                <Txt v="small">{l}, {t.g} · {Math.round((ek[i] / es) * 100)}%</Txt>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 4 }}>
            <Txt v="small">{ru ? 'Клетчатка' : 'Fibre'} <Txt v="small" color={C.ink}>{num(f.fib)} {t.g}</Txt></Txt>
            <Txt v="small">{ru ? 'Сахар' : 'Sugar'} <Txt v="small" color={C.ink}>{num(f.sug)} {t.g}</Txt></Txt>
          </View>
        </Section>

        <Section delay={340} title={t.micro}>
          {shown.map((m, i) => (
            <View key={m.label} style={styles.micro}>
              <Txt v="small" color={C.ink} style={{ width: 96 }}>{m.label}</Txt>
              <View style={{ flex: 1 }}><Bar value={m.pct / 100} color={m.pct >= 20 ? C.leaf : C.accentHi} delay={300 + i * 60} /></View>
              <Txt v="small" color={C.ink} style={{ width: 92, textAlign: 'right' }}>{num(m.value)} {m.unit} · {m.pct}%</Txt>
            </View>
          ))}
          {micros.length > 6 && (
            <Press onPress={() => setAllMicros((v) => !v)}>
              <Txt v="label" color={C.accentHi}>{allMicros ? (ru ? 'Свернуть' : 'Show less') : ru ? `Ещё ${micros.length - 6}` : `${micros.length - 6} more`}</Txt>
            </Press>
          )}
        </Section>

        {x && x.pairs.length > 0 && (
          <Section delay={400} title={ru ? 'С чем сочетать' : 'Pairs well with'}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              {x.pairs.map((pid) => FOOD_BY_ID[pid]).filter(Boolean).map((p) => (
                <Press key={p.id} onPress={() => router.replace(`/food/${p.id}`)} style={styles.pair}>
                  <FoodAvatar id={p.id} color={p.color} size={58} />
                  <Txt v="small" color={C.ink} numberOfLines={1}>{name(p)}</Txt>
                </Press>
              ))}
            </ScrollView>
          </Section>
        )}

        {ru && x && (
          <Section delay={460} title="Как есть и выбирать">
            <Txt>{x.tip}</Txt>
          </Section>
        )}

        {ru && x?.caution && (
          <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.caution}>
            <Txt v="label" color={C.tomato}>Осторожно</Txt>
            <Txt>{x.caution}</Txt>
          </Animated.View>
        )}

        {swap && (
          <Press onPress={() => router.replace(`/food/${swap.id}`)} style={styles.swap}>
            <FoodAvatar id={swap.id} color={swap.color} size={54} />
            <View style={{ flex: 1 }}>
              <Txt v="label" color={C.accentHi}>{t.swap}</Txt>
              <Txt style={{ fontFamily: F.semi }}>{name(f)} → {name(swap)}</Txt>
              <Txt v="small">−{Math.round((f.kcal * f.portion) / 100 - (swap.kcal * swap.portion) / 100)} {t.kcal}</Txt>
            </View>
          </Press>
        )}

        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Press onPress={() => setGrams((g) => Math.max(5, g - (f.portion >= 50 ? 25 : 5)))} style={styles.round}>
              <Icon name="minus" color={C.ink} size={18} />
            </Press>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Txt v="num" style={{ fontSize: 26 }}>{grams} {t.g}</Txt>
              <Txt v="small">{Math.round((f.kcal * grams) / 100)} {t.kcal} · {ru ? f.portionRu : f.portionEn} = {f.portion} {t.g}</Txt>
            </View>
            <Press onPress={() => setGrams((g) => g + (f.portion >= 50 ? 25 : 5))} style={styles.round}>
              <Icon name="plus" color={C.ink} size={18} />
            </Press>
          </View>
          <Button title={added ? `✓ ${t.added}` : t.addToDiary} onPress={() => { addFood(f, grams); setAdded(true); }} />
        </Card>
        <Txt v="small" style={{ textAlign: 'center' }}>{ru ? 'Значения примерные, по данным USDA FoodData Central. Не медицинская рекомендация.' : 'Approximate values from USDA FoodData Central. Not medical advice.'}</Txt>
      </ScrollView>
    </Screen>
  );
}

function Pill({ top, bottom, color = C.ink }: { top: string; bottom: string; color?: string }) {
  return (
    <View style={styles.pill}>
      <Txt v="num" color={color} style={{ fontSize: 18 }}>{top}</Txt>
      <Txt v="small" style={{ fontSize: 11 }}>{bottom}</Txt>
    </View>
  );
}

function Section({ title, children, delay, accent }: { title: string; children: React.ReactNode; delay: number; accent?: boolean }) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).springify().damping(16)}>
      <Card style={{ gap: 12 }}>
        <Txt v="label" color={accent ? C.accentHi : C.mute}>{title}</Txt>
        {children}
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(246,239,230,0.08)', alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', top: 30, width: 170, height: 170, borderRadius: 85, opacity: 0.18 },
  pills: { flexDirection: 'row', gap: 8, marginTop: 14 },
  pill: { alignItems: 'center', paddingVertical: 8, paddingHorizontal: 14, borderRadius: R.m, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, minWidth: 90 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: R.pill, backgroundColor: 'rgba(143,217,168,0.14)' },
  fact: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  factDot: { width: 22, height: 22, borderRadius: 11, backgroundColor: C.accentHi, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  split: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', gap: 2 },
  micro: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pair: { alignItems: 'center', width: 80, gap: 4 },
  caution: { padding: 16, borderRadius: R.l, gap: 6, backgroundColor: 'rgba(255,107,87,0.08)', borderWidth: 1, borderColor: 'rgba(255,107,87,0.35)' },
  swap: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: R.l, borderWidth: 1.5, borderColor: C.accent, backgroundColor: 'rgba(255,170,90,0.08)' },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(246,239,230,0.08)' },
});
