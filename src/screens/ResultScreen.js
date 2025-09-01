import React, { useEffect } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';

export default function ResultScreen({ route, navigation }) {
  const { user } = useAuth();
  const username = user?.username || 'default';
  const { total = 0, correct = 0, points, meta = {} } = route.params || {};
  const accuracy = total ? Math.round((correct / total) * 100) : 0;

  useEffect(() => {
    (async () => {
      await AsyncStorage.setItem(`lastScore:${username}`, JSON.stringify({ total, correct, points }));
      const raw = await AsyncStorage.getItem(`history:${username}`);
      const history = raw ? JSON.parse(raw) : [];
      history.unshift({ ts: Date.now(), total, correct, points, meta });
      await AsyncStorage.setItem(`history:${username}`, JSON.stringify(history));
    })();
  }, [total, correct, points, meta, username]);

  const retrySame = () => {
    const category = meta?.categoryId ? { id: meta.categoryId, name: meta.categoryName } : null;
    navigation.replace('Quiz', {
      mode: meta?.mode || 'easy',
      amount: total || 10,
      category,
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Place "Quiz Results" BETWEEN the top and the card */}
        <Text style={styles.title}>Quiz Results</Text>

        {/* Center the card + actions vertically */}
        <View style={styles.centerWrap}>
          {/* Score Card */}
          <View style={styles.card}>
            <View style={styles.scoreRow}>
              <View style={styles.scoreCircle}>
                <Text style={styles.scoreMain}>{correct}</Text>
                <Text style={styles.scoreSub}>/ {total}</Text>
              </View>

              <View style={styles.summaryRight}>
                {!!meta?.categoryName && (
                  <View style={styles.pill}>
                    <Text style={styles.pillTextDark}>{meta.categoryName}</Text>
                  </View>
                )}
                {points != null && (
                  <View style={[styles.pill, styles.pillAccent]}>
                    <Text style={styles.pillTextLight}>{points} pts</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Accuracy bar */}
            <View style={styles.accuracyWrap}>
              <View style={styles.accuracyTrack}>
                <View style={[styles.accuracyFill, { width: `${accuracy}%` }]} />
              </View>
              <Text style={styles.accuracyText}>{accuracy}% accuracy</Text>
            </View>

            {/* Details */}
            <View style={styles.detailsRow}>
              <View style={styles.detailBox}>
                <Text style={styles.detailLabel}>Correct</Text>
                <Text style={styles.detailValue}>{correct}</Text>
              </View>
              <View style={styles.detailSep} />
              <View style={styles.detailBox}>
                <Text style={styles.detailLabel}>Total</Text>
                <Text style={styles.detailValue}>{total}</Text>
              </View>
              <View style={styles.detailSep} />
              <View style={styles.detailBox}>
                <Text style={styles.detailLabel}>When</Text>
                <Text style={styles.detailValueSmall}>{new Date().toLocaleString()}</Text>
              </View>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={retrySame}>
              <Text style={styles.btnPrimaryText}>Try Again</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={() => navigation.popToTop()}>
              <Text style={styles.btnGhostText}>Back to Home</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, styles.btnGhost]}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Stats' })}
            >
              <Text style={styles.btnGhostText}>View Stats</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const BG = '#A865B5';
const CARD_BG = '#ffffff';
const BORDER = '#e5e7eb';
const TEXT_DARK = '#111827';

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  container: { flex: 1, padding: 24, backgroundColor: BG },

  // Title sits between the top and the centered card
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 50,
    marginBottom: -40,
  },

  // Centers the card + actions vertically (title stays above)
  centerWrap: {
    flex: 1,
    justifyContent: 'center',
  },

  card: {
    backgroundColor: CARD_BG,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 520,
  },

  scoreRow: { flexDirection: 'row', alignItems: 'center' },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 8,
    borderColor: TEXT_DARK,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  scoreMain: { fontSize: 40, fontWeight: '900', color: TEXT_DARK, lineHeight: 42 },
  scoreSub: { fontSize: 18, color: '#6b7280', marginTop: 2 },

  summaryRight: { marginLeft: 16, flex: 1, gap: 8, flexWrap: 'wrap', flexDirection: 'row' },
  pill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: '#f3f4f6',
  },
  pillAccent: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  pillTextDark: { color: TEXT_DARK, fontWeight: '600' },
  pillTextLight: { color: '#fff', fontWeight: '800' },

  accuracyWrap: { marginTop: 16 },
  accuracyTrack: {
    height: 12,
    backgroundColor: '#eef2ff',
    borderRadius: 9999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  accuracyFill: { height: '100%', backgroundColor: TEXT_DARK },
  accuracyText: { marginTop: 6, fontWeight: '700', color: TEXT_DARK },

  detailsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginTop: 16,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    overflow: 'hidden',
  },
  detailBox: { flex: 1, padding: 12, backgroundColor: '#fff' },
  detailLabel: { color: '#6b7280', fontSize: 12, marginBottom: 4 },
  detailValue: { fontSize: 18, fontWeight: '800', color: TEXT_DARK },
  detailValueSmall: { fontSize: 14, fontWeight: '700', color: TEXT_DARK },
  detailSep: { width: 1, backgroundColor: BORDER },

  actions: {
    marginTop: 16,
    gap: 10,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 520,
  },
  btn: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  btnPrimary: { backgroundColor: TEXT_DARK, borderColor: TEXT_DARK },
  btnPrimaryText: { color: '#fff', fontWeight: '800' },
  btnGhost: { backgroundColor: '#fff', borderColor: BORDER },
  btnGhostText: { color: TEXT_DARK, fontWeight: '800' },
});
