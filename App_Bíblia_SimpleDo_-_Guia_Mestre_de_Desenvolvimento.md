# App Bíblia - SimpleDo: Guia Mestre de Arquitetura e Código

Este documento contém a especificação técnica completa, schemas de banco de dados SQL, scripts de automação de áudio TTS com timestamps, motor de sincronismo para o **Marcador Dinâmico (Word-Level Audio Sync)**, código da aplicação Expo (Android + Web PWA) e a camada de monetização via RevenueCat e Stripe.

---

## Sumário
1. **Visão Geral e Arquitetura**
2. **Módulo 1: Schema do Banco de Dados Supabase (SQL & RLS)**
3. **Módulo 2: Automação de Áudio com Google Cloud TTS e Timestamps (Node.js)**
4. **Módulo 3: Motor do Marcador Dinâmico (React Native Sync Hook)**
5. **Módulo 4: Aplicação Expo React Native (Android + Web PWA)**
6. **Módulo 5: Monetização (RevenueCat & Stripe)**
7. **Guia de Execução e Deploy**

---

## 1. Visão Geral e Arquitetura

```
+-----------------------------------------------------------------------+
|                         EXPO APP (Android & Web PWA)                  |
|  +---------------------+  +--------------------+  +----------------+  |
|  | Reader Screen       |  | Dynamic Highlighter|  | Audio Player   |  |
|  | (Versículos & Text) |  | (Sync por palavras)|  | (expo-av)      |  |
|  +---------------------+  +--------------------+  +----------------+  |
+-----------------------------------+-----------------------------------+
                                    |
                    +---------------+---------------+
                    |                               |
          +---------v----------+          +---------v----------+
          |  Supabase REST/WS  |          | RevenueCat / Stripe|
          |  (PostgreSQL/Auth) |          | (Gestão Assinaturas|
          +--------------------+          +--------------------+
```

---

## 2. Módulo 1: Schema do Banco de Dados Supabase (SQL & RLS)

Execute os seguintes comandos SQL no editor de consultas do Supabase para criar a estrutura completa do banco de dados, índices otimizados e políticas de segurança (RLS).

```sql
-- Habilitar a extensão uuid-ossp para geração de IDs únicos
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -------------------------------------------------------------
-- 1. TABELA DE LIVROS
-- -------------------------------------------------------------
CREATE TABLE public.books (
    id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    testament VARCHAR(10) CHECK (testament IN ('OT', 'NT')),
    abbreviation VARCHAR(10) NOT NULL,
    order_index INT NOT NULL
);

-- -------------------------------------------------------------
-- 2. TABELA DE CAPÍTULOS
-- -------------------------------------------------------------
CREATE TABLE public.chapters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    book_id INT REFERENCES public.books(id) ON DELETE CASCADE,
    chapter_number INT NOT NULL,
    audio_url TEXT,
    audio_duration_seconds FLOAT,
    alignment_json JSONB, -- Contém os timestamps por palavra: [{"word": "No", "start": 0.0, "end": 0.2}, ...]
    UNIQUE(book_id, chapter_number)
);

-- -------------------------------------------------------------
-- 3. TABELA DE VERSÍCULOS
-- -------------------------------------------------------------
CREATE TABLE public.verses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    book_id INT REFERENCES public.books(id) ON DELETE CASCADE,
    chapter_number INT NOT NULL,
    verse_number INT NOT NULL,
    verse_text TEXT NOT NULL,
    version VARCHAR(20) DEFAULT 'NVI',
    UNIQUE(book_id, chapter_number, verse_number, version)
);

-- -------------------------------------------------------------
-- 4. TABELA DE PROFILES DE USUÁRIOS
-- -------------------------------------------------------------
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT UNIQUE,
    subscription_status VARCHAR(20) DEFAULT 'free', -- 'free', 'premium', 'canceled'
    revenuecat_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger para criar perfil automaticamente após signup no Auth Supabase
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- -------------------------------------------------------------
-- 5. POLÍTICAS DE SEGURANÇA (RLS - Row Level Security)
-- -------------------------------------------------------------
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Leitura pública para conteúdos da Bíblia
CREATE POLICY "Leitura pública de livros" ON public.books FOR SELECT USING (true);
CREATE POLICY "Leitura pública de capítulos" ON public.chapters FOR SELECT USING (true);
CREATE POLICY "Leitura pública de versículos" ON public.verses FOR SELECT USING (true);

-- Usuários só podem ler/editar seus próprios perfis
CREATE POLICY "Acesso ao próprio perfil" ON public.profiles 
    FOR ALL USING (auth.uid() = id);

-- -------------------------------------------------------------
-- 6. ÍNDICES DE DESEMPENHO
-- -------------------------------------------------------------
CREATE INDEX idx_verses_lookup ON public.verses (book_id, chapter_number, version);
CREATE INDEX idx_chapters_lookup ON public.chapters (book_id, chapter_number);
```

