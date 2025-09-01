import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { fetchTrivia } from '../services/trivia';
import { shuffle } from '../utils/shuffle';

const TIMED_SECONDS = 10;

export default function QuizScreen({ route, navigation }) {
  const amount = route?.params?.amount ?? 10;
  const category = route?.params?.category ?? null;
  const mode = route?.params?.mode ?? 'easy';

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState(null);

  // Timed mode state
  const [points, setPoints] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIMED_SECONDS);
  const [ended, setEnded] = useState(false); // locks progression per question
  const [forceReveal, setForceReveal] = useState(false); // show correct answer after timeout
  const qStartRef = useRef(Date.now());
  const timerRef = useRef(null);

  // Load questions
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await fetchTrivia(amount, category);
        setQuestions(data);
        setIndex(0);
        setSelected(null);
        setCorrect(0);
        setPoints(0);
        setEnded(false);
        setForceReveal(false);
        setTimeLeft(TIMED_SECONDS);
        qStartRef.current = Date.now();
      } catch (e) {
        console.warn(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [amount, category]);

  // Start/reset 
  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (mode !== 'timed') return;
    if (!questions[index]) return;

    qStartRef.current = Date.now();
    setTimeLeft(TIMED_SECONDS);
    setEnded(false);
    setSelected(null);
    setForceReveal(false);

    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - qStartRef.current) / 1000;
      const remaining = Math.max(0, TIMED_SECONDS - elapsed);
      setTimeLeft(Math.ceil(remaining));

      if (remaining <= 0 && !ended && !selected) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setEnded(true);
        setForceReveal(true);
        setTimeout(() => {
          advance(correct, points);
        }, 1000);
      }
    }, 200);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
   
  }, [index, mode, questions]);

  const q = questions[index];
  const options = useMemo(
    () => (q ? shuffle([q.correct_answer, ...q.incorrect_answers]) : []),
    [q]
  );

  // Progress and timer percentages
  const progress = questions.length ? (index + 1) / questions.length : 0;
  const timerPct =
    mode === 'timed'
      ? Math.max(0, Math.min(1, timeLeft / TIMED_SECONDS))
      : 0;

  // Scoring
  const bucketPoints = (elapsedSec) => {
    if (elapsedSec >= TIMED_SECONDS) return 0;
    const bucket = 10 - Math.floor(elapsedSec);
    return Math.max(1, Math.min(10, bucket));
  };

  const advance = (nextCorrect, nextPoints) => {
    const isLast = index + 1 >= questions.length;
    const metaCategoryName = category == null ? 'Random' : (category?.name || q?.category);
    const metaCategoryId = category?.id || null;

    if (isLast) {
      navigation.replace('Result', {
        total: questions.length,
        correct: nextCorrect,
        points: mode === 'timed' ? nextPoints : undefined,
        meta: { categoryId: metaCategoryId, categoryName: metaCategoryName, mode },
      });
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setEnded(false);
      setForceReveal(false);
    }
  };

  const onSelect = (option) => {
    if (selected || ended || forceReveal) return;
    setSelected(option);

    const isCorrect = option === q.correct_answer;
    const elapsed = (Date.now() - qStartRef.current) / 1000;

    let nextCorrect = correct;
    let nextPoints = points;
    if (isCorrect) nextCorrect = correct + 1;
    if (mode === 'timed' && isCorrect) nextPoints = points + bucketPoints(elapsed);

    setCorrect(nextCorrect);
    if (mode === 'timed') setPoints(nextPoints);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setEnded(true);
    setTimeout(() => {
      advance(nextCorrect, nextPoints);
    }, 700);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10, color: '#fff' }}>Loading questions…</Text>
      </View>
    );
  }

  if (!q) {
    return (
      <View style={styles.center}>
        <Text style={{ color: '#fff' }}>No questions found. Try again.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* TIMER at the top (timed mode only) */}
        {mode === 'timed' && (
          <View style={styles.timerWrap}>
            <View style={styles.timerTrack}>
              <View style={[styles.timerFill, { width: `${timerPct * 100}%` }]} />
            </View>
            <Text style={styles.timerText}>{timeLeft}s</Text>
          </View>
        )}

        {/* Centered content */}
        <View style={styles.centerWrap}>
          {/* Question number (separate and larger, above the card) */}
          <Text style={styles.questionIndex}>
            Question {index + 1} / {questions.length}
          </Text>

          {/* White card with bigger size */}
          <View style={styles.questionCard}>
            {!!(category?.name || q?.category) && (
              <Text style={styles.categoryText}>
                {category?.name || q?.category}
              </Text>
            )}
            <Text style={styles.question}>{q.question}</Text>
          </View>

          {options.map((opt) => {
            const isChosen = selected === opt;
            const isRight = opt === q.correct_answer;
            const showCorrect = (selected && isRight) || (forceReveal && isRight);
            const showWrongChosen = selected && isChosen && !isRight;

            return (
              <TouchableOpacity
                key={opt}
                style={[
                  styles.option,
                  showCorrect && styles.correct,
                  showWrongChosen && styles.wrong,
                ]}
                onPress={() => onSelect(opt)}
                disabled={!!selected || forceReveal}
              >
                <Text style={styles.optionText}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* PROGRESS at the bottom */}
        <View style={{ marginTop: 'auto' }}>
          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>
            <Text style={styles.progressText}>{Math.round(progress * 100)}%</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const BG = '#A865B5';
const TEXT = '#111827';
const MUTED = '#6b7280';
const BORDER = '#e5e7eb';

const styles = StyleSheet.create({
  // Layout
  safe: { flex: 1, backgroundColor: BG },
  container: { flex: 1, padding: 20, backgroundColor: BG },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },

  // Centered block (between timer and progress)
  centerWrap: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  questionIndex: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 100,
    marginTop: -100,
  },
  // white card around the text
  questionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER,
    paddingVertical: 24,
    paddingHorizontal: 20,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
    minHeight: 140,
    justifyContent: 'center',
  },
  categoryText: { 
    color: MUTED, 
    marginBottom: 8, 
    textAlign: 'center',
    fontWeight: '600' 
  },

  // Timer
  timerWrap: { marginBottom: 8 },
  timerTrack: {
    height: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 9999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: BORDER,
  },
  timerFill: { height: '100%', backgroundColor: '#ef4444' },
  timerText: { alignSelf: 'flex-end', marginTop: 4, fontWeight: '700', color: '#fff' },
  question: { fontSize: 20, 
    fontWeight: '800', 
    color: TEXT, 
    textAlign: 'center', 
    marginBottom: 20 
  },
  option: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 10,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  optionText: { fontSize: 16, color: TEXT, textAlign: 'center' },
  correct: { backgroundColor: '#d1fae5', borderColor: '#10b981' },
  wrong: { backgroundColor: '#fee2e2', borderColor: '#ef4444' },

  // Progress (bottom)
  progressWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressTrack: {
    flex: 1,
    height: 10,
    backgroundColor: '#eef2ff',
    borderRadius: 9999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  progressFill: { height: '100%', backgroundColor: TEXT },
  progressText: { width: 50, textAlign: 'right', fontWeight: '600', color: '#fff' },
});
