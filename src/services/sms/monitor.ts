import { Alert } from 'react-native';

import { analyzeMessage } from '@/src/services/analysis/analyzer';
import { scanStore } from '@/src/services/storage/scanStore';
import { smsProvider, type IncomingSms } from './SmsProvider';

let unsubscribe: (() => void) | null = null;

export async function handleIncoming(m: IncomingSms, notify: (title: string, body: string) => void = (t, b) => Alert.alert(t, b)) {
  try {
    const r = await analyzeMessage(m.body);
    await scanStore.add({
      source: 'sms', sender: m.sender, body: m.body, prediction: r.prediction,
      category: r.category, riskScore: r.riskScore, reasons: r.reasons, createdAt: m.receivedAt,
    });
    if (r.prediction !== 'ham') {
      notify(r.prediction === 'spam' ? '🚫 Spam detected' : '⚠️ Suspicious message', `From ${m.sender}. Open Messages for details.`);
    }
  } catch {
    // Backend unreachable: do not store an unscanned message as "safe". Message text is never logged.
  }
}

export function startMonitoring() {
  if (unsubscribe) return;
  unsubscribe = smsProvider.subscribe((m) => { void handleIncoming(m); });
}

/** Must be called immediately when permission/consent is lost. */
export function stopMonitoring() {
  unsubscribe?.();
  unsubscribe = null;
}