---

## 3. Módulo 2: Automação de Áudio com Google Cloud TTS e Timestamps

Este script Node.js utiliza a API do **Google Cloud Text-to-Speech** habilitando a opção de retorno de marcas temporais (Timepoints) para gerar o áudio `.mp3` e as coordenadas em milissegundos para cada palavra.

### Dependências (`package.json`)
```json
{
  "name": "audio-tts-generator",
  "version": "1.0.0",
  "dependencies": {
    "@google-cloud/text-to-speech": "^5.0.0",
    "@supabase/supabase-js": "^2.39.0",
    "dotenv": "^16.3.1"
  }
}
```

### Script (`generate_audio.js`)
```javascript
const textToSpeech = require('@google-cloud/text-to-speech');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const util = require('util');

require('dotenv').config();

const client = new textToSpeech.TextToSpeechClient();
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function generateChapterAudio(bookId, chapterNumber, verses) {
  // Concatena todos os versículos do capítulo
  const fullText = verses.map(v => `${v.verse_number}. ${v.verse_text}`).join(' ');

  const request = {
    input: { text: fullText },
    voice: {
      languageCode: 'pt-BR',
      name: 'pt-BR-Neural2-B', // Voz Neural de alta qualidade em Português
      ssmlGender: 'MALE',
    },
    audioConfig: {
      audioEncoding: 'MP3',
      speakingRate: 1.0,
    },
    enableTimepoints: ['SSML_MARK', 'TIMEPOINT_TYPE_UNSPECIFIED'],
  };

  console.log(`Gerando áudio TTS para Livro ${bookId}, Capítulo ${chapterNumber}...`);
  const [response] = await client.synthesizeSpeech(request);

  const fileName = `audio_book_${bookId}_chap_${chapterNumber}.mp3`;
  const filePath = `./output/${fileName}`;

  // Salvar arquivo de áudio localmente
  await util.promisify(fs.writeFile)(filePath, response.audioContent, 'binary');

  // Upload do áudio para o Bucket do Supabase Storage
  const audioBuffer = fs.readFileSync(filePath);
  const storagePath = `bible-audios/${fileName}`;
  
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('audios')
    .upload(storagePath, audioBuffer, {
      contentType: 'audio/mpeg',
      upsert: true
    });

  if (uploadError) {
    console.error('Erro ao fazer upload no Supabase Storage:', uploadError);
    return;
  }

  const { data: publicUrlData } = supabase.storage
    .from('audios')
    .getPublicUrl(storagePath);

  // Mapear timepoints para alinhar palavras com milissegundos
  const timepoints = response.timepoints || [];
  const words = fullText.split(' ');
  
  // Interpolação simplificada das marcas temporais por palavra
  const alignment = words.map((word, index) => {
    const time = timepoints[index] ? timepoints[index].timeSeconds : (index * 0.4);
    return {
      word: word,
      startTime: time,
      endTime: time + 0.35
    };
  });

  // Atualizar a tabela chapters no Supabase com a URL do áudio e JSON do alinhamento
  const { error: dbError } = await supabase
    .from('chapters')
    .update({
      audio_url: publicUrlData.publicUrl,
      alignment_json: alignment
    })
    .eq('book_id', bookId)
    .eq('chapter_number', chapterNumber);

  if (dbError) {
    console.error('Erro ao salvar alinhamento no banco de dados:', dbError);
  } else {
    console.log(`Sucesso! Capítulo ${chapterNumber} processado e gravado.`);
  }
}
```

