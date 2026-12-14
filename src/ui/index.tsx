import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';

import * as Haptics from 'expo-haptics';

import { radius, space, toneColors, useTheme, type Tone } from '@/src/design/tokens';

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return (
    <View style={[{ backgroundColor: t.card, borderColor: t.border, borderRadius: radius.lg, borderWidth: 1, padding: space.lg }, style]}>
      {children}
    </View>
  );
}

export function Title({ children, size = 20 }: { children: React.ReactNode; size?: number }) {
  const t = useTheme();
  return <Text accessibilityRole="header" style={{ color: t.text, fontSize: size, fontWeight: '700' }}>{children}</Text>;
}

export function Body({ children, muted, style, numberOfLines }: { children: React.ReactNode; muted?: boolean; style?: any; numberOfLines?: number }) {
  const t = useTheme();
  return <Text numberOfLines={numberOfLines} style={[{ color: muted ? t.muted : t.text, fontSize: 15, lineHeight: 21 }, style]}>{children}</Text>;
}

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const t = useTheme();
  const c = toneColors(t, tone);
  return (
    <View style={{ backgroundColor: c.bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' }}>
      <Text style={{ color: c.fg, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

export function Button({ title, onPress, loading, disabled, variant = 'primary' }: {
  title: string; onPress: () => void; loading?: boolean; disabled?: boolean; variant?: 'primary' | 'outline' | 'danger';
}) {
  const t = useTheme();
  const bg = variant === 'primary' ? t.primary : variant === 'danger' ? t.danger : 'transparent';
  const fg = variant === 'outline' ? t.primary : variant === 'danger' ? '#fff' : t.onPrimary;
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); onPress(); }}
      style={({ pressed }) => [{
        backgroundColor: bg, borderColor: t.primary, borderWidth: variant === 'outline' ? 1.5 : 0, borderRadius: radius.pill,
        minHeight: 52, paddingHorizontal: space.xl, alignItems: 'center', justifyContent: 'center',
        opacity: off ? 0.5 : 1, transform: [{ scale: pressed ? 0.97 : 1 }],
      }]}>
      {loading ? <ActivityIndicator color={fg} /> : <Text style={{ color: fg, fontWeight: '800', fontSize: 16 }}>{title}</Text>}
    </Pressable>
  );
}

export function Input(props: TextInputProps) {
  const t = useTheme();
  return (
    <TextInput
      placeholderTextColor={t.muted}
      {...props}
      style={[{ backgroundColor: 'rgba(255,255,255,0.08)', borderColor: t.border, borderWidth: 1, borderRadius: radius.lg, color: t.text, padding: space.md, fontSize: 16, minHeight: 48 }, props.style]}
    />
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!active }} onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={{ backgroundColor: active ? t.primary : t.card, borderColor: t.border, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, minHeight: 36, justifyContent: 'center', marginRight: 8 }}>
      <Text style={{ color: active ? t.onPrimary : t.text, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: React.ReactNode }) {
  return (
    <View style={{ alignItems: 'center', padding: space.xl, gap: space.sm }}>
      <Title size={18}>{title}</Title>
      <Body muted style={{ textAlign: 'center' }}>{message}</Body>
      {action}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const t = useTheme();
  return (
    <View accessibilityRole="alert" style={{ backgroundColor: t.dangerBg, borderRadius: radius.md, padding: space.lg, gap: space.sm }}>
      <Text style={{ color: t.danger, fontWeight: '700' }}>{message}</Text>
      {onRetry ? <Button title="Try again" variant="outline" onPress={onRetry} /> : null}
    </View>
  );
}

export function BarChart({ data }: { data: { label: string; count: number }[] }) {
  const t = useTheme();
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 90, gap: 8 }} accessibilityLabel="Threats detected in the last 7 days">
      {data.map((d, i) => (
        <View key={i} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ color: t.muted, fontSize: 11 }}>{d.count}</Text>
          <View style={{ width: '100%', height: Math.max(3, (d.count / max) * 56), backgroundColor: d.count ? t.accent : t.border, borderRadius: 4 }} />
          <Text style={{ color: t.muted, fontSize: 11, marginTop: 2 }}>{d.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
});

export function StatTile({ label, value, tone, delta }: { label: string; value: number; tone: Tone; delta?: string }) {
  const t = useTheme();
  const c = toneColors(t, tone);
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, borderColor: t.border, borderWidth: 1, borderRadius: radius.lg, padding: space.md, gap: 2 }}>
      <Text style={{ color: c.fg, fontSize: 13, fontWeight: '700' }}>{label}</Text>
      <Text style={{ color: t.text, fontSize: 26, fontWeight: '800' }}>{value}</Text>
      {delta ? <Text style={{ color: t.muted, fontSize: 11 }}>{delta}</Text> : null}
    </View>
  );
}

export function SummaryRow({ icon, title, sub, value, onPress }: { icon: string; title: string; sub?: string; value?: string; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Pressable disabled={!onPress} onPress={onPress} accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: 'rgba(255,255,255,0.05)', borderColor: t.border, borderWidth: 1, borderRadius: radius.lg, padding: space.md, opacity: pressed ? 0.8 : 1 })}>
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 18 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>{title}</Text>
        {sub ? <Text style={{ color: t.muted, fontSize: 12 }}>{sub}</Text> : null}
      </View>
      {value ? <Text style={{ color: t.accent, fontWeight: '800' }}>{value}</Text> : null}
    </Pressable>
  );
}
