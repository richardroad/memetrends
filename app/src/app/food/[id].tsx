import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { C, F, R } from '@/brand/theme';
import { Icon } from '@/components/Icon';
import { Bar, Button, Card, Press, Screen, Txt } from '@/components/ui';
import { CATEGORIES } from '@/lib/i18n';
import { DAILY_VALUE, FOOD_BY_ID } from '@/lib/nutrition';
import { useApp } from '@/lib/store';

export default function FoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang, name, discover, addFood } = useApp();
  const f = FOOD_BY_ID[id ?? ''];
  const [grams, setGrams] = useState(f?.portion ?? 100);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (f) discover(f.id);
    // discover once per open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f?.id]);
  if (!f) return null;

  const ek = [f.p * 4, f.f * 9, f.c * 4];
  const es = ek.reduce((a, b) => a + b, 0) || 1;
  const swap = f.swap ? FOOD_BY_ID[f.swap] : undefined;
  const ru = lang === 'ru';
  const micros: [keyof typeof DAILY_VALUE, string][] = [
    ['vc', ru ? 'Витамин C' : 'Vitamin C'], ['k', ru ? 'Калий' : 'Potassium'], ['mg', ru ? 'Магний' : 'Magnesium'],
    ['fe', ru ? 'Железо' : 'Iron'], ['ca', ru ? 'Кальций' : 'Calcium'], ['fib', ru ? 'Клетчатка' : 'Fibre'],
  ];
  const close = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/atlas'));

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Press onPress={close} style={styles.close}>
            <Icon name="close" color={C.ink} size={20} />
          </Press>
        </View>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Animated.View entering={ZoomIn.springify().damping(10)} style={[styles.hero, { backgroundColor: f.color, shadowColor: f.color }]}>
            <View style={styles.shine} />
          </Animated.View>
          <Txt v="h1" style={{ textAlign: 'center', marginTop: 8 }}>{name(f)}</Txt>
          <Txt v="label">{CATEGORIES[f.cat]?.[ru ? 0 : 1]} · {f.kcal} {t.kcal} / 100 {t.g}</Txt>
        </View>

        <Animated.View entering={FadeInDown.delay(150).springify()}>
          <Card style={{ gap: 10 }}>
            <Txt v="label" color={C.citrusHi}>{t.why}</Txt>
            <Txt style={{ fontSize: 17, lineHeight: 25 }}>{ru ? f.benefitRu : f.benefitEn}</Txt>
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(250).springify()}>
          <Card style={{ gap: 12 }}>
            <View style={styles.split}>
              {ek.map((v, i) => <View key={i} style={{ flex: v / es, backgroundColor: [C.protein, C.fat, C.carb][i] }} />)}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {[[t.protein, f.p, C.protein], [t.fat, f.f, C.fat], [t.carbs, f.c, C.carb]].map(([l, v, col]) => (
                <View key={l as string} style={{ alignItems: 'center', flex: 1 }}>
                  <Txt v="num" color={col as string}>{String(v).replace('.', ru ? ',' : '.')}</Txt>
                  <Txt v="small">{l as string}, {t.g}</Txt>
                </View>
              ))}
            </View>
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(350).springify()}>
          <Card style={{ gap: 12 }}>
            <Txt v="label">{t.micro}</Txt>
            {micros.map(([k, l], i) => {
              const pc = Math.round((f[k] / DAILY_VALUE[k]) * 100);
              return (
                <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Txt v="small" color={C.ink} style={{ width: 86 }}>{l}</Txt>
                  <View style={{ flex: 1 }}><Bar value={pc / 100} color={C.leaf} delay={400 + i * 80} /></View>
                  <Txt v="small" color={C.ink} style={{ width: 44, textAlign: 'right' }}>{pc}%</Txt>
                </View>
              );
            })}
          </Card>
        </Animated.View>

        {swap && (
          <Press onPress={() => router.replace(`/food/${swap.id}`)} style={styles.swap}>
            <View style={[styles.mini, { backgroundColor: swap.color }]} />
            <View style={{ flex: 1 }}>
              <Txt v="label" color={C.citrusHi}>{t.swap}</Txt>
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
              <Txt v="small">{Math.round((f.kcal * grams) / 100)} {t.kcal} · {(ru ? f.portionRu : f.portionEn)} = {f.portion} {t.g}</Txt>
            </View>
            <Press onPress={() => setGrams((g) => g + (f.portion >= 50 ? 25 : 5))} style={styles.round}>
              <Icon name="plus" color={C.ink} size={18} />
            </Press>
          </View>
          <Button title={added ? `✓ ${t.added}` : t.addToDiary} onPress={() => { addFood(f, grams); setAdded(true); }} />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(241,248,243,0.08)', alignItems: 'center', justifyContent: 'center' },
  hero: { width: 150, height: 150, borderRadius: 75, overflow: 'hidden', shadowOpacity: 0.6, shadowRadius: 40, shadowOffset: { width: 0, height: 10 } },
  shine: { position: 'absolute', width: 52, height: 30, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.3)', top: 24, left: 26, transform: [{ rotate: '-30deg' }] },
  split: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', gap: 2 },
  swap: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: R.l, borderWidth: 1.5, borderColor: C.citrus, backgroundColor: 'rgba(255,138,31,0.08)' },
  mini: { width: 40, height: 40, borderRadius: 20 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(241,248,243,0.08)' },
});
