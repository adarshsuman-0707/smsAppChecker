import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Linking, Share, View } from 'react-native';

import { predictionLabel, predictionTone, space, useTheme, type Tone } from '@/src/design/tokens';
import type { AnalysisResult, UrlResult } from '@/src/services/analysis/types';
import { Badge, Body, Button, Card, Title } from '@/src/ui';

const catLabel = (c: string) => c.replace(/_/g, ' ').replace(/^\w/, (m) => m.toUpperCase());
const verdictTone = (v: UrlResult['verdict']): Tone => (v === 'dangerous' ? 'danger' : v === 'suspicious' ? 'warning' : v === 'safe' ? 'success' : 'neutral');

function List({ title, items }: { title: string; items: string[] }) {
  const t = useTheme();
  if (!items.length) return null;
  return (
    <View style={{ gap: 6, marginTop: space.md }}>
      <Title size={15}>{title}</Title>
      {items.map((x, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.accent, marginTop: 8 }} />
          <Body style={{ flex: 1 }}>{x}</Body>
        </View>
      ))}
    </View>
  );
}

function Hero({ tone, icon, title, sub }: { tone: Tone; icon: React.ComponentProps<typeof MaterialCommunityIcons>['name']; title: string; sub?: string }) {
  const t = useTheme();
  const color = tone === 'danger' ? t.danger : tone === 'warning' ? t.warning : tone === 'success' ? t.success : t.accent;
  const bg = tone === 'danger' ? t.dangerBg : tone === 'warning' ? t.warningBg : tone === 'success' ? t.successBg : 'rgba(255,255,255,0.08)';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name={icon} size={30} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Title size={20}>{title}</Title>
        {sub ? <Body muted numberOfLines={1}>{sub}</Body> : null}
      </View>
    </View>
  );
}

const REPORT = () => Linking.openURL('https://cybercrime.gov.in');

export function ResultCard({ original, r }: { original: string; r: AnalysisResult }) {
  const tone = predictionTone(r.prediction);
  const icon = r.prediction === 'spam' ? 'shield-alert' : r.prediction === 'suspicious' ? 'alert-circle' : 'shield-check';
  const title = r.prediction === 'spam' ? 'Likely scam / spam' : r.prediction === 'suspicious' ? 'Be careful' : 'Looks safe';
  return (
    <Card>
      <Hero tone={tone} icon={icon} title={title} sub={r.category ? catLabel(r.category) : predictionLabel(r.prediction)} />
      <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap', marginTop: space.md }}>
        {r.riskScore !== null ? <Badge label={`Risk ${r.riskScore}/100`} tone={tone} /> : null}
        {r.language ? <Badge label={r.language === 'hi' ? 'हिन्दी' : 'English'} /> : null}
      </View>
      {r.source === 'legacy' ? <Body muted style={{ marginTop: space.sm }}>Basic check only. Detailed reasons are not available from this server yet.</Body> : null}
      <List title="Why we flagged it" items={r.reasons} />
      <List title="What to do" items={r.recommendations} />
      {r.urls.map((u, i) => (
        <View key={i} style={{ marginTop: space.md, gap: 4 }}>
          <Title size={15}>Link found</Title>
          <Body>{u.url}</Body>
          <Badge label={u.verdict} tone={verdictTone(u.verdict)} />
        </View>
      ))}
      {r.riskScore !== null ? <Body muted style={{ marginTop: space.md }}>Risk is a rule-based estimate, not a probability. No tool is perfect — when unsure, don't click or share OTPs.</Body> : null}
      {r.prediction !== 'ham' ? (
        <View style={{ gap: space.sm, marginTop: space.lg }}>
          <Button title="Report on cybercrime.gov.in" variant="outline" onPress={REPORT} />
          <Button title="Share warning" variant="outline" onPress={() => Share.share({ message: `⚠️ Possible scam message:\n\n"${original.slice(0, 300)}"\n\nDo not click links or share OTPs. Report: cybercrime.gov.in / 1930` })} />
        </View>
      ) : null}
    </Card>
  );
}

export function UrlResultCard({ r }: { r: UrlResult }) {
  const tone = verdictTone(r.verdict);
  const icon = r.verdict === 'dangerous' ? 'shield-alert' : r.verdict === 'suspicious' ? 'alert-circle' : 'shield-search';
  const title = r.verdict === 'dangerous' ? 'Dangerous' : r.verdict === 'suspicious' ? 'Warning' : r.verdict === 'safe' ? 'Safe' : 'No red flags found';
  return (
    <Card>
      <Hero tone={tone} icon={icon} title={title} sub={r.url} />
      <List title="Findings" items={r.indicators} />
      <List title="Advice" items={r.recommendations} />
      <Body muted style={{ marginTop: space.md }}>This looks at the link's structure only. HTTPS or no red flags does not guarantee a site is safe.</Body>
      {r.verdict === 'dangerous' || r.verdict === 'suspicious' ? (
        <View style={{ marginTop: space.lg }}><Button title="Report on cybercrime.gov.in" variant="outline" onPress={REPORT} /></View>
      ) : null}
    </Card>
  );
}
