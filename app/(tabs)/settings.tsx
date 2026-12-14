import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, Platform, Switch, View } from 'react-native';

import { space } from '@/src/design/tokens';
import { startMonitoring, stopMonitoring } from '@/src/services/sms/monitor';
import { smsProvider } from '@/src/services/sms/SmsProvider';
import { scanStore } from '@/src/services/storage/scanStore';
import { settings } from '@/src/services/storage/settings';
import { Body, Button, Card, SummaryRow, Title } from '@/src/ui';
import { Screen } from '@/src/ui/Screen';

export default function Settings() {
  const [monitor, setMonitor] = useState(false);

  useEffect(() => { (async () => setMonitor((await settings.isMonitorEnabled()) && (await smsProvider.hasAccess())))(); }, []);

  const toggle = useCallback(async (on: boolean) => {
    if (!on) { stopMonitoring(); await settings.setMonitorEnabled(false); setMonitor(false); return; }
    if (Platform.OS !== 'android') { Alert.alert('Not available', 'Automatic SMS checking works on Android only.'); return; }
    Alert.alert(
      'Check incoming SMS automatically?',
      'When enabled, the text of each new SMS is sent over HTTPS to the analysis server to check for spam. It is not stored on the server. You can turn this off at any time.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Allow', onPress: async () => {
            const r = await smsProvider.requestAccess();
            if (r !== 'granted') { Alert.alert('Permission needed', 'SMS permission was not granted, so automatic checking stays off.'); return; }
            await settings.setMonitorEnabled(true); startMonitoring(); setMonitor(true);
        } },
      ],
    );
  }, []);

  const clear = () =>
    Alert.alert('Clear history?', 'All scanned messages are deleted from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => scanStore.clear() },
    ]);

  return (
    <Screen>
      <Title size={26}>Settings</Title>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md }}>
          <View style={{ flex: 1 }}>
            <Title size={16}>Check incoming SMS</Title>
            <Body muted>Android only. Stops immediately if SMS permission is revoked.</Body>
          </View>
          <Switch value={monitor} onValueChange={toggle} accessibilityLabel="Check incoming SMS automatically" />
        </View>
      </Card>
      <Card>
        <Title size={16}>Emergency help (India)</Title>
        <View style={{ gap: space.sm, marginTop: space.md }}>
          <SummaryRow icon="📞" title="Call 1930" sub="National cybercrime helpline" onPress={() => Linking.openURL('tel:1930')} />
          <SummaryRow icon="🌐" title="cybercrime.gov.in" sub="File an online complaint" onPress={() => Linking.openURL('https://cybercrime.gov.in')} />
        </View>
      </Card>
      <Card>
        <Title size={16}>Privacy</Title>
        <Body muted style={{ marginVertical: space.sm }}>Scan history is stored only on this phone.</Body>
        <Button title="Clear scan history" variant="danger" onPress={clear} />
      </Card>
      <Card>
        <Title size={16}>About</Title>
        <Body muted>SMS Spam Shield 1.0. Combines a machine-learning spam model with rule-based checks for common Indian scams. It can be wrong — when in doubt, don't click links or share OTPs.</Body>
      </Card>
    </Screen>
  );
}
