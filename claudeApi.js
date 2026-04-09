import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';

const API_URL = 'https://api.anthropic.com/v1/messages';

export const getApiKey = async () => {
  return await AsyncStorage.getItem('anthropic_api_key');
};

export const saveApiKey = async (key) => {
  await AsyncStorage.setItem('anthropic_api_key', key.trim());
};

export const translateMangaPage = async (imageUri) => {
  const apiKey = await getApiKey();
  if (!apiKey) throw new Error('NO_API_KEY');

  // Convert image to base64
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  // Detect media type from URI
  const ext = imageUri.split('.').pop()?.toLowerCase();
  const mediaType =
    ext === 'png' ? 'image/png' :
    ext === 'webp' ? 'image/webp' :
    'image/jpeg';

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType, data: base64 },
            },
            {
              type: 'text',
              text: `You are a manga translation expert. Analyze this manga page carefully.

Find ALL speech bubbles, thought bubbles, sound effects, and text boxes containing Japanese text.

For each text region return:
- Precise bounding box as percentage of image dimensions (x=left%, y=top%, width%, height%)
- Original Japanese text
- Natural Arabic translation (manga style, right-to-left)  
- Natural English translation

Respond ONLY with valid JSON, no markdown fences, no extra text:
{"bubbles":[{"x":12.5,"y":8.3,"width":22.1,"height":14.6,"original":"日本語","arabic":"الترجمة العربية","english":"English translation"}]}

If no Japanese text found, return: {"bubbles":[]}`,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API Error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const text = data.content?.map((c) => c.text || '').join('') || '{}';
  const clean = text.replace(/```json\s*|\s*```/g, '').trim();

  try {
    return JSON.parse(clean);
  } catch {
    return { bubbles: [] };
  }
};
