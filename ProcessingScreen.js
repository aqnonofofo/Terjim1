import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Image, ScrollView,
  SafeAreaView, Animated, Alert,
} from 'react-native';
import { translateMangaPage } from '../utils/claudeApi';

const ACCENT = '#e94560';
const DARK = '#16213e';

export default function ProcessingScreen({ route, navigation }) {
  const { pages } = route.params;
  const [statuses, setStatuses] = useState(pages.map(() => 'pending'));
  const [done, setDone] = useState(0);
  const [results, setResults] = useState([]);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const runningRef = useRef(false);

  useEffect(() => {
    if (!runningRef.current) {
      runningRef.current = true;
      processAll();
    }
  }, []);

  const updateProgress = (value) => {
    Animated.timing(progressAnim, {
      toValue: value,
      duration: 400,
      useNativeDriver: false,
    }).start();
  };

  const processAll = async () => {
    const allResults = [];

    for (let i = 0; i < pages.length; i++) {
      setStatuses(prev => {
        const s = [...prev];
        s[i] = 'processing';
        return s;
      });

      try {
        const data = await translateMangaPage(pages[i].uri);
        allResults.push({
          ...pages[i],
          bubbles: data.bubbles || [],
          error: false,
        });
        setStatuses(prev => {
          const s = [...prev];
          s[i] = 'done';
          return s;
        });
      } catch (err) {
        console.error('Error on page', i, err);

        if (err.message === 'NO_API_KEY') {
          Alert.alert(
            'مفتاح API مفقود',
            'يرجى إضافة مفتاح Anthropic API في الإعدادات',
            [{ text: 'حسناً', onPress: () => navigation.goBack() }]
          );
          return;
        }

        allResults.push({
          ...pages[i],
          bubbles: [],
          error: true,
        });
        setStatuses(prev => {
          const s = [...prev];
          s[i] = 'error';
          return s;
        });
      }

      const newDone = i + 1;
      setDone(newDone);
      setResults([...allResults]);
      updateProgress(newDone / pages.length);
    }

    // All done
    setTimeout(() => {
      navigation.replace('Results', { results: allResults });
    }, 600);
  };

  const pct = Math.round((done / pages.length) * 100);

  const statusIcon = (s) => {
    if (s === 'done') return { icon: '✓', color: '#4caf50' };
    if (s === 'processing') return { icon: '⋯', color: ACCENT };
    if (s === 'error') return { icon: '!', color: '#ff5722' };
    return { icon: '·', color: '#555' };
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>翻</Text>
        </View>
        <Text style={styles.headerTitle}>جاري الترجمة...</Text>
      </View>

      <View style={styles.centerBox}>
        {/* Animated spinner ring */}
        <View style={styles.percentBox}>
          <Text style={styles.percentText}>{pct}%</Text>
          <Text style={styles.percentSub}>
            {done < pages.length
              ? `صفحة ${done + 1} من ${pages.length}`
              : `اكتمل! ${pages.length} صفحة`}
          </Text>
        </View>

        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {pages.map((page, i) => {
          const { icon, color } = statusIcon(statuses[i]);
          return (
            <View key={page.id} style={styles.pageRow}>
              <Image source={{ uri: page.uri }} style={styles.thumb} />
              <View style={styles.info}>
                <Text style={styles.pageLabel}>صفحة {i + 1}</Text>
                <Text style={[styles.status, { color }]}>
                  {statuses[i] === 'pending' && 'في الانتظار'}
                  {statuses[i] === 'processing' && 'جاري الترجمة...'}
                  {statuses[i] === 'done' && `تمت ترجمة ${results[i]?.bubbles?.length || 0} فقاعة`}
                  {statuses[i] === 'error' && 'حدث خطأ'}
                </Text>
              </View>
              <View style={[styles.iconBox, { backgroundColor: color + '22' }]}>
                <Text style={[styles.icon, { color }]}>{icon}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  header: {
    backgroundColor: DARK,
    flexDirection: 'row', alignItems: 'center',
    padding: 16, gap: 12,
  },
  logoBox: {
    width: 36, height: 36, borderRadius: 8,
    backgroundColor: ACCENT,
    alignItems: 'center', justifyContent: 'center',
  },
  logoText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  headerTitle: { color: '#fff', fontSize: 17, fontWeight: '600' },
  centerBox: { alignItems: 'center', padding: 28 },
  percentBox: { alignItems: 'center', marginBottom: 20 },
  percentText: { color: '#fff', fontSize: 52, fontWeight: '700' },
  percentSub: { color: '#888', fontSize: 14, marginTop: 4 },
  progressTrack: {
    width: '90%', height: 10, borderRadius: 10,
    backgroundColor: '#1a1a2e', overflow: 'hidden',
  },
  progressFill: {
    height: '100%', borderRadius: 10,
    backgroundColor: ACCENT,
  },
  pageRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1a1a2e', borderRadius: 10,
    marginBottom: 8, overflow: 'hidden',
  },
  thumb: { width: 46, height: 64, resizeMode: 'cover' },
  info: { flex: 1, padding: 10 },
  pageLabel: { color: '#fff', fontSize: 13, fontWeight: '600' },
  status: { fontSize: 12, marginTop: 3 },
  iconBox: {
    width: 36, height: 36, borderRadius: 18,
    marginRight: 10, alignItems: 'center', justifyContent: 'center',
  },
  icon: { fontSize: 18, fontWeight: '700' },
});
