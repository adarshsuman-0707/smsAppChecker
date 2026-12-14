jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('@/src/services/analysis/analyzer', () => ({ analyzeMessage: jest.fn() }));
jest.mock('react-native-android-sms-listener', () => ({ addListener: jest.fn() }), { virtual: true });

import { analyzeMessage } from '@/src/services/analysis/analyzer';
import { handleIncoming } from '@/src/services/sms/monitor';
import { scanStore } from '@/src/services/storage/scanStore';

const ok = (prediction: string) => ({ prediction, category: null, riskScore: null, reasons: [] });

beforeEach(async () => { await scanStore.clear(); jest.clearAllMocks(); });

it('stores and notifies on spam', async () => {
  (analyzeMessage as jest.Mock).mockResolvedValue(ok('spam'));
  const notify = jest.fn();
  await handleIncoming({ sender: 'AX-BANK', body: 'win lottery', receivedAt: Date.now() }, notify);
  expect(notify).toHaveBeenCalledTimes(1);
  expect((await scanStore.list())[0]).toMatchObject({ source: 'sms', prediction: 'spam', sender: 'AX-BANK' });
});

it('does not notify on safe messages', async () => {
  (analyzeMessage as jest.Mock).mockResolvedValue(ok('ham'));
  const notify = jest.fn();
  await handleIncoming({ sender: 'Mom', body: 'dinner?', receivedAt: Date.now() }, notify);
  expect(notify).not.toHaveBeenCalled();
});

it('does not store an unscanned message when the backend is down', async () => {
  (analyzeMessage as jest.Mock).mockRejectedValue(new Error('network'));
  await handleIncoming({ sender: 'x', body: 'hello', receivedAt: Date.now() }, jest.fn());
  expect(await scanStore.list()).toHaveLength(0);
});

it('de-duplicates a double-fired SMS', async () => {
  (analyzeMessage as jest.Mock).mockResolvedValue(ok('ham'));
  const m = { sender: 's', body: 'same', receivedAt: Date.now() };
  await handleIncoming(m, jest.fn()); await handleIncoming(m, jest.fn());
  expect(await scanStore.list()).toHaveLength(1);
});
