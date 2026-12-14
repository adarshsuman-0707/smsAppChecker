import { PermissionsAndroid, Platform } from 'react-native';

export interface IncomingSms { sender: string; body: string; receivedAt: number }
export type AccessResult = 'granted' | 'denied' | 'unsupported';

/** Isolates the Play-restricted SMS permission code behind one interface. */
export interface SmsProvider {
  requestAccess(): Promise<AccessResult>;
  hasAccess(): Promise<boolean>;
  subscribe(cb: (m: IncomingSms) => void): () => void;
}

export class AndroidListenerProvider implements SmsProvider {
  async hasAccess() {
    if (Platform.OS !== 'android') return false;
    return PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECEIVE_SMS);
  }
  async requestAccess(): Promise<AccessResult> {
    if (Platform.OS !== 'android') return 'unsupported';
    const r = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECEIVE_SMS);
    return r === PermissionsAndroid.RESULTS.GRANTED ? 'granted' : 'denied';
  }
  subscribe(cb: (m: IncomingSms) => void) {
    if (Platform.OS !== 'android') return () => {};
    // required lazily: the native module only exists in a dev/production build, not Expo Go
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const SmsListener = require('react-native-android-sms-listener').default ?? require('react-native-android-sms-listener');
    const sub = SmsListener.addListener((m: any) =>
      cb({ sender: m.originatingAddress ?? 'Unknown', body: String(m.body ?? ''), receivedAt: Number(m.timestamp) || Date.now() }));
    return () => sub?.remove?.();
  }
}

export const smsProvider: SmsProvider = new AndroidListenerProvider();
