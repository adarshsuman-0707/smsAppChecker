import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, View } from 'react-native';

import { useScans } from '@/src/features/hooks/useScans';
import { predictionLabel, predictionTone, space, useTheme } from '@/src/design/tokens';
import { matchesCategory, type InboxCategory } from '@/src/services/storage/categories';
import { scanStore } from '@/src/services/storage/scanStore';
import { Badge, Body, Card, Chip, EmptyState, Input, Title } from '@/src/ui';
import { Backdrop } from '@/src/ui/Screen';

const CATS: { key: InboxCategory; label: string }[] = [
  { key: 'all', label: 'All' }, { key: 'spam', label: 'Spam' }, { key: 'suspicious', label: 'Suspicious' },
  { key: 'otp', label: 'OTP' }, { key: 'banking', label: 'Banking' }, { key: 'promotions', label: 'Promotions' }, { key: 'favourites', label: '★ Favourites' },
];

export default function Messages() {
  const t = useTheme();
  const router = useRouter();
  const { scans, loading } = useScans();
  const [cat, setCat] = useState<InboxCategory>('all');
  const [q, setQ] = useState('');
  const [newestFirst, setNewestFirst] = useState(true);

  const data = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const l = scans.filter((r) => matchesCategory(r, cat) && (!needle || r.body.toLowerCase().includes(needle) || (r.sender ?? '').toLowerCase().includes(needle)));
    return newestFirst ? l : [...l].reverse();
  }, [scans, cat, q, newestFirst]);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: 56 }}>
      <Backdrop />
      <View style={{ paddingHorizontal: space.lg, gap: space.md }}>
        <Title size={26}>Messages</Title>
        <Input value={q} onChangeText={setQ} placeholder="Search text or sender" autoCapitalize="none" accessibilityLabel="Search messages" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {CATS.map((c) => <Chip key={c.key} label={c.label} active={cat === c.key} onPress={() => setCat(c.key)} />)}
          <Chip label={newestFirst ? 'Newest ↓' : 'Oldest ↑'} onPress={() => setNewestFirst((v) => !v)} />
        </ScrollView>
        <Body muted>Groups like OTP / Banking / Promotions are keyword-based estimates.</Body>
      </View>
      <FlatList
        data={data}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ padding: space.lg, gap: space.md }}
        ListEmptyComponent={loading ? null : (
          <EmptyState title="Nothing here" message={scans.length ? 'No messages match your filter.' : 'Scanned and received messages will appear here. Try the Scan tab.'} />
        )}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/message/[id]', params: { id: item.id } })}>
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Badge label={predictionLabel(item.prediction)} tone={predictionTone(item.prediction)} />
                <Pressable accessibilityLabel={item.favourite ? 'Remove favourite' : 'Add favourite'} hitSlop={12} onPress={() => scanStore.toggleFavourite(item.id)}>
                  <Body style={{ fontSize: 20 }}>{item.favourite ? '★' : '☆'}</Body>
                </Pressable>
              </View>
              <Body numberOfLines={3} style={{ marginTop: space.sm }}>{item.body}</Body>
              <Body muted style={{ marginTop: space.xs }}>{item.sender ? `${item.sender} · ` : ''}{new Date(item.createdAt).toLocaleString()}</Body>
            </Card>
          </Pressable>
        )}
      />
    </View>
  );
}
