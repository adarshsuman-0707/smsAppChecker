import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { space, useTheme } from '@/src/design/tokens';
import { GradientFill } from './GradientFill';

export function Backdrop() {
  const t = useTheme();
  return <GradientFill colors={[t.gradTop, t.gradMid, t.gradBottom]} locations={[0, 0.35, 0.8]} />;
}

/** Full-screen gradient backdrop (teal glow top -> deep navy) like the design reference. */
export function Screen({ children, scroll = true, padTop = 56 }: { children: React.ReactNode; scroll?: boolean; padTop?: number }) {
  const t = useTheme();
  const inner = scroll ? (
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
      contentContainerStyle={{ padding: space.lg, paddingTop: padTop, paddingBottom: 40, gap: space.lg }}>
      {children}
    </ScrollView>
  ) : (
    <View style={{ flex: 1, padding: space.lg, paddingTop: padTop }}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <GradientFill colors={[t.gradTop, t.gradMid, t.gradBottom]} locations={[0, 0.35, 0.8]} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>{inner}</KeyboardAvoidingView>
    </View>
  );
}
