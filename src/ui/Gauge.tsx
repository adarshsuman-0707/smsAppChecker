import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/src/design/tokens';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Animated 270° ring gauge. value: 0-100 or null (empty state). */
export function Gauge({ value, label, sub, size = 220 }: { value: number | null; label: string; sub: string; size?: number }) {
  const t = useTheme();
  const stroke = 16;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const arc = circ * 0.75;
  const anim = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const id = anim.addListener(({ value: v }) => setShown(Math.round(v)));
    Animated.timing(anim, { toValue: value ?? 0, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [value, anim]);

  const offset = anim.interpolate({ inputRange: [0, 100], outputRange: [arc, 0] });
  const color = value === null ? t.muted : value >= 80 ? t.success : value >= 50 ? t.warning : t.danger;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessible accessibilityLabel={`${label}: ${value ?? 'no data'}`}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '135deg' }] }}>
        <Defs>
          <LinearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={t.accent} />
            <Stop offset="1" stopColor={color} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.10)" strokeWidth={stroke} fill="none" strokeDasharray={`${arc} ${circ}`} strokeLinecap="round" />
        <AnimatedCircle cx={size / 2} cy={size / 2} r={r} stroke="url(#g)" strokeWidth={stroke} fill="none"
          strokeDasharray={`${arc} ${circ}`} strokeDashoffset={offset as any} strokeLinecap="round" />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        <Text style={{ color: t.text, fontSize: 52, fontWeight: '800' }}>{value === null ? '—' : shown}</Text>
        <Text style={{ color: t.muted, fontSize: 13 }}>{label}</Text>
        <Text style={{ color, fontSize: 12, fontWeight: '700', marginTop: 2 }}>{sub}</Text>
      </View>
    </View>
  );
}
