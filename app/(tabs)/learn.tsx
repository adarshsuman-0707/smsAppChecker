import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { LESSONS, QUIZ } from '@/src/features/learn';
import { space, useTheme } from '@/src/design/tokens';
import { Body, Button, Card, Chip, SummaryRow, Title } from '@/src/ui';
import { Screen } from '@/src/ui/Screen';

const BEST = 'quiz.best.v1';

function Lessons() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <View style={{ gap: space.md }}>
      {LESSONS.map((l) => (
        <View key={l.id} style={{ gap: space.sm }}>
          <SummaryRow icon={l.icon} title={l.title} sub={l.summary} value={open === l.id ? '▲' : '▼'} onPress={() => setOpen(open === l.id ? null : l.id)} />
          {open === l.id ? <Card>{l.points.map((p, i) => <Body key={i} style={{ marginBottom: 6 }}>• {p}</Body>)}</Card> : null}
        </View>
      ))}
    </View>
  );
}

function Quiz() {
  const t = useTheme();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => { AsyncStorage.getItem(BEST).then((v) => v && setBest(Number(v))); }, []);

  const q = QUIZ[i];
  const choose = (n: number) => {
    if (picked !== null) return;
    setPicked(n);
    const ok = n === q.answer;
    if (ok) setScore((s) => s + 1);
    Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
  };
  const next = async () => {
    if (i + 1 < QUIZ.length) { setI(i + 1); setPicked(null); return; }
    setDone(true);
    if (best === null || score > best) { setBest(score); await AsyncStorage.setItem(BEST, String(score)); }
  };
  const restart = () => { setI(0); setPicked(null); setScore(0); setDone(false); };

  if (done) {
    const pct = Math.round((score / QUIZ.length) * 100);
    return (
      <Card style={{ alignItems: 'center', gap: space.md }}>
        <Text style={{ fontSize: 44 }}>{pct >= 75 ? '🏆' : pct >= 50 ? '👍' : '📘'}</Text>
        <Title size={24}>{score} / {QUIZ.length}</Title>
        <Body muted style={{ textAlign: 'center' }}>{pct >= 75 ? 'Great! You can spot most scams.' : 'Review the lessons and try again.'}{best !== null ? `  Best: ${best}/${QUIZ.length}` : ''}</Body>
        <Button title="Try again" onPress={restart} />
      </Card>
    );
  }
  return (
    <Card style={{ gap: space.md }}>
      <Body muted>Question {i + 1} of {QUIZ.length} · Score {score}</Body>
      <Title size={18}>{q.q}</Title>
      {q.options.map((o, n) => {
        const state = picked === null ? 'idle' : n === q.answer ? 'right' : n === picked ? 'wrong' : 'idle';
        const bg = state === 'right' ? t.successBg : state === 'wrong' ? t.dangerBg : 'rgba(255,255,255,0.06)';
        const bd = state === 'right' ? t.success : state === 'wrong' ? t.danger : t.border;
        return (
          <Pressable key={n} accessibilityRole="button" onPress={() => choose(n)} style={{ backgroundColor: bg, borderColor: bd, borderWidth: 1, borderRadius: 16, padding: space.md, minHeight: 48, justifyContent: 'center' }}>
            <Text style={{ color: t.text, fontSize: 15 }}>{o}</Text>
          </Pressable>
        );
      })}
      {picked !== null ? (
        <>
          <Body muted>{picked === q.answer ? '✅ ' : '❌ '}{q.why}</Body>
          <Button title={i + 1 < QUIZ.length ? 'Next' : 'See result'} onPress={next} />
        </>
      ) : null}
    </Card>
  );
}

export default function Learn() {
  const [tab, setTab] = useState<'lessons' | 'quiz'>('lessons');
  return (
    <Screen>
      <Title size={26}>Scam Academy</Title>
      <View style={{ flexDirection: 'row' }}>
        <Chip label="📚 Lessons" active={tab === 'lessons'} onPress={() => setTab('lessons')} />
        <Chip label="🧠 Quiz" active={tab === 'quiz'} onPress={() => setTab('quiz')} />
      </View>
      {tab === 'lessons' ? <Lessons /> : <Quiz />}
    </Screen>
  );
}
