import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import Animated, { FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { LogoMark } from '@/brand/Logo';
import { BRAND, C, F, R } from '@/brand/theme';
import { FoodAvatar } from '@/components/FoodAvatar';
import { Icon } from '@/components/Icon';
import type { Food } from '@/data/types';
import { Chip, Press, Screen, Txt } from '@/components/ui';
import { FOODS } from '@/data/foods';
import { parseLog, plan, totals } from '@/lib/nutrition';
import { useApp } from '@/lib/store';

type Msg = { id: number; from: 'me' | 'agent'; text: string; food?: Food };

/**
 * The agent. For the MVP skeleton it answers with local rules (logging, food facts, remaining budget).
 * Next step: route the same conversation through an LLM on the backend with these as tools.
 */
export default function Agent() {
  const app = useApp();
  const { t, lang, profile } = app;
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ id: 0, from: 'agent', text: t.agentHi(profile?.name ?? '') }]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const idRef = useRef(1);

  useEffect(() => {
    const id = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(id);
  }, [msgs, typing]);

  const reply = (q: string): Msg[] => {
    const s = q.toLowerCase().replace(/ё/g, 'е');
    const pl = profile ? plan(profile) : null;
    const tt = totals(app.today);
    const id = () => idRef.current++;
    const asksAbout = /польз|полез|что такое|расскаж|benefit|good for|what is|tell me/.test(s);
    if (asksAbout) {
      const words: string[] = s.match(/[a-zа-я]+/g) ?? [];
      const f = FOODS.find((x) => x.aliases.some((a) => (a[0] === '=' ? words.includes(a.slice(1)) : words.some((w) => w.startsWith(a)))));
      if (f) return [{ id: id(), from: 'agent', text: `${app.name(f)} — ${f.kcal} ${t.kcal} / 100 ${t.g}.\n${lang === 'ru' ? f.benefitRu : f.benefitEn}`, food: f }];
    }
    if (/сколько|осталось|остаток|left|remain|how much/.test(s) && pl) {
      const left = Math.round(pl.target + tt.burned - tt.kcal);
      return [{ id: id(), from: 'agent', text: t.agentRemain(Math.max(0, left), Math.max(0, Math.round(pl.protein - tt.p))) }];
    }
    const parsed = parseLog(q);
    if (parsed.foods.length || parsed.acts.length) {
      const r = app.logText(q);
      const out: Msg[] = [];
      if (r.foods.length) {
        const kcal = r.foods.reduce((a, x) => a + (x.food.kcal * x.g) / 100, 0);
        out.push({ id: id(), from: 'agent', text: t.agentLogged(r.foods.map((x) => `${app.name(x.food).toLowerCase()} ${x.g} ${t.g}`).join(', '), Math.round(kcal)) });
        const star = [...r.foods].sort((a, b) => b.food.score - a.food.score)[0].food;
        out.push({ id: id(), from: 'agent', text: `${t.agentFact} ${lang === 'ru' ? star.benefitRu : star.benefitEn}${r.discovered ? `\n${t.agentNew(r.discovered)}` : ''}`, food: star });
      }
      r.acts.forEach((a) => {
        const kcal = Math.round(((a.act.met - 1) * (profile?.weight ?? 75) * a.min) / 60);
        out.push({ id: id(), from: 'agent', text: t.agentBurn(`${app.name(a.act).toLowerCase()} ${a.min} ${t.min}`, kcal) });
      });
      if (r.unknown.length) out.push({ id: id(), from: 'agent', text: t.agentUnknown(r.unknown.join(', ')) });
      if (pl) {
        const newKcal = tt.kcal + r.foods.reduce((a, x) => a + (x.food.kcal * x.g) / 100, 0);
        const burned = tt.burned + r.acts.reduce((a, x) => a + Math.round(((x.act.met - 1) * (profile?.weight ?? 75) * x.min) / 60), 0);
        const left = Math.round(pl.target + burned - newKcal);
        out.push({ id: id(), from: 'agent', text: left >= 0 ? t.agentLeft(left) : t.agentOver(-left) });
      }
      return out;
    }
    if (parsed.unknown.length && s.split(' ').length <= 3) return [{ id: id(), from: 'agent', text: t.agentUnknown(q) }];
    return [{ id: id(), from: 'agent', text: t.agentFallback }];
  };

  const send = (q = text) => {
    if (!q.trim() || typing) return;
    setMsgs((m) => [...m, { id: idRef.current++, from: 'me', text: q.trim() }]);
    setText('');
    setTyping(true);
    setTimeout(() => {
      const r = reply(q);
      setTyping(false);
      setMsgs((m) => [...m, ...r]);
    }, 700);
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.head}>
          <LogoMark size={42} />
          <View>
            <Txt v="h3">{lang === 'ru' ? BRAND.agentRu : BRAND.agentEn}</Txt>
            <Txt v="small" color={C.leaf}>● online</Txt>
          </View>
        </View>
        <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 20 }}>
          {msgs.map((m) => (
            <Animated.View key={m.id} entering={(m.from === 'me' ? FadeInUp : FadeInDown).springify().damping(16)} style={[styles.bubble, m.from === 'me' ? styles.me : styles.agent]}>
              {m.food && <FoodAvatar id={m.food.id} color={m.food.color} size={40} />}
              <Txt style={{ color: m.from === 'me' ? C.bg : C.ink, flexShrink: 1 }}>{m.text}</Txt>
            </Animated.View>
          ))}
          {typing && <Typing />}
          {msgs.length < 3 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              {[t.sugg1, t.sugg2, t.sugg3, t.sugg4].map((s) => <Chip key={s} label={s} onPress={() => send(s)} />)}
            </View>
          )}
        </ScrollView>
        <View style={styles.inputRow}>
          <TextInput value={text} onChangeText={setText} onSubmitEditing={() => send()} placeholder={t.agentPh} placeholderTextColor={C.faint} style={styles.input} returnKeyType="send" />
          <Press onPress={() => send()} style={styles.send}>
            <Icon name="send" color={C.bg} size={20} />
          </Press>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Typing() {
  return (
    <View style={[styles.bubble, styles.agent, { flexDirection: 'row', gap: 5, paddingVertical: 16 }]}>
      {[0, 1, 2].map((i) => <Dot key={i} i={i} />)}
    </View>
  );
}
function Dot({ i }: { i: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withDelay(i * 120, withRepeat(withSequence(withTiming(-5, { duration: 250 }), withTiming(0, { duration: 250 })), -1));
  }, [i, y]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.mute }, st]} />;
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  bubble: { maxWidth: '86%', paddingHorizontal: 15, paddingVertical: 11, borderRadius: 20, flexDirection: 'row', gap: 10 },
  me: { alignSelf: 'flex-end', backgroundColor: C.accentHi, borderBottomRightRadius: 6 },
  agent: { alignSelf: 'flex-start', backgroundColor: C.card, borderBottomLeftRadius: 6, borderWidth: 1, borderColor: C.line },
  inputRow: { flexDirection: 'row', alignItems: 'center', margin: 14, marginBottom: 110, backgroundColor: C.card, borderRadius: R.pill, borderWidth: 1, borderColor: C.line, paddingLeft: 18, padding: 6 },
  input: { flex: 1, fontFamily: F.body, fontSize: 16, color: C.ink, paddingVertical: 10 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
});