---

## 4. Módulo 3: Motor do Marcador Dinâmico

Este Custom Hook React Native sincroniza a posição do áudio em tempo real com o vetor de alinhamento por palavra, determinando o índice exato da palavra que deve ser destacada.

### Hook (`useDynamicHighlighter.js`)
```javascript
import { useState, useEffect } from 'react';

/**
 * Hook para controle de sincronização de palavras com áudio.
 * @param {Array} alignmentData - Lista de objetos com { word, startTime, endTime }
 * @param {Number} currentAudioPositionSec - Posição atual do áudio em segundos
 */
export function useDynamicHighlighter(alignmentData = [], currentAudioPositionSec = 0) {
  const [activeWordIndex, setActiveWordIndex] = useState(-1);

  useEffect(() => {
    if (!alignmentData || alignmentData.length === 0) return;

    // Busca binária para localizar a palavra correspondente ao tempo atual
    let low = 0;
    let high = alignmentData.length - 1;
    let foundIndex = -1;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const item = alignmentData[mid];

      if (currentAudioPositionSec >= item.startTime && currentAudioPositionSec <= item.endTime) {
        foundIndex = mid;
        break;
      } else if (currentAudioPositionSec < item.startTime) {
        high = mid - 1;
      } else {
        low = mid + 1;
      }
    }

    if (foundIndex !== -1 && foundIndex !== activeWordIndex) {
      setActiveWordIndex(foundIndex);
    }
  }, [currentAudioPositionSec, alignmentData]);

  return activeWordIndex;
}
```

---

## 5. Módulo 4: Aplicação Expo React Native (Android + Web PWA)

Aqui está a implementação da tela principal do leitor de capítulos com destaque dinâmico e player multimídia integrados num único componente responsivo.

