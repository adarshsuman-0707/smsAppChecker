import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';

import { useScans } from '@/src/features/hooks/useScans';
import { predictionLabel, predictionTone, space, useTheme } from '@/src/design/tokens';
import { smsProvider } from '@/src/services/sms/SmsProvider';
import { computeStats, securityScore } from '@/src/services/storage/stats';
import { settings } from '@/src/services/storage/settings';
import { Badge, BarChart, Body, Button, Card, EmptyState, StatTile, SummaryRow, Title } from '@/src/ui';
import { Gauge } from '@/src/ui/Gauge';
import { Screen } from '@/src/ui/Screen';

const hello = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

export default function Home() {
  const t = useTheme();
  const router = useRouter();
  const { scans, loading } = useScans();
  const [active, setActive] = useState(false);
  useFocusEffect(useCallback(() => {
    (async () => setActive((await settings.isMonitorEnabled()) && (await smsProvider.hasAccess())))();
  }, []));

  const s = computeStats(scans);
  const score = securityScore(scans);
  const sub = score === null ? 'No data yet' : score >= 80 ? 'Protected' : score >= 50 ? 'Be careful' : 'At risk';

  return (
    <Screen>
      <View>
        <Text style={{ color: t.muted }}>{hello()}</Text>
        <Title size={26}>Security Dashboard</Title>
      </View>

      <ProtectionBanner active={active} onPress={() => router.push('/(tabs)/settings')} />

      <View style={{ alignItems: 'center' }}>
        <Gauge value={score} label="Security score" sub={sub} />
        <Body muted style={{ textAlign: 'center', marginTop: space.xs }}>
          {score === null ? 'Scan a message or link to get your score.' : '100 − 4 per threat this week (max 60) − 10 if nothing scanned this week'}
        </Body>
      </View>

      <View style={{ flexDirection: 'row', gap: space.md }}>
        <StatTile label="Spam" value={s.spam} tone="danger" />
        <StatTile label="Suspicious" value={s.suspicious} tone="warning" />
        <StatTile label="Safe" value={s.safe} tone="success" />
      </View>

      <Card>
        <Title size={17}>Statistical summary</Title>
        <View style={{ gap: space.sm, marginTop: space.md }}>
          <SummaryRow icon="📅" title="Scanned today" value={String(s.scannedToday)} sub={`${s.today} threat${s.today === 1 ? '' : 's'}`} />
          <SummaryRow icon="🗓️" title="Last 7 days" value={String(s.scannedWeek)} />
          <SummaryRow icon="📊" title="Last 30 days" value={String(s.scannedMonth)} />
        </View>
        <View style={{ height: space.lg }} />
        <BarChart data={s.daily} />
      </Card>

      <Card>
        <Title size={17}>Recent activity</Title>
        {loading ? null : s.recent.length === 0 ? (
          <EmptyState title="No scans yet" message="Check a message or link to see activity here."
            action={<Button title="Scan now" onPress={() => router.push('/(tabs)/scan')} />} />
        ) : (
          <View style={{ gap: space.sm, marginTop: space.md }}>
            {s.recent.map((r) => (
              <View key={r.id} style={{ gap: 4 }}>
                <Badge label={predictionLabel(r.prediction)} tone={predictionTone(r.prediction)} />
                <Body numberOfLines={2}>{r.body}</Body>
              </View>
            ))}
          </View>
        )}
      </Card>

      <Card>
        <Title size={17}>Quick actions</Title>
        <View style={{ gap: space.sm, marginTop: space.md }}>
          <SummaryRow icon="💬" title="Scan a message" sub="Check an SMS or WhatsApp text" onPress={() => router.push('/(tabs)/scan')} />
          <SummaryRow icon="🔗" title="Scan a link" sub="Look for phishing signs" onPress={() => router.push({ pathname: '/(tabs)/scan', params: { mode: 'url' } })} />
          <SummaryRow icon="🎓" title="Learn & quiz" sub="Spot scams in seconds" onPress={() => router.push('/(tabs)/learn')} />
          <SummaryRow icon="🚨" title="Report cyber fraud" sub="Helpline 1930" onPress={() => Linking.openURL('tel:1930')} />
        </View>
      </Card>
    </Screen>
  );
}

function ProtectionBanner({ active, onPress }: { active: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <Card style={{ padding: space.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <MaterialCommunityIcons name={active ? 'shield-check' : 'shield-off-outline'} size={22} color={active ? t.success : t.warning} />
          <Text style={{ color: t.text, flex: 1 }}>
            {active ? 'Automatic SMS protection is active' : 'Automatic SMS protection is off. Tap to set up.'}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}
