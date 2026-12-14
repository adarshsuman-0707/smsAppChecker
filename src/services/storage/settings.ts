import AsyncStorage from '@react-native-async-storage/async-storage';

const K = { consent: 'settings.consent.v1', monitor: 'settings.smsMonitor.v1' };

export const settings = {
  async hasConsent() { return (await AsyncStorage.getItem(K.consent)) === '1'; },
  async setConsent(v: boolean) { v ? await AsyncStorage.setItem(K.consent, '1') : await AsyncStorage.removeItem(K.consent); },
  async isMonitorEnabled() { return (await AsyncStorage.getItem(K.monitor)) === '1'; },
  async setMonitorEnabled(v: boolean) { await AsyncStorage.setItem(K.monitor, v ? '1' : '0'); },
};
