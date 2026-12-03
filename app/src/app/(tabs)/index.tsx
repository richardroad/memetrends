import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { LogoMark } from '@/brand/Logo';
import { C, F, R } from '@/brand/theme';
import { FoodAvatar } from '@/components/FoodAvatar';
import { Icon } from '@/components/Icon';
import { Ring } from '@/components/Ring';
import { Bar, Card, Press, Screen, Txt, fmt } from '@/components/ui';
import { ACT_BY_ID, FOOD_BY_ID, level, plan, totals } from '@/lib/nutrition';
import { useApp } from '@/lib/store';

export default function Today() {
  const app = useApp();
  const { t, profile, today, name } = app;
  const [text, setText] = useState('');
  if (!profile) return null;
  const pl = plan(profile);
  const tt = totals(today);
  const budget = pl.target + tt.burned;
  const h = new Date().getHours();
  const hello = h < 5 ? t.night : h < 12 ? t.morning : h < 18 ? t.day : t.evening;
  const lv = level(app.xp);

  const submit = () => {
    if (!text.trim()) return;
    app.logText(text);
    setText('');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Animated.View entering={FadeInDown.springify()} style={styles.head}>
          <View style={{ flex: 1 }}>
            <Txt v="label">{hello},</Txt>
            <Txt v="h1">{profile.name}</Txt>
          </View>
          <View style={styles.lvl}>
            <Txt style={{ fontFamily: F.display, fontSize: 18, color: C.bg }}>{lv.lvl}</Txt>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <Card style={{ alignItems: 'center', paddingVertical: 26 }}>
            <Ring eaten={tt.kcal} budget={budget} label={t.left} overLabel={t.over} />
            <View style={styles.row3}>
              {[[tt.kcal, t.eaten], [tt.burned, t.burned], [pl.target, t.norm]].map(([v, l]) => (
                <View key={l as string} style={{ alignItems: 'center', flex: 1 }}>
                  <Txt v="num">{fmt(v as number)}</Txt>
                  <Txt v="small">{l as string}</Txt>
                </View>
              ))}
            </View>
            <View style={{ alignSelf: 'stretch', gap: 12, marginTop: 6 }}>
              {([[t.protein, tt.p, pl.protein, C.protein], [t.fat, tt.f, pl.fat, C.fat], [t.carbs, tt.c, pl.carbs, C.carb]] as const).map(([l, v, g, col], k) => (
                <View key={l} style={styles.macro}>
                  <Txt v="label" style={{ width: 82 }}>{l}</Txt>
                  <View style={{ flex: 1 }}><Bar value={v / g} color={col} delay={200 + k * 120} /></View>
                  <Txt v="small" color={C.ink} style={{ width: 72, textAlign: 'right' }}>{Math.round(v)}/{g} {t.g}</Txt>
                </View>
              ))}
            </View>
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.input}>
          <TextInput value={text} onChangeText={setText} onSubmitEditing={submit} placeholder={t.logPh} placeholderTextColor={C.faint} style={styles.inputText} returnKeyType="send" />
          <Press onPress={submit} style={styles.send}>
            <Icon name="send" color={C.bg} size={20} />
          </Press>
        </Animated.View>

        <View style={styles.statsRow}>
          {[[String(app.streak), t.streak], [`${app.seen.length}`, t.atlasOpened], [tt.kcal ? tt.quality.toFixed(1) : '—', t.quality]].map(([v, l]) => (
            <View key={l} style={styles.stat}>
              <Txt v="num">{v}</Txt>
              <Txt v="small">{l}</Txt>
            </View>
          ))}
        </View>

        <Txt v="h2" style={{ marginTop: 8 }}>{t.diary}</Txt>
        {!today.foods.length && !today.acts.length && (
          <Card style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <LogoMark size={40} />
            <Txt style={{ flex: 1, color: C.mute }}>{t.emptyDiary}</Txt>
          </Card>
        )}
        {today.foods.map((it, i) => {
          const f = FOOD_BY_ID[it.id];
          if (!f) return null;
          return (
            <Animated.View key={`${it.id}-${it.at}-${i}`} entering={FadeInDown.springify()} layout={LinearTransition}>
              <Press onPress={() => router.push(`/food/${f.id}`)} style={styles.entry} scaleTo={0.98}>
                <FoodAvatar id={f.id} color={f.color} size={40} />
                <View style={{ flex: 1 }}>
                  <Txt style={{ fontFamily: F.semi }}>{name(f)}</Txt>
                  <Txt v="small">{it.g} {t.g} · {t.protein.toLowerCase()} {Math.round((f.p * it.g) / 100)} {t.g}</Txt>
                </View>
                <Txt v="num" style={{ fontSize: 16 }}>{fmt((f.kcal * it.g) / 100)}</Txt>
                <Press onPress={() => app.removeEntry('food', i)} style={styles.x}>
                  <Icon name="close" color={C.faint} size={16} />
                </Press>
              </Press>
            </Animated.View>
          );
        })}
        {today.acts.map((a, i) => (
          <Animated.View key={`a-${a.at}-${i}`} entering={FadeInDown.springify()} layout={LinearTransition} style={styles.entry}>
            <View style={styles.actIcon}><Icon name="progress" color={C.carb} size={20} /></View>
            <View style={{ flex: 1 }}>
              <Txt style={{ fontFamily: F.semi }}>{name(ACT_BY_ID[a.id])}</Txt>
              <Txt v="small">{a.min} {t.min}</Txt>
            </View>
            <Txt v="num" color={C.leaf} style={{ fontSize: 16 }}>−{fmt(a.kcal)}</Txt>
            <Press onPress={() => app.removeEntry('act', i)} style={styles.x}>
              <Icon name="close" color={C.faint} size={16} />
            </Press>
          </Animated.View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 18, paddingBottom: 130, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  lvl: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.accentHi, alignItems: 'center', justifyContent: 'center' },
  row3: { flexDirection: 'row', alignSelf: 'stretch', marginTop: 18, marginBottom: 14 },
  macro: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: R.pill, borderWidth: 1, borderColor: C.line, paddingLeft: 18, padding: 6 },
  inputText: { flex: 1, fontFamily: F.body, fontSize: 16, color: C.ink, paddingVertical: 10 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: 'rgba(246,239,230,0.05)', borderRadius: R.m, padding: 12, gap: 2 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, backgroundColor: C.card, borderRadius: R.m, borderWidth: 1, borderColor: C.line },
  actIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(124,196,255,0.12)' },
  x: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
});
