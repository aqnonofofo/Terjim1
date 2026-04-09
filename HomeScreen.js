import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  Image, Alert, ScrollView, SafeAreaView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const ACCENT = '#e94560';
const DARK = '#16213e';

export default function HomeScreen({ navigation }) {
  const [pages, setPages] = useState([]);

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('خطأ', 'نحتاج إذن الوصول للصور');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 1,
    });
    if (!result.canceled) {
      const newPages = result.assets.map((a, i) => ({
        id: `${Date.now()}_${i}`,
        uri: a.uri,
        width: a.width,
        height: a.height,
        name: a.fileName || `صفحة ${pages.length + i + 1}`,
      }));
      setPages(prev => [...prev, ...newPages]);
    }
  };

  const removePage = (id) =>
    setPages(prev => prev.filter(p => p.id !== id));

  const moveUp = (index) => {
    if (index === 0) return;
    setPages(prev => {
      const arr = [...prev];
      [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]];
      return arr;
    });
  };

  const moveDown = (index) => {
    if (index === pages.length - 1) return;
    setPages(prev => {
      const arr = [...prev];
      [arr[index], arr[index + 1]] = [arr[index + 1], arr[index]];
      return arr;
    });
  };

  const startTranslation = () => {
    if (!pages.length) return;
    navigation.navigate('Processing', { pages });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>翻</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>ترجم</Text>
          <Text style={styles.headerSub}>مترجم المانغا بالذكاء الاصطناعي</Text>
        </View>
        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={{ color: '#aaa', fontSize: 22 }}>⚙</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120 }}>
        {/* Drop Zone */}
        <TouchableOpacity style={styles.dropZone} onPress={pickImages} activeOpacity={0.7}>
          <Text style={styles.dropIcon}>🖼️</Text>
          <Text style={styles.dropTitle}>اختر صور المانغا</Text>
          <Text style={styles.dropSub}>اضغط لاختيار صور · يمكنك اختيار عدة صفحات</Text>
        </TouchableOpacity>

        {/* How it works */}
        {pages.length === 0 && (
          <View style={styles.howCard}>
            <Text style={styles.howTitle}>كيف يعمل التطبيق</Text>
            {[
              ['1', 'أضف صور المانغا بالترتيب الصحيح'],
              ['2', 'الذكاء الاصطناعي يكتشف فقاعات النص'],
              ['3', 'يترجم من اليابانية للعربية والإنجليزية'],
              ['4', 'يكتب الترجمة فوق الصور بدقة'],
              ['5', 'صدّر كل الصفحات كـ PDF'],
            ].map(([n, t]) => (
              <View key={n} style={styles.howRow}>
                <Text style={styles.howNum}>{n}</Text>
                <Text style={styles.howText}>{t}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Page List */}
        {pages.length > 0 && (
          <>
            <View style={styles.pagesHeader}>
              <Text style={styles.pagesTitle}>الصفحات ({pages.length})</Text>
              <TouchableOpacity onPress={() => setPages([])}>
                <Text style={{ color: ACCENT, fontSize: 13 }}>مسح الكل</Text>
              </TouchableOpacity>
            </View>

            {pages.map((page, index) => (
              <View key={page.id} style={styles.pageRow}>
                <Image source={{ uri: page.uri }} style={styles.pageThumb} />
                <View style={styles.pageInfo}>
                  <Text style={styles.pageNum}>صفحة {index + 1}</Text>
                  <Text style={styles.pageName} numberOfLines={1}>{page.name}</Text>
                </View>
                <View style={styles.pageActions}>
                  <TouchableOpacity style={styles.arrowBtn} onPress={() => moveUp(index)}>
                    <Text style={styles.arrowText}>↑</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.arrowBtn} onPress={() => moveDown(index)}>
                    <Text style={styles.arrowText}>↓</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => removePage(page.id)}>
                    <Text style={{ color: ACCENT, fontSize: 20, paddingHorizontal: 4 }}>×</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      {/* Translate Button */}
      {pages.length > 0 && (
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.translateBtn} onPress={startTranslation} activeOpacity={0.85}>
            <Text style={styles.translateBtnText}>
              ترجم {pages.length} {pages.length === 1 ? 'صفحة' : 'صفحات'} الآن ←
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  header: {
    backgroundColor: DARK,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  logoBox: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: ACCENT,
    alignItems: 'center', justifyContent: 'center',
  },
  logoText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  headerSub: { color: '#888', fontSize: 11 },
  settingsBtn: { padding: 8 },
  dropZone: {
    borderWidth: 2, borderStyle: 'dashed', borderColor: '#333',
    borderRadius: 16, padding: 40,
    alignItems: 'center', marginBottom: 20,
    backgroundColor: '#1a1a2e',
  },
  dropIcon: { fontSize: 48, marginBottom: 12 },
  dropTitle: { color: '#fff', fontSize: 17, fontWeight: '600', marginBottom: 6 },
  dropSub: { color: '#888', fontSize: 13, textAlign: 'center' },
  howCard: {
    backgroundColor: '#1a1a2e', borderRadius: 12,
    padding: 16, marginBottom: 20,
  },
  howTitle: { color: '#fff', fontSize: 14, fontWeight: '600', marginBottom: 12 },
  howRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  howNum: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: ACCENT, color: '#fff',
    textAlign: 'center', lineHeight: 24, fontSize: 11, fontWeight: '700',
  },
  howText: { color: '#aaa', fontSize: 13, flex: 1 },
  pagesHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  pagesTitle: { color: '#fff', fontSize: 15, fontWeight: '600' },
  pageRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1a1a2e', borderRadius: 10,
    marginBottom: 8, overflow: 'hidden',
  },
  pageThumb: { width: 52, height: 72, resizeMode: 'cover' },
  pageInfo: { flex: 1, padding: 10 },
  pageNum: { color: '#fff', fontSize: 13, fontWeight: '600' },
  pageName: { color: '#888', fontSize: 11, marginTop: 2 },
  pageActions: { flexDirection: 'row', alignItems: 'center', paddingRight: 8, gap: 4 },
  arrowBtn: {
    backgroundColor: '#2a2a3e', borderRadius: 6,
    width: 28, height: 28, alignItems: 'center', justifyContent: 'center',
  },
  arrowText: { color: '#aaa', fontSize: 14 },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#0f0f1a', padding: 16,
    borderTopWidth: 0.5, borderTopColor: '#222',
  },
  translateBtn: {
    backgroundColor: ACCENT, borderRadius: 14,
    padding: 16, alignItems: 'center',
  },
  translateBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
