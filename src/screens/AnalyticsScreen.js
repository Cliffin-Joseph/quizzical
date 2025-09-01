import React, { useCallback, useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

const BG = '#E39FF6';
const TEXT = '#111827';
const MUTED = '#6b7280';
const BORDER = '#e5e7eb';

export default function AnalyticsScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const username = user?.username || 'default';
  const [stats, setStats] = useState({ top: [], bottom: [] });

  const load = useCallback(async () => {
    // Try per-user key first; fall back to legacy global key if present
    let raw = await AsyncStorage.getItem(`history:${username}`);
    const history = raw ? JSON.parse(raw) : [];

    // Aggregate by category
    const map = new Map();
    history.forEach((item) => {
      const name = item?.meta?.categoryName || 'Random';
      const entry = map.get(name) || { name, correct: 0, total: 0, attempts: 0, points: 0, ptsCount: 0 };
      entry.correct += Number(item.correct || 0);
      entry.total += Number(item.total || 0);
      entry.attempts += 1;
      if (typeof item.points === 'number') {
        entry.points += item.points;
        entry.ptsCount += 1;
      }
      map.set(name, entry);
    });

    const rows = Array.from(map.values())
      .filter((r) => r.total > 0)
      .map((r) => ({
        ...r,
        accuracy: r.total ? Math.round((r.correct / r.total) * 100) : 0,
        avgPoints: r.ptsCount ? Math.round(r.points / r.ptsCount) : null,
      }));

    if (rows.length === 0) {
      setStats({ top: [], bottom: [] });
      return;
    }

    const byAccDesc = [...rows].sort((a, b) => b.accuracy - a.accuracy);
    const byAccAsc = [...rows].sort((a, b) => a.accuracy - b.accuracy);

    setStats({
      top: byAccDesc.slice(0, 3),
      bottom: byAccAsc.slice(0, 3),
    });
  }, [username]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.rowTop}>
        <Text style={styles.cat}>{item.name}</Text>
        <Text style={styles.metaRight}>
          {item.correct}/{item.total}
        </Text>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${item.accuracy}%` }]} />
      </View>
      <View style={styles.rowBottom}>
        <Text style={styles.muted}>{item.accuracy}% accuracy • {item.attempts} tries</Text>
        {item.avgPoints != null && <Text style={styles.muted}>{item.avgPoints} avg pts</Text>}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
            <Text style={styles.title}>Analytics</Text>

            <Text style={styles.section}>Top Categories</Text>
            {stats.top.length ? (
                <FlatList
                data={stats.top}
                keyExtractor={(it) => it.name}
                renderItem={renderItem}
                ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
                scrollEnabled={false}
                />
            ) : (
                <Text style={styles.muted}>No data yet.</Text>
            )}

            <Text style={[styles.section, { marginTop: 16 }]}>Needs Improvement</Text>
            {stats.bottom.length ? (
                <FlatList
                data={stats.bottom}
                keyExtractor={(it) => it.name}
                renderItem={renderItem}
                ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
                scrollEnabled={false}
                />
            ) : (
                <Text style={styles.muted}>No data yet.</Text>
            )}

            {/* Button to navigate to History screen */}
            <TouchableOpacity
                style={[styles.btn, styles.btnOutline]}
                onPress={() => navigation.navigate('History')}
            >
                <Text style={styles.btnOutlineText}>View Recent History</Text>
            </TouchableOpacity>
        </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  container: { flex: 1, padding: 20, backgroundColor: BG },
  title: { fontSize: 22, fontWeight: '800', color: TEXT, marginBottom: 12, textAlign: 'center' },

  section: { fontSize: 16, fontWeight: '800', color: TEXT, marginBottom: 8 },

  card: {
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
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cat: { fontWeight: '800', color: TEXT },
  metaRight: { fontWeight: '700', color: TEXT },

  track: {
    height: 8,
    backgroundColor: '#eef2ff',
    borderRadius: 9999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e7ff',
    marginTop: 8,
  },
  fill: { height: '100%', backgroundColor: TEXT },

  rowBottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  muted: { color: MUTED, fontWeight: '600' },

  btn: {
    marginTop: 20,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  btnOutline: { backgroundColor: '#fff', borderColor: BORDER },
  btnOutlineText: { color: TEXT, fontWeight: '800' },
});
