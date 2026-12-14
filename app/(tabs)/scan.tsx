import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';

import { ResultCard, UrlResultCard } from '@/src/features/ResultCards';
import { space, useTheme } from '@/src/design/tokens';
import { analyzeMessage, analyzeUrl } from '@/src/services/analysis/analyzer';
import { ApiError, type AnalysisResult, type UrlResult } from '@/src/services/analysis/types';
import { scanStore } from '@/src/services/storage/scanStore';
import { Body, Button, Chip, ErrorState, Input, Title } from '@/src/ui';
import { Screen } from '@/src/ui/Screen';

function ScanPulse({ on }: { on: boolean }) {
  const t = useTheme();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) { v.setValue(0); return; }
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [on, v]);
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', height: 150 }}>
      <Animated.View style={{ position: 'absolute', width: 120, height: 120, borderRadius: 60, borderWidth: 2, borderColor: t.accent,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.5] }) }] }} />
      <View style={{ width: 84, height: 84, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.08)', borderColor: t.border, borderWidth: 1, alignItems: 'center', justifyContent: 'center' }}>
        <MaterialCommunityIcons name={on ? 'shield-search' : 'shield-check'} size={46} color={on ? t.accent : t.success} />
      </View>
    </View>
  );
}

export default function Scan() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<'message' | 'url'>(params.mode === 'url' ? 'url' : 'message');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msgResult, setMsgResult] = useState<AnalysisResult | null>(null);
  const [urlResult, setUrlResult] = useState<UrlResult | null>(null);

  useEffect(() => { if (params.mode === 'url' || params.mode === 'message') switchMode(params.mode); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [params.mode]);

  const reset = () => { setError(null); setMsgResult(null); setUrlResult(null); };
  function switchMode(m: 'message' | 'url') { setMode(m); setText(''); reset(); }

  const paste = async () => {
    const c = await Clipboard.getStringAsync();
    if (c) { setText(c.slice(0, 2000)); reset(); }
  };

  const run = async () => {
    reset();
    if (!text.trim()) { setError(mode === 'message' ? 'Enter a message to check.' : 'Enter a link to check.'); return; }
    setLoading(true);
    try {
      if (mode === 'message') {
        const r = await analyzeMessage(text);
        setMsgResult(r);
        await scanStore.add({ source: 'manual', body: text.trim(), prediction: r.prediction, category: r.category, riskScore: r.riskScore, reasons: r.reasons });
        Haptics.notificationAsync(r.prediction === 'ham' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
      } else {
        const r = await analyzeUrl(text);
        setUrlResult(r);
        await scanStore.add({ source: 'url', body: r.url, prediction: r.verdict === 'dangerous' ? 'spam' : r.verdict === 'suspicious' ? 'suspicious' : 'ham', category: 'link', riskScore: null, reasons: r.indicators });
        Haptics.notificationAsync(r.verdict === 'dangerous' || r.verdict === 'suspicious' ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Title size={26}>{mode === 'message' ? 'Scan message' : 'Check link'}</Title>
      <View style={{ flexDirection: 'row' }}>
        <Chip label="💬 Message" active={mode === 'message'} onPress={() => switchMode('message')} />
        <Chip label="🔗 Link" active={mode === 'url'} onPress={() => switchMode('url')} />
      </View>
      <ScanPulse on={loading} />
      <Input
        value={text} onChangeText={(v) => { setText(v); if (error) setError(null); }} multiline={mode === 'message'}
        placeholder={mode === 'message' ? 'Paste an SMS or WhatsApp message…' : 'Paste a link, e.g. www.example.com'}
        autoCapitalize="none" autoCorrect={false} maxLength={2000}
        style={mode === 'message' ? { minHeight: 120, textAlignVertical: 'top' } : undefined}
        accessibilityLabel={mode === 'message' ? 'Message to check' : 'Link to check'}
      />
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <View style={{ flex: 1 }}><Button title="Paste" variant="outline" onPress={paste} /></View>
        <View style={{ flex: 2 }}><Button title={loading ? 'Scanning…' : 'Scan now'} onPress={run} loading={loading} /></View>
      </View>
      {loading ? <Body muted style={{ textAlign: 'center' }}>The first check can take up to a minute while the server wakes up.</Body> : null}
      {error ? <ErrorState message={error} onRetry={run} /> : null}
      {msgResult ? <ResultCard original={text} r={msgResult} /> : null}
      {urlResult ? <UrlResultCard r={urlResult} /> : null}
    </Screen>
  );
}
