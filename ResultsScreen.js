import React, { useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Dimensions, Image, Alert, ActivityIndicator, SafeAreaView,
  FlatList,
} from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { captureRef } from 'react-native-view-shot';
import TranslatedPage from '../components/TranslatedPage';

const ACCENT = '#e94560';
const DARK = '#16213e';
const SCREEN_W = Dimensions.get('window').width;

export default function ResultsScreen({ route, navigation }) {
  const { results } = route.params;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showOrig, setShowOrig] = useState(false);
  const [exporting, setExporting] = useState(false);
  const pageRefs = useRef({});

  const cur = results[selectedIdx];

  const captureAndExport = async () => {
    setExporting(true);
    try {
      // Capture each translated page as base64
      const images = [];
      for (let i = 0; i < results.length; i++) {
        const r = results[i];
        // Build HTML for each page
        const bubbleHtml = (r.bubbles || []).map(b => {
          const left = b.x;
          const top = b.y;
          const width = b.width;
          const height = b.height;
          const aSize = Math.max(8, Math.min(15, height * 0.24));
          const eSize = Math.max(6, Math.min(10, height * 0.14));
          return `
            <div style="
              position:absolute;
              left:${left}%;top:${top}%;
              width:${width}%;height:${height}%;
              background:rgba(255,255,255,0.97);
              border-radius:4px;border:1px solid #ccc;
              padding:3px;box-sizing:border-box;
              overflow:hidden;display:flex;flex-direction:column;
              justify-content:center;
            ">
              <p style="
                margin:0;text-align:right;direction:rtl;
                font-size:${aSize}px;font-weight:bold;color:#111;
                font-family:Arial,sans-serif;line-height:1.3;
              ">${b.arabic}</p>
              ${b.english ? `
              <hr style="margin:2px 0;border:none;border-top:0.5px solid #eee;"/>
              <p style="
                margin:0;text-align:left;
                font-size:${eSize}px;color:#666;
                font-family:Arial,sans-serif;
              ">${b.english}</p>` : ''}
            </div>`;
        }).join('');

        images.push({ uri: r.uri, bubbleHtml, idx: i });
      }

      // Build full PDF HTML
      const pagesHtml = images.map(({ uri, bubbleHtml }) => `
        <div style="
          width:210mm;height:297mm;
          page-break-after:always;
          position:relative;overflow:hidden;
        ">
          <img src="${uri}" style="width:100%;height:100%;object-fit:contain;" />
          ${bubbleHtml}
        </div>
      `).join('');

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8"/>
          <style>
            * { margin:0;padding:0;box-sizing:border-box; }
            body { font-family:Arial,sans-serif; }
            @page { margin:0;size:A4; }
          </style>
        </head>
        <body>${pagesHtml}</body>
        </html>`;

      const { uri: pdfUri } = await Print.printToFileAsync({ html, base64: false });

      // Move to accessible location
      const destUri = FileSystem.documentDirectory + 'ترجم-مانغا.pdf';
      await FileSystem.moveAsync({ from: pdfUri, to: destUri });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(destUri, {
          mimeType: 'application/pdf',
          dialogTitle: 'حفظ أو مشاركة ملف المانغا المترجمة',
          UTI: 'com.adobe.pdf',
        });
      } else {
        Alert.alert('تم الحفظ', `تم حفظ الملف في: ${destUri}`);
      }
    } catch (err) {
      console.error('Export error:', err);
      Alert.alert('خطأ', 'حدث خطأ أثناء تصدير PDF: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  const totalBubbles = results.reduce((s, r) => s + (r.bubbles?.length || 0), 0);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={{ padding: 4 }}>
          <Text style={{ color: '#aaa', fontSize: 22 }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, marginRight: 8 }}>
          <Text style={styles.headerTitle}>النتائج</Text>
          <Text style={styles.headerSub}>
            {results.length} صفحة · {totalBubbles} فقاعة مترجمة
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.exportBtn, exporting && { opacity: 0.6 }]}
          onPress={captureAndExport}
          disabled={exporting}
        >
          {exporting
            ? <ActivityIndicator size="small" color="#fff" />
            : <Text style={styles.exportBtnText}>تصدير PDF</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Toggle original / translated */}
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleBtn, !showOrig && styles.toggleActive]}
          onPress={() => setShowOrig(false)}
        >
          <Text style={[styles.toggleText, !showOrig && styles.toggleTextActive]}>مترجمة</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, showOrig && styles.toggleActive]}
          onPress={() => setShowOrig(true)}
        >
          <Text style={[styles.toggleText, showOrig && styles.toggleTextActive]}>أصلية</Text>
        </TouchableOpacity>
      </View>

      {/* Main viewer */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ alignItems: 'center', padding: 12 }}>
        <View style={styles.mainViewer}>
          {showOrig ? (
            <Image
              source={{ uri: cur.uri }}
              style={styles.mainImage}
              resizeMode="contain"
            />
          ) : (
            <TranslatedPage
              page={cur}
              width={SCREEN_W - 24}
              height={((cur.height || 1) / (cur.width || 1)) * (SCREEN_W - 24)}
            />
          )}
        </View>

        <Text style={styles.pageInfo}>
          صفحة {selectedIdx + 1} من {results.length}
          {' · '}
          {cur.bubbles?.length || 0} فقاعة مترجمة
          {cur.error ? ' · ⚠ خطأ في المعالجة' : ''}
        </Text>
      </ScrollView>

      {/* Thumbnail strip */}
      <View style={styles.thumbStrip}>
        <FlatList
          horizontal
          data={results}
          keyExtractor={r => r.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 8 }}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              onPress={() => setSelectedIdx(index)}
              style={[styles.thumbItem, selectedIdx === index && styles.thumbActive]}
            >
              <Image source={{ uri: item.uri }} style={styles.thumbImage} />
              <View style={styles.thumbBadge}>
                <Text style={styles.thumbBadgeText}>{index + 1}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  header: {
    backgroundColor: DARK,
    flexDirection: 'row', alignItems: 'center',
    padding: 12, gap: 10,
  },
  headerTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  headerSub: { color: '#888', fontSize: 11 },
  exportBtn: {
    backgroundColor: ACCENT, borderRadius: 10,
    paddingHorizontal: 16, paddingVertical: 8,
    minWidth: 90, alignItems: 'center',
  },
  exportBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  toggleRow: {
    flexDirection: 'row', margin: 12,
    backgroundColor: '#1a1a2e', borderRadius: 10,
    padding: 3,
  },
  toggleBtn: {
    flex: 1, paddingVertical: 8,
    borderRadius: 8, alignItems: 'center',
  },
  toggleActive: { backgroundColor: ACCENT },
  toggleText: { color: '#888', fontSize: 13, fontWeight: '600' },
  toggleTextActive: { color: '#fff' },
  mainViewer: {
    width: SCREEN_W - 24,
    backgroundColor: '#111',
    borderRadius: 12, overflow: 'hidden',
    marginBottom: 8,
  },
  mainImage: {
    width: SCREEN_W - 24,
    height: (SCREEN_W - 24) * 1.5,
  },
  pageInfo: {
    color: '#666', fontSize: 12, marginBottom: 8, textAlign: 'center',
  },
  thumbStrip: {
    height: 100, backgroundColor: '#0f0f1a',
    borderTopWidth: 0.5, borderTopColor: '#222',
    justifyContent: 'center',
  },
  thumbItem: {
    marginHorizontal: 4, borderRadius: 6,
    overflow: 'hidden', position: 'relative',
    borderWidth: 2, borderColor: 'transparent',
  },
  thumbActive: { borderColor: ACCENT },
  thumbImage: { width: 58, height: 80, resizeMode: 'cover' },
  thumbBadge: {
    position: 'absolute', bottom: 4, right: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 4, paddingHorizontal: 4,
  },
  thumbBadgeText: { color: '#fff', fontSize: 9 },
});
