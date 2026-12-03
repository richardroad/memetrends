import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { C, F, R } from '@/brand/theme';
import { Bar, Chip, Press, Screen, Txt } from '@/components/ui';
import { FOODS } from '@/data/foods';
import type { Food } from '@/data/types';
import { CATEGORIES } from '@/lib/i18n';
import { useApp } from '@/lib/store';

export default function Atlas() {
  const { t, lang, name, seen } = useApp();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const { width } = useWindowDimensions();
  const cols = width > 700 ? 4 : 2;

  const list = useMemo(() => {
    const s = q.trim().toLowerCase().replace(/ё/g, 'е');
    return FOODS.filter(
      (f) =>
        (cat === 'all' || f.cat === cat) &&
        (!s || f.ru.toLowerCase().replace(/ё/g, 'е').includes(s) || f.en.toLowerCase().includes(s) || f.aliases.some((a) => a.replace('=', '').startsWith(s))),
    ).sort((a, b) => b.score - a.score || a.kcal - b.kcal);
  }, [q, cat]);

  return (
    <Screen>
      <FlatList
        data={list}
        key={cols}
        numColumns={cols}
        keyExtractor={(f) => f.id}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ padding: 18, paddingBottom: 130, gap: 12 }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: 14, marginBottom: 4 }}>
            <Txt v="h1">{t.tabAtlas}</Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flex: 1 }}><Bar value={seen.length / FOODS.length} color={C.citrus} height={8} /></View>
              <Txt v="label" color={C.ink}>{seen.length}/{FOODS.length}</Txt>
            </View>
            <TextInput value={q} onChangeText={setQ} placeholder={t.search} placeholderTextColor={C.faint} style={styles.search} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              <Chip label={t.all} active={cat === 'all'} onPress={() => setCat('all')} />
              {Object.entries(CATEGORIES).map(([k, v]) => (
                <Chip key={k} label={lang === 'ru' ? v[0] : v[1]} active={cat === k} onPress={() => setCat(k)} />
              ))}
            </ScrollView>
          </View>
        }
        renderItem={({ item, index }) => <FoodCard f={item} index={index} title={name(item)} opened={seen.includes(item.id)} kcal={`${t.kcal} · ${t.per100}`} />}
      />
    </Screen>
  );
}

function FoodCard({ f, index, title, opened, kcal }: { f: Food; index: number; title: string; opened: boolean; kcal: string }) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 12) * 40).springify().damping(16)} style={{ flex: 1 }}>
      <Press onPress={() => router.push(`/food/${f.id}`)} style={styles.card}>
        <View style={[styles.disc, { backgroundColor: f.color }, !opened && styles.unseen]}>
          <View style={styles.shine} />
        </View>
        <Txt style={{ fontFamily: F.semi, fontSize: 15 }} numberOfLines={2}>{title}</Txt>
        <Txt v="small">{f.kcal} {kcal}</Txt>
        <View style={{ flexDirection: 'row', gap: 3 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <View key={i} style={[styles.dot, i <= f.score && { backgroundColor: f.score >= 4 ? C.leaf : f.score >= 3 ? C.citrusHi : C.tomato }]} />
          ))}
        </View>
      </Press>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  search: { fontFamily: F.body, fontSize: 16, color: C.ink, backgroundColor: C.moss, borderRadius: R.pill, paddingHorizontal: 18, paddingVertical: 13, borderWidth: 1, borderColor: C.line },
  card: { backgroundColor: C.moss, borderRadius: R.l, padding: 14, gap: 6, borderWidth: 1, borderColor: C.line, minHeight: 168 },
  disc: { width: 56, height: 56, borderRadius: 28, marginBottom: 6, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(255,255,255,0.14)' },
  shine: { position: 'absolute', width: 20, height: 12, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.35)', top: 9, left: 10, transform: [{ rotate: '-30deg' }] },
  unseen: { opacity: 0.35 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(241,248,243,0.14)' },
});
