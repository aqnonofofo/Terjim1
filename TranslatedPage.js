import React, { forwardRef } from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';

const TranslatedPage = forwardRef(({ page, width, height }, ref) => {
  const bubbles = page.bubbles || [];

  return (
    <View ref={ref} style={{ width, height, backgroundColor: '#fff' }}>
      <Image
        source={{ uri: page.uri }}
        style={{ width, height, position: 'absolute' }}
        resizeMode="stretch"
      />

      {bubbles.map((bubble, i) => {
        const bx = (bubble.x / 100) * width;
        const by = (bubble.y / 100) * height;
        const bw = (bubble.width / 100) * width;
        const bh = (bubble.height / 100) * height;

        const arabicSize = Math.max(8, Math.min(16, bh * 0.24));
        const englishSize = Math.max(6, Math.min(10, bh * 0.15));

        return (
          <View
            key={i}
            style={[
              styles.bubble,
              { left: bx, top: by, width: bw, height: bh },
            ]}
          >
            <Text
              style={[styles.arabicText, { fontSize: arabicSize }]}
              numberOfLines={Math.floor(bh / (arabicSize * 1.4))}
            >
              {bubble.arabic}
            </Text>
            {bubble.english && bh > arabicSize * 3 && (
              <>
                <View style={styles.divider} />
                <Text
                  style={[styles.englishText, { fontSize: englishSize }]}
                  numberOfLines={2}
                >
                  {bubble.english}
                </Text>
              </>
            )}
          </View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  bubble: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 4,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  arabicText: {
    textAlign: 'right',
    writingDirection: 'rtl',
    color: '#111',
    fontWeight: 'bold',
    lineHeight: undefined,
  },
  divider: {
    height: 0.5,
    backgroundColor: '#eee',
    marginVertical: 2,
  },
  englishText: {
    textAlign: 'left',
    color: '#555',
  },
});

export default TranslatedPage;
