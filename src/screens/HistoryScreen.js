import React, { useCallback, useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function HistoryScreen() {
  const { user } = useAuth();
  const username = user?.username || 'default';
  const navigation = useNavigation();
  const [history, setHistory] = useState([]);

  const load = useCallback(async () => {
    const raw = await AsyncStorage.getItem(`history:${username}`);
    setHistory(raw ? JSON.parse(raw) : []);
  }, [username]);

  // Reload whenever the tab/screen becomes active
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const renderItem = ({ item }) => {
    const accuracy = item.total ? Math.round((item.correct / item.total) * 100) : 0;

    return (
      <View style={styles.row}>
        <View style={styles.rowHeader}>
          
          <View style={styles.pills}>
            {item?.meta?.mode && (
              <View style={[styles.pill, styles.pillDark]}><Text style={styles.pillDarkText}>{item.meta.mode.toUpperCase()}</Text></View>
            )}
            {item?.meta?.categoryName && (
              <View style={styles.pill}><Text style={styles.pillText}>{item.meta.categoryName}</Text></View>
            )}
            {item.points != null && (
              <View style={[styles.pill, styles.pillAccent]}><Text style={styles.pillLightText}>{item.points} pts</Text></View>
            )}
          </View>
        </View>

        <View style={styles.rowBody}>
          <Text style={styles.scoreText}>{item.correct}/{item.total} correct</Text>
          <View style={styles.accTrack}>
            <View style={[styles.accFill, { width: `${accuracy}%` }]} />
          </View>
          <Text style={styles.accText}>{accuracy}% accuracy</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <TouchableOpacity style={styles.backRow} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={20} color="#111827" />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        <Text style={styles.title}>Recent History</Text>
        <FlatList
            data={history}
            keyExtractor={(it, idx) => String(it.ts) + idx}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            renderItem={renderItem}
            ListEmptyComponent={<Text style={{ color: '#6b7280', textAlign: 'center', justifyContent: 'center' }}>No recent attempts</Text>}
            contentContainerStyle={{ paddingBottom: 16 }}
        />
        </View>
    </SafeAreaView>
  );
}

const BG = '#E39FF6';
const TEXT = '#111827';
const MUTED = '#6b7280';
const BORDER = '#e5e7eb';

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG},
  container: { flex: 1, padding: 20, backgroundColor: BG },
  title: { fontSize: 22, fontWeight: '800', color: TEXT, marginBottom: 12, textAlign: 'center' },
  backRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  backText: { marginLeft: 6, color: '#111827', fontWeight: '700' },

  row: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  rowHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  when: { fontWeight: '700', color: TEXT },
  pills: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  pill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: '#f3f4f6',
  },
  pillText: { color: TEXT, fontWeight: '600' },
  pillDark: { backgroundColor: TEXT, borderColor: TEXT },
  pillDarkText: { color: '#fff', fontWeight: '800' },
  pillAccent: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  pillLightText: { color: '#fff', fontWeight: '800' },

  rowBody: {},
  scoreText: { color: TEXT, fontWeight: '800', marginBottom: 6 },

  accTrack: {
    height: 10,
    backgroundColor: '#eef2ff',
    borderRadius: 9999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  accFill: { height: '100%', backgroundColor: TEXT },
  accText: { marginTop: 6, color: MUTED, fontWeight: '600' },
});
