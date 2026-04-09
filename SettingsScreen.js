import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, SafeAreaView, ScrollView, Linking,
} from 'react-native';
import { getApiKey, saveApiKey } from '../utils/claudeApi';

const ACCENT = '#e94560';
const DARK = '#16213e';

export default function SettingsScreen({ navigation }) {
  const [key, setKey] = useState('');
  const [saved, setSaved] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    getApiKey().then(k => { if (k) setKey(k); });
  }, []);

  const handleSave = async () => {
    if (!key.trim().startsWith('sk-ant-')) {
      Alert.alert('مفتاح غير صحيح', 'يجب أن يبدأ المفتاح بـ sk-ant-api...');
      return;
    }
    await saveApiKey(key.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    Alert.alert('تم الحفظ', 'تم حفظ مفتاح API بنجاح');
  };

  const displayKey = visible
    ? key
    : key.length > 8
    ? key.substring(0, 8) + '••••••••••••' + key.slice(-4)
    : key;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Text style={{ color: '#aaa', fontSize: 22 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>الإعدادات</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {/* API Key Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>مفتاح Anthropic API</Text>
          <Text style={styles.cardDesc}>
            التطبيق يستخدم Claude AI لترجمة المانغا. تحتاج مفتاح API من Anthropic.
          </Text>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={displayKey}
              onChangeText={setKey}
              placeholder="sk-ant-api03-..."
              placeholderTextColor="#555"
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry={!visible}
            />
            <TouchableOpacity onPress={() => setVisible(v => !v)} style={styles.eyeBtn}>
              <Text style={{ color: '#888', fontSize: 16 }}>{visible ? '🙈' : '👁'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>{saved ? 'تم الحفظ ✓' : 'حفظ المفتاح'}</Text>
          </TouchableOpacity>
        </View>

        {/* How to get API key */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>كيف تحصل على مفتاح API؟</Text>
          {[
            ['1', 'اذهب إلى console.anthropic.com'],
            ['2', 'أنشئ حساباً أو سجّل دخولك'],
            ['3', 'اذهب إلى API Keys'],
            ['4', 'اضغط Create Key وانسخ المفتاح'],
            ['5', 'الصقه في الحقل أعلاه'],
          ].map(([n, t]) => (
            <View key={n} style={styles.stepRow}>
              <Text style={styles.stepNum}>{n}</Text>
              <Text style={styles.stepText}>{t}</Text>
            </View>
          ))}
          <TouchableOpacity
            style={styles.linkBtn}
            onPress={() => Linking.openURL('https://console.anthropic.com/api-keys')}
          >
            <Text style={styles.linkBtnText}>فتح Anthropic Console ←</Text>
          </TouchableOpacity>
        </View>

        {/* Info */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            ملاحظة: مفتاح API يُحفظ محلياً على هاتفك فقط ولا يُشارك مع أي طرف.
            استخدام Claude API يكلف بضعة سنتات لكل صفحة مانغا.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  header: {
    backgroundColor: DARK, flexDirection: 'row',
    alignItems: 'center', padding: 14, gap: 10,
  },
  headerTitle: { color: '#fff', fontSize: 17, fontWeight: '700' },
  card: {
    backgroundColor: '#1a1a2e', borderRadius: 14,
    padding: 16, marginBottom: 16,
  },
  cardTitle: { color: '#fff', fontSize: 15, fontWeight: '700', marginBottom: 8 },
  cardDesc: { color: '#888', fontSize: 13, lineHeight: 20, marginBottom: 16 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0f0f1a', borderRadius: 10,
    borderWidth: 1, borderColor: '#333',
    marginBottom: 12, paddingHorizontal: 12,
  },
  input: {
    flex: 1, color: '#fff', fontSize: 14,
    paddingVertical: 12, fontFamily: 'monospace',
  },
  eyeBtn: { padding: 8 },
  saveBtn: {
    backgroundColor: ACCENT, borderRadius: 10,
    padding: 13, alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  stepNum: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: ACCENT, color: '#fff',
    textAlign: 'center', lineHeight: 22, fontSize: 11, fontWeight: '700',
  },
  stepText: { color: '#aaa', fontSize: 13, flex: 1 },
  linkBtn: {
    marginTop: 4, backgroundColor: '#2a2a3e',
    borderRadius: 8, padding: 10, alignItems: 'center',
  },
  linkBtnText: { color: ACCENT, fontSize: 14, fontWeight: '600' },
  infoBox: {
    backgroundColor: '#1a1a2e', borderRadius: 10,
    padding: 12, borderRightWidth: 3, borderRightColor: ACCENT,
  },
  infoText: { color: '#888', fontSize: 12, lineHeight: 18 },
});
