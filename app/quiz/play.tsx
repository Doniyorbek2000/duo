import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInRight, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Lanterns, MosqueSilhouette, StarField } from '@/components/Decor';
import { IconButton, PrimaryButton } from '@/components/ui';
import { QUIZ_TOPICS, isQuizTopic, pickQuizRound, type QuizTopic } from '@/data/quiz';
import type { QuizQuestion } from '@/data/types';
import { haptic } from '@/lib/haptics';
import { CONTENT_MAX_WIDTH } from '@/lib/useLayout';
import { useAppStore } from '@/store/useAppStore';
import { FONTS, ForcePalette, RADIUS, SPACE } from '@/theme';

const ROUND_SIZE = 10;
const SECONDS_PER_QUESTION = 20;
const LETTERS = ['A', 'B', 'C'] as const;

type QuizStyle = 'lantern' | 'mosque';
type Phase = 'question' | 'feedback' | 'result';

interface StyleTokens {
  gradient: readonly [string, string, string];
  accent: string;
  accentText: string;
  option: string;
  optionBorder: string;
  optionText: string;
  letter: string;
  letterText: string;
  card: string;
  cardBorder: string;
}

const STYLES: Record<QuizStyle, StyleTokens> = {
  lantern: {
    gradient: ['#0F4A35', '#0A3326', '#051A13'],
    accent: '#F3D27A',
    accentText: '#1C1608',
    option: '#FFFDF5',
    optionBorder: 'rgba(255,255,255,0.0)',
    optionText: '#123326',
    letter: '#1F7A5C',
    letterText: '#FFFFFF',
    card: 'rgba(255,255,255,0.08)',
    cardBorder: 'rgba(243,210,122,0.35)',
  },
  mosque: {
    gradient: ['#4A2D14', '#2E1B0C', '#160D06'],
    accent: '#E9C46A',
    accentText: '#1C1608',
    option: 'rgba(255, 236, 196, 0.08)',
    optionBorder: 'rgba(233,196,106,0.55)',
    optionText: '#FFF3D6',
    letter: '#E9C46A',
    letterText: '#2E1B0C',
    card: 'rgba(0,0,0,0.25)',
    cardBorder: 'rgba(233,196,106,0.4)',
  },
};

const CORRECT = '#2FB37A';
const WRONG = '#E2604B';

function verdict(score: number, total: number): { title: string; message: string; stars: number } {
  const ratio = total > 0 ? score / total : 0;
  if (ratio === 1) return { title: 'Mukammal!', message: "Barcha savollarga to'g'ri javob berdingiz. Alloh ilmingizni ziyoda qilsin!", stars: 3 };
  if (ratio >= 0.7) return { title: 'Ajoyib!', message: 'Bilimingiz mustahkam. Yana bir bor urinib, mukammal natijaga erishing.', stars: 3 };
  if (ratio >= 0.4) return { title: 'Yaxshi', message: "Yomon emas! Izohlarni o'qib, bilimingizni oshiring.", stars: 2 };
  return { title: "Davom eting", message: "«Ilm talab qilish har bir musulmonga farzdir» (Ibn Moja, 224). Har bir o'yin — yangi bilim.", stars: 1 };
}

export default function QuizPlayScreen() {
  return (
    <ForcePalette mode="dark">
      <QuizPlay />
    </ForcePalette>
  );
}

