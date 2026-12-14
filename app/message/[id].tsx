import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, ScrollView, View } from 'react-native';

import { useScans } from '@/src/features/hooks/useScans';
import { predictionLabel, predictionTone, space, useTheme } from '@/src/design/tokens';
import { scanStore } from '@/src/services/storage/scanStore';
import { Backdrop } from '@/src/ui/Screen';
import { Badge, Body, Button, Card, EmptyState, Title } from '@/src/ui';

export default function MessageDetails() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { scans, loading } = useScans();
  const r = scans.find((x) => x.id === id);

  if (loading) return null;
  if (!r) return <EmptyState title="Message not found" message="It may have been deleted." action={<Button title="Back" onPress={() => router.back()} />} />;

  const del = () =>
    Alert.alert('Delete message?', 'It is removed from this phone only.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await scanStore.remove(r.id); router.back(); } },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
    <Backdrop />
    <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
      <Card>
        <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
          <Badge label={predictionLabel(r.prediction)} tone={predictionTone(r.prediction)} />
          {r.category ? <Badge label={r.category.replace(/_/g, ' ')} /> : null}
          {r.riskScore !== null ? <Badge label={`Risk ${r.riskScore}/100`} tone={predictionTone(r.prediction)} /> : null}
        </View>
        <Body style={{ marginTop: space.md }} >{r.body}</Body>
        <Body muted style={{ marginTop: space.sm }}>{r.sender ? `${r.sender} · ` : ''}{new Date(r.createdAt).toLocaleString()} · {r.source}</Body>
      </Card>
      {r.reasons.length ? (
        <Card><Title size={16}>Why</Title>{r.reasons.map((x, i) => <Body key={i}>• {x}</Body>)}</Card>
      ) : null}
      <Button title={r.favourite ? 'Remove favourite' : 'Mark favourite'} variant="outline" onPress={() => scanStore.toggleFavourite(r.id)} />
      <Button title="Delete" variant="danger" onPress={del} />
    </ScrollView>
    </View>
  );
}
