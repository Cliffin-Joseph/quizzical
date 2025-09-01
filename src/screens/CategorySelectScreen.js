import React, { useEffect, useState, useCallback } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { fetchCategories } from '../services/trivia';
import { Ionicons } from '@expo/vector-icons';

export default function CategorySelectScreen({ route, navigation }) {
  const { mode = 'easy', amount = 10 } = route.params || {};
  const [categories, setCategories] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const cats = await fetchCategories();
      setCategories(cats);
    } catch {}
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const start = (category) => {
    navigation.replace('Quiz', { mode, amount, category });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.catCard} onPress={() => start(item)}>
      <Text style={styles.catText}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.backRow} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={20} color="#111827" />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        {/* Random card */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Choose your quiz</Text>
          <Text style={styles.heroSub}>Mode: {mode.toUpperCase()} • {amount} questions</Text>

          <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={() => start(null)}>
            <Text style={styles.btnPrimaryText}>Start Random Quiz</Text>
          </TouchableOpacity>
        </View>

        {/* Categories grid */}
        <Text style={styles.sectionTitle}>Or pick a category</Text>
        <FlatList
          data={categories}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          columnWrapperStyle={{ gap: 10 }}
          contentContainerStyle={{ paddingBottom: 16}}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={{ color: '#6b7280' }}>Loading categories…</Text>}
        />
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
  backRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  backText: { marginLeft: 6, color: '#111827', fontWeight: '700' },

  hero: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  heroTitle: { fontSize: 20, fontWeight: '800', color: TEXT, textAlign: 'center' },
  heroSub: { marginTop: 6, color: '#6b7280', marginBottom: 12, textAlign: 'center' },

  sectionTitle: { fontSize: 16, fontWeight: '800', color: TEXT, marginBottom: 8, textAlign: 'center' },

  catCard: {
    flex: 1,
    minHeight: 64,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 12,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  catText: { color: TEXT, fontWeight: '700' },

  btn: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  btnPrimary: { backgroundColor: TEXT, borderColor: TEXT, marginTop: 6 },
  btnPrimaryText: { color: '#fff', fontWeight: '800' },
});