function QuizPlay() {
  const params = useLocalSearchParams<{ style?: string; topic?: string }>();
  const quizStyle: QuizStyle = params.style === 'mosque' ? 'mosque' : 'lantern';
  const topic: QuizTopic | undefined = typeof params.topic === 'string' && isQuizTopic(params.topic) ? params.topic : undefined;
  const topicTitle = topic ? QUIZ_TOPICS.find((item) => item.id === topic)?.title : undefined;
  const tokens = STYLES[quizStyle];
  const insets = useSafeAreaInsets();
  const recordQuiz = useAppStore((state) => state.recordQuiz);

  const [round, setRound] = useState<QuizQuestion[]>(() => pickQuizRound(ROUND_SIZE, Math.random, topic));
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('question');
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_QUESTION);
  const recorded = useRef(false);

  const question = round[index];

  const reveal = useCallback(
    (choice: number | null) => {
      if (!question) return;
      const correct = choice === question.answer;
      setSelected(choice);
      setPhase('feedback');
      if (correct) {
        haptic.success();
        setScore((value) => value + 1);
        setStreak((value) => value + 1);
      } else {
        haptic.error();
        setStreak(0);
      }
    },
    [question],
  );

  useEffect(() => {
    if (phase !== 'question') return;
    const id = setInterval(() => setTimeLeft((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(id);
  }, [phase, index]);

  useEffect(() => {
    if (phase === 'question' && timeLeft === 0) reveal(null);
  }, [phase, reveal, timeLeft]);

  useEffect(() => {
    if (phase === 'result' && !recorded.current) {
      recorded.current = true;
      recordQuiz(score);
    }
  }, [phase, recordQuiz, score]);

  const next = () => {
    if (index + 1 >= round.length) {
      setPhase('result');
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
    setTimeLeft(SECONDS_PER_QUESTION);
    setPhase('question');
  };

  const replay = () => {
    recorded.current = false;
    setRound(pickQuizRound(ROUND_SIZE, Math.random, topic));
    setIndex(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setTimeLeft(SECONDS_PER_QUESTION);
    setPhase('question');
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/quiz'));
  const timerRatio = timeLeft / SECONDS_PER_QUESTION;
  const timerColor = timeLeft <= 5 ? WRONG : tokens.accent;

  return (
    <View style={styles.root}>
      <LinearGradient colors={tokens.gradient} style={StyleSheet.absoluteFill} />
      <StarField count={quizStyle === 'lantern' ? 50 : 30} seed={quizStyle === 'lantern' ? 11 : 23} opacity={0.55} />
      {quizStyle === 'lantern' ? (
        <View style={[styles.lanterns, { top: insets.top + 52 }]} pointerEvents="none">
          <Lanterns height={90} />
        </View>
      ) : (
        <View style={styles.mosque} pointerEvents="none">
          <MosqueSilhouette height={150} color="#0E0804" opacity={0.95} />
        </View>
      )}

      <View style={[styles.topBar, { paddingTop: insets.top + SPACE.sm }]}>
        <IconButton icon="close" accessibilityLabel="Chiqish" onPress={close} />
        <View style={styles.topCenter}>
          <AppText variant="overline" style={{ color: tokens.accent }}>
            {topicTitle ?? 'Aralash savollar'}
          </AppText>
          {phase !== 'result' ? (
            <AppText variant="heading" style={styles.white}>
              {index + 1} / {round.length}
            </AppText>
          ) : null}
        </View>
        <View style={[styles.scorePill, { borderColor: tokens.cardBorder }]}>
          <Ionicons name="star" size={14} color={tokens.accent} />
          <AppText variant="label" style={styles.white}>
            {score}
          </AppText>
        </View>
      </View>

      {phase === 'result' ? (
        <ResultView
          score={score}
          total={round.length}
          tokens={tokens}
          onReplay={replay}
          onClose={close}
          bottomInset={insets.bottom}
        />
      ) : question ? (
        <ScrollView
          contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + SPACE.xxl + (quizStyle === 'mosque' ? 90 : 0) }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.timerRow}>
            <View style={[styles.timerTrack, { backgroundColor: 'rgba(255,255,255,0.12)' }]}>
              <View style={[styles.timerFill, { width: `${timerRatio * 100}%`, backgroundColor: timerColor }]} />
            </View>
            <View style={[styles.timerBadge, { borderColor: timerColor }]}>
              <Ionicons name="timer-outline" size={14} color={timerColor} />
              <AppText variant="label" style={[styles.timerText, { color: timerColor }]}>
                {timeLeft}
              </AppText>
            </View>
          </View>

          <Animated.View
            key={question.id}
            entering={FadeInRight.duration(320)}
            style={[styles.questionCard, { backgroundColor: tokens.card, borderColor: tokens.cardBorder }]}
          >
            {streak >= 3 ? (
              <View style={[styles.streak, { backgroundColor: tokens.accent }]}>
                <Ionicons name="flame" size={13} color={tokens.accentText} />
                <AppText variant="caption" style={{ color: tokens.accentText }}>
                  {streak} ketma-ket!
                </AppText>
              </View>
            ) : null}
            <AppText style={styles.questionText}>{question.question}</AppText>
          </Animated.View>

          <View style={styles.options}>
            {question.options.map((option, optionIndex) => {
              const isAnswer = optionIndex === question.answer;
              const isPicked = optionIndex === selected;
              const revealed = phase === 'feedback';
              const background = revealed && isAnswer ? CORRECT : revealed && isPicked ? WRONG : tokens.option;
              const border = revealed && (isAnswer || isPicked) ? background : tokens.optionBorder;
              const textColor = revealed && (isAnswer || isPicked) ? '#FFFFFF' : tokens.optionText;
              return (
                <Animated.View key={`${question.id}-${option}`} entering={FadeInDown.duration(300).delay(80 + optionIndex * 70)}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${LETTERS[optionIndex]}: ${option}`}
                    accessibilityState={{ disabled: revealed, selected: isPicked }}
                    disabled={revealed}
                    onPress={() => reveal(optionIndex)}
                    style={({ pressed }) => [
                      styles.option,
                      { backgroundColor: background, borderColor: border, opacity: revealed && !isAnswer && !isPicked ? 0.55 : 1 },
                      pressed && styles.pressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.letter,
                        { backgroundColor: revealed && (isAnswer || isPicked) ? 'rgba(255,255,255,0.25)' : tokens.letter },
                      ]}
                    >
                      <AppText variant="bodyStrong" style={{ color: revealed && (isAnswer || isPicked) ? '#FFFFFF' : tokens.letterText }}>
                        {LETTERS[optionIndex]}
                      </AppText>
                    </View>
                    <AppText variant="bodyStrong" style={[styles.optionText, { color: textColor }]}>
                      {option}
                    </AppText>
                    {revealed && isAnswer ? <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" /> : null}
                    {revealed && isPicked && !isAnswer ? <Ionicons name="close-circle" size={22} color="#FFFFFF" /> : null}
                  </Pressable>
                </Animated.View>
              );
            })}
          </View>

          {phase === 'feedback' ? (
            <Animated.View entering={FadeIn.duration(300)} style={[styles.explanation, { borderColor: tokens.cardBorder }]}>
              <View style={styles.explanationHead}>
                <Ionicons
                  name={selected === question.answer ? 'checkmark-circle' : selected === null ? 'time' : 'information-circle'}
                  size={18}
                  color={selected === question.answer ? CORRECT : tokens.accent}
                />
                <AppText variant="bodyStrong" style={styles.white}>
                  {selected === question.answer ? "To'g'ri!" : selected === null ? 'Vaqt tugadi' : "Noto'g'ri"}
                </AppText>
              </View>
              <AppText style={styles.explanationText}>{question.explanation}</AppText>
              <PrimaryButton
                label={index + 1 >= round.length ? 'Natijani ko\'rish' : 'Keyingi savol'}
                icon={index + 1 >= round.length ? 'trophy' : 'arrow-forward'}
                onPress={next}
                style={styles.nextButton}
              />
            </Animated.View>
          ) : null}
        </ScrollView>
      ) : null}
    </View>
  );
}

function ResultView({
  score,
  total,
  tokens,
  onReplay,
  onClose,
  bottomInset,
}: {
  score: number;
  total: number;
  tokens: StyleTokens;
  onReplay: () => void;
  onClose: () => void;
  bottomInset: number;
}) {
  const result = verdict(score, total);
  return (
    <View style={[styles.result, { paddingBottom: bottomInset + SPACE.xxl }]}>
      <Animated.View entering={ZoomIn.duration(420)} style={[styles.trophy, { backgroundColor: tokens.accent }]}>
        <Ionicons name="trophy" size={44} color={tokens.accentText} />
      </Animated.View>
      <View style={styles.stars}>
        {[0, 1, 2].map((star) => (
          <Animated.View key={star} entering={ZoomIn.duration(300).delay(300 + star * 160)}>
            <Ionicons name={star < result.stars ? 'star' : 'star-outline'} size={30} color={tokens.accent} />
          </Animated.View>
        ))}
      </View>
      <Animated.View entering={FadeInDown.duration(400).delay(200)} style={styles.resultText}>
        <AppText variant="display" center style={styles.white}>
          {result.title}
        </AppText>
        <AppText center style={[styles.resultScore, { color: tokens.accent }]}>
          {score} / {total}
        </AppText>
        <AppText center style={styles.explanationText}>
          {result.message}
        </AppText>
      </Animated.View>
      <View style={styles.resultButtons}>
        <PrimaryButton label="Qayta o'ynash" icon="refresh" onPress={onReplay} />
        <PrimaryButton label="Chiqish" variant="ghost" onPress={onClose} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#06211A' },
  white: { color: '#FFFFFF' },
  pressed: { transform: [{ scale: 0.98 }] },
  lanterns: { position: 'absolute', left: 0, right: 0, opacity: 0.85 },
  mosque: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, paddingHorizontal: SPACE.lg, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  topCenter: { flex: 1, alignItems: 'center' },
  scorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  body: { paddingHorizontal: SPACE.lg, paddingTop: SPACE.xl, gap: SPACE.lg, width: '100%', maxWidth: 640, alignSelf: 'center' },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  timerTrack: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  timerFill: { height: 6, borderRadius: 3 },
  timerBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill, borderWidth: 1 },
  timerText: { fontVariant: ['tabular-nums'], minWidth: 18, textAlign: 'center' },
  questionCard: { borderRadius: RADIUS.xl, borderWidth: 1, padding: SPACE.xl, minHeight: 150, justifyContent: 'center' },
  streak: {
    position: 'absolute',
    top: -12,
    right: SPACE.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  questionText: { color: '#FFFFFF', fontFamily: FONTS.uiBold, fontSize: 21, lineHeight: 30, textAlign: 'center' },
  options: { gap: SPACE.md },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: SPACE.lg,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    minHeight: 58,
  },
  letter: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  optionText: { flex: 1 },
  explanation: { borderRadius: RADIUS.lg, borderWidth: 1, padding: SPACE.lg, gap: SPACE.sm, backgroundColor: 'rgba(0,0,0,0.28)' },
  explanationHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  explanationText: { color: 'rgba(255,255,255,0.86)' },
  nextButton: { marginTop: SPACE.sm },
  result: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACE.xl, gap: SPACE.lg, width: '100%', maxWidth: 560, alignSelf: 'center' },
  trophy: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  stars: { flexDirection: 'row', gap: SPACE.sm },
  resultText: { gap: SPACE.sm, alignItems: 'center' },
  resultScore: { fontFamily: FONTS.display, fontSize: 40, lineHeight: 48 },
  resultButtons: { alignSelf: 'stretch', gap: SPACE.md, marginTop: SPACE.md },
});
