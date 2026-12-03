import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';

import { C, F, R } from '@/brand/theme';
import { Bar, Button, Card, Press, Screen, Txt } from '@/components/ui';
import { FOODS } from '@/data/foods';
import { level, plan } from '@/lib/nutrition';
import { useApp } from '@/lib/store';

export default function Progress() {
  const app = useApp();
  const { t, lang, profile, weights } = app;
  const [w, setW] = useState('');
  const { width } = useWindowDimensions();
  if (!profile) return null;
  const pl = plan(profile);
  const lv = level(app.xp);
  const chartW = Math.min(width, 720) - 36 - 36;
  const chartH = 200;
  const date = isFinite(pl.weeks) && pl.weeks > 0 ? pl.finish.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { day: 'numeric', month: 'long' }) : '—';

  // chart: weigh-ins (past) + straight plan line to the goal
  const now = Date.now();
  const pts = weights.map((x) => ({ x: (new Date(x.d).getTime() - now) / 6048e5, y: x.w }));
  const end = isFinite(pl.weeks) && pl.weeks > 0 ? pl.weeks : 4;
  const x0 = Math.min(0, ...pts.map((p) => p.x)), x1 = Math.max(4, end);
  const ys = [profile.weight, profile.target, ...pts.map((p) => p.y)];
  const yLo = Math.floor(Math.min(...ys) - 1), yHi = Math.ceil(Math.max(...ys) + 1);
  const m = { l: 34, r: 8, t: 10, b: 22 };
  const X = (v: number) => m.l + ((v - x0) / (x1 - x0 || 1)) * (chartW - m.l - m.r);
  const Y = (v: number) => m.t + ((yHi - v) / (yHi - yLo || 1)) * (chartH - m.t - m.b);
  const planPath = `M${X(0)},${Y(profile.weight)} L${X(end)},${Y(isFinite(pl.weeks) && pl.weeks > 0 ? profile.target : profile.weight)}`;
  const area = `${planPath} L${X(end)},${chartH - m.b} L${X(0)},${chartH - m.b} Z`;
  const step = Math.max(1, Math.ceil((yHi - yLo) / 4));
  const ticks: number[] = [];
  for (let v = Math.ceil(yLo / step) * step; v <= yHi; v += step) ticks.push(v);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 130, gap: 14 }}>
        <Txt v="h1">{t.tabProgress}</Txt>

        <Animated.View entering={FadeInDown.springify()}>
          <Card style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <View>
                <Txt v="small">{t.current}</Txt>
                <Txt v="h2">{profile.weight} {t.kg}</Txt>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Txt v="small">{t.target} · {date}</Txt>
                <Txt v="h2" color={C.citrusHi}>{profile.target} {t.kg}</Txt>
              </View>
            </View>
            <Svg width={chartW} height={chartH}>
              <Defs>
                <LinearGradient id="a" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={C.citrus} stopOpacity={0.35} />
                  <Stop offset="1" stopColor={C.citrus} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              {ticks.map((v) => (
                <Line key={v} x1={m.l} x2={chartW - m.r} y1={Y(v)} y2={Y(v)} stroke={C.line} />
              ))}
              {ticks.map((v) => (
                <SvgText fontFamily={F.medium} key={`t${v}`} x={m.l - 6} y={Y(v) + 4} fill={C.faint} fontSize={11} textAnchor="end">{v}</SvgText>
              ))}
              <Path d={area} fill="url(#a)" />
              <Line x1={m.l} x2={chartW - m.r} y1={Y(profile.target)} y2={Y(profile.target)} stroke={C.citrusHi} strokeDasharray="4 5" />
              <Path d={planPath} stroke={C.citrus} strokeWidth={3.5} strokeLinecap="round" fill="none" />
              {pts.map((p, i) => <Circle key={i} cx={X(p.x)} cy={Y(p.y)} r={4.5} fill={C.ink} />)}
              <SvgText fontFamily={F.medium} x={X(0)} y={chartH - 6} fill={C.faint} fontSize={11} textAnchor="middle">{lang === 'ru' ? 'сейчас' : 'now'}</SvgText>
              <SvgText fontFamily={F.medium} x={X(end)} y={chartH - 6} fill={C.faint} fontSize={11} textAnchor="end">+{Math.ceil(end)} {t.weeksShort}</SvgText>
            </Svg>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput value={w} onChangeText={setW} keyboardType="decimal-pad" placeholder={String(profile.weight)} placeholderTextColor={C.faint} style={styles.input} />
              <View style={{ flex: 1 }}>
                <Button
                  title={t.logWeight}
                  onPress={() => {
                    const v = parseFloat(w.replace(',', '.'));
                    if (v > 30 && v < 400) { app.logWeight(v); setW(''); }
                  }}
                />
              </View>
            </View>
          </Card>
        </Animated.View>

        <Txt v="h2" style={{ marginTop: 6 }}>{t.stats}</Txt>
        <Animated.View entering={FadeInDown.delay(120).springify()} style={{ flexDirection: 'row', gap: 12 }}>
          <Card style={{ flex: 1, gap: 8 }}>
            <Txt v="small">{t.levelW}</Txt>
            <Txt style={{ fontFamily: F.display, fontSize: 40, color: C.citrusHi }}>{lv.lvl}</Txt>
            <Bar value={lv.progress} color={C.citrusHi} height={6} />
            <Txt v="small">{app.xp} XP</Txt>
          </Card>
          <Card style={{ flex: 1, gap: 8 }}>
            <Txt v="small">{t.streak}</Txt>
            <Txt style={{ fontFamily: F.display, fontSize: 40, color: C.leaf }}>{app.streak}</Txt>
            <Txt v="small">{app.seen.length}/{FOODS.length} {t.atlasOpened}</Txt>
            <Bar value={app.seen.length / FOODS.length} color={C.leaf} height={6} />
          </Card>
        </Animated.View>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <Press onPress={() => app.setLang(lang === 'ru' ? 'en' : 'ru')} style={styles.link}>
            <Txt v="label" color={C.ink}>{t.lang}</Txt>
          </Press>
          <Press onPress={() => { app.resetProfile(); router.replace('/onboarding'); }} style={styles.link}>
            <Txt v="label" color={C.ink}>{t.reset}</Txt>
          </Press>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { width: 100, fontFamily: F.display, fontSize: 20, color: C.ink, backgroundColor: 'rgba(241,248,243,0.06)', borderRadius: R.pill, paddingHorizontal: 18, borderWidth: 1, borderColor: C.line, textAlign: 'center' },
  link: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: R.pill, borderWidth: 1, borderColor: C.line },
});