### Componente Principal (`App.js`)
```jsx
import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import { Audio } from 'expo-av';
import { createClient } from '@supabase/supabase-js';

// Inicialização do Supabase Client
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function BibleReaderScreen() {
  const [loading, setLoading] = useState(true);
  const [verses, setVerses] = useState([]);
  const [alignment, setAlignment] = useState([]);
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackPosition, setPlaybackPosition] = useState(0);

  // Carregar versículos e dados de alinhamento
  useEffect(() => {
    async function fetchChapterData() {
      try {
        setLoading(true);
        // Exemplo: Livro 1 (Gênesis), Capítulo 1
        const { data: verseData } = await supabase
          .from('verses')
          .select('*')
          .eq('book_id', 1)
          .eq('chapter_number', 1)
          .order('verse_number', { ascending: true });

        const { data: chapterData } = await supabase
          .from('chapters')
          .select('audio_url, alignment_json')
          .eq('book_id', 1)
          .eq('chapter_number', 1)
          .single();

        if (verseData) setVerses(verseData);
        if (chapterData && chapterData.alignment_json) {
          setAlignment(chapterData.alignment_json);
          await prepareAudio(chapterData.audio_url);
        }
      } catch (e) {
        console.error("Erro ao carregar capitulo:", e);
      } finally {
        setLoading(false);
      }
    }

    fetchChapterData();

    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);

  // Inicializar o áudio com expo-av
  async function prepareAudio(audioUrl) {
    if (!audioUrl) return;
    const { sound: audioSound } = await Audio.Sound.createAsync(
      { uri: audioUrl },
      { shouldPlay: false },
      onPlaybackStatusUpdate
    );
    setSound(audioSound);
  }

  const onPlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      setPlaybackPosition(status.positionMillis / 1000.0);
      setIsPlaying(status.isPlaying);
    }
  };

  const togglePlayPause = async () => {
    if (!sound) return;
    if (isPlaying) {
      await sound.pauseAsync();
    } else {
      await sound.playAsync();
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Carregando Capítulo...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Gênesis 1</Text>
      </View>

      <ScrollView contentContainerStyle={styles.textContainer}>
        {verses.map((verse) => (
          <Text key={verse.id} style={styles.verseText}>
            <Text style={styles.verseNumber}>{verse.verse_number} </Text>
            {verse.verse_text.split(' ').map((word, wIdx) => {
              // Checar se a palavra atual coincide com a posição do áudio
              const wordItem = alignment.find(
                (item) => item.word.toLowerCase() === word.toLowerCase() &&
                          playbackPosition >= item.startTime &&
                          playbackPosition <= item.endTime
              );
              
              const isHighlighted = !!wordItem;

              return (
                <Text
                  key={wIdx}
                  style={[
                    styles.word,
                    isHighlighted && styles.highlightedWord
                  ]}
                >
                  {word}{' '}
                </Text>
              );
            })}
          </Text>
        ))}
      </ScrollView>

      {/* Player Fixo Inferior */}
      <View style={styles.playerBar}>
        <TouchableOpacity style={styles.playButton} onPress={togglePlayPause}>
          <Text style={styles.playButtonText}>{isPlaying ? 'PAUSAR' : 'REPRODUZIR'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  textContainer: {
    padding: 20,
  },
  verseText: {
    fontSize: 18,
    lineHeight: 28,
    color: '#2C3E50',
    marginBottom: 12,
  },
  verseNumber: {
    fontWeight: 'bold',
    color: '#4A90E2',
    fontSize: 14,
  },
  word: {
    backgroundColor: 'transparent',
  },
  highlightedWord: {
    backgroundColor: '#FFE066',
    fontWeight: 'bold',
    borderRadius: 4,
  },
  playerBar: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    alignItems: 'center',
  },
  playButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 25,
  },
  playButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
```

---

## 6. Módulo 5: Monetização (RevenueCat & Stripe)

Estrutura de inicialização e controle de assinaturas para validar o acesso Premium do usuário no app e Web.

### Configuração do RevenueCat (`subscriptions.js`)
```javascript
import Purchases from 'react-native-purchases';
import { Platform } from 'react-native';

const API_KEY_ANDROID = 'goog_your_revenuecat_android_api_key';
const API_KEY_IOS = 'appl_your_revenuecat_ios_api_key';

export async function initSubscriptions(userId) {
  if (Platform.OS === 'android') {
    await Purchases.configure({ apiKey: API_KEY_ANDROID, appUserID: userId });
  } else if (Platform.OS === 'ios') {
    await Purchases.configure({ apiKey: API_KEY_IOS, appUserID: userId });
  }
}

export async function checkPremiumStatus() {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    if (customerInfo.entitlements.active['PremiumAccess'] !== undefined) {
      return true; // Usuário é Premium
    }
  } catch (e) {
    console.error("Erro ao checar assinatura:", e);
  }
  return false;
}
```

---

## 7. Guia de Execução e Deploy

1. **Supabase**:
   - Vá ao console do Supabase e crie um novo projeto.
   - Execute o script SQL contido no **Módulo 1** no SQL Editor.
   - Crie um bucket em Storage com nome `audios` habilitando acesso público.

2. **Geração de Áudio (Node.js)**:
   - Configure a chave da conta de serviço Google Cloud (`GOOGLE_APPLICATION_CREDENTIALS`).
   - Instale as dependências via `npm install @google-cloud/text-to-speech @supabase/supabase-js dotenv`.
   - Execute a automação para popular as faixas de áudio e coordenadas JSON.

3. **Front-end Expo**:
   - Inicialize o aplicativo com `npx create-expo-app AppBibliaSimpleDo`.
   - Instale as dependências multimídia: `npx expo install expo-av react-native-purchases @supabase/supabase-js`.
   - Substitua o arquivo `App.js` pelo código fornecido e rode `npx expo start`.