import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';

import { space, useTheme } from '@/src/design/tokens';
import { settings } from '@/src/services/storage/settings';
import { Body } from '@/src/ui';
import { GradientFill } from '@/src/ui/GradientFill';

export default function Onboarding() {
  const t = useTheme();
  const router = useRouter();
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ])).start();
  }, [pulse]);

  const go = async () => { await settings.setConsent(true); router.replace('/(tabs)'); };
  const ring = (n: number) => ({
    position: 'absolute' as const, width: 120 + n * 56, height: 120 + n * 56, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(56,189,248,0.35)',
    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.6 - n * 0.12] }),
    transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] }) }],
  });

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <GradientFill colors={['#10B981', '#0B5D57', '#06223F', '#040A18']} locations={[0, 0.25, 0.6, 1]} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl }}>
        <View style={{ width: 260, height: 260, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={ring(2)} /><Animated.View style={ring(1)} /><Animated.View style={ring(0)} />
          <View style={{ width: 96, height: 96, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.25)', borderWidth: 1, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="shield-check" size={56} color={t.success} />
          </View>
        </View>
        <Text style={{ color: t.text, fontSize: 32, fontWeight: '800', textAlign: 'center', marginTop: space.lg }}>SMS Spam Shield</Text>
        <Body muted style={{ textAlign: 'center', marginTop: space.sm }}>
          Catch spam, phishing and Indian scams (UPI, KYC, OTP, lottery) before they catch you.
        </Body>
        <View style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderColor: t.border, borderWidth: 1, borderRadius: 20, padding: space.lg, marginTop: space.xl, gap: 6 }}>
          <Text style={{ color: t.text, fontWeight: '700' }}>Your privacy</Text>
          <Body muted>• Text you scan is sent over HTTPS to our server for analysis and is not stored there.</Body>
          <Body muted>• History stays only on this phone; delete it anytime.</Body>
          <Body muted>• Automatic SMS checking is optional and off by default.</Body>
        </View>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Continue" onPress={go}
        style={({ pressed }) => ({ alignSelf: 'center', marginBottom: 48, width: 68, height: 68, borderRadius: 34, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.94 : 1 }] })}>
        <MaterialCommunityIcons name="arrow-right" size={30} color={t.onPrimary} />
      </Pressable>
    </View>
  );
}
