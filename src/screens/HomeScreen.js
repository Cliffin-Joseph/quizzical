import React, { useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';

const QUESTION_OPTIONS = [10, 15, 20, 30];

export default function HomeScreen({ navigation }) {
  const [amount, setAmount] = useState(QUESTION_OPTIONS[0]);

  const goToCategorySelect = (mode) => {
    navigation.navigate('CategorySelect', { mode, amount });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Big centered logo hero */}
        <View style={styles.hero}>
          <Image
            source={require('../../assets/quizzical-nobg.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Question amount chips */}
        <View style={styles.card}>
          <Text style={styles.label}>Select Number of Questions</Text>
          <View style={styles.chipsWrap}>
            {QUESTION_OPTIONS.map((n) => {
              const selected = n === amount;
              return (
                <TouchableOpacity
                  key={n}
                  onPress={() => setAmount(n)}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{n}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Mode buttons */}
          <TouchableOpacity
            style={[styles.btn, styles.btnPrimary]}
            onPress={() => goToCategorySelect('easy')}
          >
            <Text style={styles.btnPrimaryText}>Start Easy Quiz</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, styles.btnOutline]}
            onPress={() => goToCategorySelect('timed')}
          >
            <Text style={styles.btnOutlineText}>Start Timed Quiz</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const BG = '#E39FF6';
const TEXT = '#111827';
const BORDER = '#e5e7eb';

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  container: { flex: 1, padding: 20, backgroundColor: BG },

  hero: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -40,
    marginBottom: -50,
    minHeight: 180,
  },
  logo: { width: 400, height: 400 },

  card: {
    backgroundColor: BG,
    borderRadius: 16,
    padding: 16,
  },
  label: { fontWeight: '800', fontSize: 20 , color: TEXT, marginBottom: 15, textAlign: 'center' },

  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 25,
    alignSelf: 'center',
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: '#fff',
  },
  chipSelected: { backgroundColor: TEXT, borderColor: TEXT },
  chipText: { color: TEXT, fontWeight: '700' },
  chipTextSelected: { color: '#fff' },

  btn: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    marginTop: 20,
  },
  btnPrimary: { backgroundColor: TEXT, borderColor: TEXT },
  btnPrimaryText: { color: '#fff', fontWeight: '800' },
  btnOutline: { backgroundColor: '#fff', borderColor: BORDER },
  btnOutlineText: { color: TEXT, fontWeight: '800' },
});
