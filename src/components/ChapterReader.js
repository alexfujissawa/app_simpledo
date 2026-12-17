import React, { useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, Platform } from 'react-native';
import { useDynamicHighlighter } from '../hooks/useDynamicHighlighter';

export default function ChapterReader({
  verses = [],
  alignment = [],
  playbackPosition = 0,
  onWordClick,
  themeConfig,
  fontSize = 20,
}) {
  // Hook de busca binária O(log n)
  const activeIndex = useDynamicHighlighter(alignment, playbackPosition);

  // Mapeamento pré-calculado de palavras com índices contínuos para sincronização precisa
  const flattenedWords = useMemo(() => {
    let globalIndex = 0;
    return verses.map((verse) => {
      const words = verse.verse_text.split(/\s+/).filter(Boolean);
      const verseWordsWithMeta = words.map((word) => {
        const currentIndex = globalIndex;
        const alignItem = alignment[currentIndex];
        globalIndex++;
        return {
          text: word,
          globalIndex: currentIndex,
          alignItem: alignItem || null,
        };
      });

      return {
        ...verse,
        wordsWithMeta: verseWordsWithMeta,
      };
    });
  }, [verses, alignment]);

  const lineHeight = Math.round(fontSize * 1.75);

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: themeConfig.bg }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.readerColumn}>
        <View style={[styles.bookCard, { backgroundColor: themeConfig.cardBg, borderColor: themeConfig.border }]}>
          {flattenedWords.map((verse) => (
            <View key={verse.id || `v-${verse.verse_number}`} style={styles.verseParagraph}>
              {/* Número do Versículo estilo Apple Books (discreto e elegante) */}
              <Text
                style={[
                  styles.verseNumberBadge,
                  { color: themeConfig.verseNumber, fontSize: Math.max(11, fontSize - 8) },
                ]}
              >
                {verse.verse_number}
              </Text>

              {/* Corpo do Texto com Destaque Dinâmico por Palavra */}
              <Text
                style={[
                  styles.verseTextBody,
                  {
                    color: themeConfig.text,
                    fontSize: fontSize,
                    lineHeight: lineHeight,
                  },
                ]}
              >
                {verse.wordsWithMeta.map((item) => {
                  const isHighlighted = activeIndex === item.globalIndex;

                  return (
                    <Text
                      key={`w-${verse.verse_number}-${item.globalIndex}`}
                      onPress={() => {
                        if (item.alignItem && onWordClick) {
                          onWordClick(item.alignItem.startTime);
                        }
                      }}
                      style={[
                        styles.wordSpan,
                        isHighlighted && [
                          styles.wordActive,
                          {
                            backgroundColor: themeConfig.highlightBg,
                            color: themeConfig.highlightText,
                          },
                        ],
                      ]}
                    >
                      {item.text}{' '}
                    </Text>
                  );
                })}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 24,
    paddingHorizontal: 16,
    paddingBottom: 140, // Espaço para o player flutuante
    alignItems: 'center',
  },
  readerColumn: {
    width: '100%',
    maxWidth: 720, // Largura padrão ideal para leitura de livros (Apple Books layout)
  },
  bookCard: {
    borderRadius: 24,
    paddingHorizontal: 32,
    paddingVertical: 36,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 3,
  },
  verseParagraph: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    gap: 12,
  },
  verseNumberBadge: {
    fontWeight: '800',
    marginTop: 6,
    minWidth: 20,
    opacity: 0.85,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  },
  verseTextBody: {
    flex: 1,
    letterSpacing: -0.15,
    fontFamily: Platform.OS === 'ios' ? 'New York, Georgia' : 'Georgia, serif',
  },
  wordSpan: {
    borderRadius: 6,
    paddingHorizontal: 2,
  },
  wordActive: {
    fontWeight: '700',
    borderRadius: 6,
  },
});
