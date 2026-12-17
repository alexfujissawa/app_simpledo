/**
 * Dados padrão (fallback e offline) para inicialização instantânea do App
 * Gênesis 1 - NVI com alinhamento palavra por palavra
 */

export const INITIAL_BOOK = {
  id: 1,
  name: 'Gênesis',
  abbreviation: 'Gn',
  testament: 'OT',
  chaptersCount: 50,
};

export const INITIAL_CHAPTER = {
  book_id: 1,
  chapter_number: 1,
  // Áudio narrado ou som de exemplo para teste imediato
  audio_url: 'https://raw.githubusercontent.com/mdn/webaudio-examples/main/audio-basics/outfoxing.mp3',
  audio_duration_seconds: 30.0,
  alignment_json: [
    { word: "No", startTime: 0.0, endTime: 0.3 },
    { word: "princípio", startTime: 0.3, endTime: 0.9 },
    { word: "criou", startTime: 0.9, endTime: 1.4 },
    { word: "Deus", startTime: 1.4, endTime: 1.9 },
    { word: "os", startTime: 1.9, endTime: 2.1 },
    { word: "céus", startTime: 2.1, endTime: 2.6 },
    { word: "e", startTime: 2.6, endTime: 2.8 },
    { word: "a", startTime: 2.8, endTime: 3.0 },
    { word: "terra.", startTime: 3.0, endTime: 3.7 },
    { word: "Era", startTime: 3.8, endTime: 4.2 },
    { word: "a", startTime: 4.2, endTime: 4.4 },
    { word: "terra", startTime: 4.4, endTime: 4.9 },
    { word: "sem", startTime: 4.9, endTime: 5.2 },
    { word: "forma", startTime: 5.2, endTime: 5.7 },
    { word: "e", startTime: 5.7, endTime: 5.9 },
    { word: "vazia;", startTime: 5.9, endTime: 6.6 },
    { word: "trevas", startTime: 6.7, endTime: 7.3 },
    { word: "cobriam", startTime: 7.3, endTime: 7.9 },
    { word: "a", startTime: 7.9, endTime: 8.1 },
    { word: "face", startTime: 8.1, endTime: 8.5 },
    { word: "do", startTime: 8.5, endTime: 8.8 },
    { word: "abismo,", startTime: 8.8, endTime: 9.5 },
    { word: "e", startTime: 9.6, endTime: 9.8 },
    { word: "o", startTime: 9.8, endTime: 10.0 },
    { word: "Espírito", startTime: 10.0, endTime: 10.6 },
    { word: "de", startTime: 10.6, endTime: 10.8 },
    { word: "Deus", startTime: 10.8, endTime: 11.3 },
    { word: "se", startTime: 11.3, endTime: 11.5 },
    { word: "movia", startTime: 11.5, endTime: 12.1 },
    { word: "sobre", startTime: 12.1, endTime: 12.5 },
    { word: "as", startTime: 12.5, endTime: 12.7 },
    { word: "águas.", startTime: 12.7, endTime: 13.4 },
    { word: "Disse", startTime: 13.6, endTime: 14.1 },
    { word: "Deus:", startTime: 14.1, endTime: 14.7 },
    { word: "\"Haja", startTime: 14.8, endTime: 15.3 },
    { word: "luz\",", startTime: 15.3, endTime: 15.9 },
    { word: "e", startTime: 16.0, endTime: 16.2 },
    { word: "houve", startTime: 16.2, endTime: 16.7 },
    { word: "luz.", startTime: 16.7, endTime: 17.4 },
    { word: "Viu", startTime: 17.6, endTime: 18.0 },
    { word: "Deus", startTime: 18.0, endTime: 18.4 },
    { word: "que", startTime: 18.4, endTime: 18.6 },
    { word: "a", startTime: 18.6, endTime: 18.8 },
    { word: "luz", startTime: 18.8, endTime: 19.3 },
    { word: "era", startTime: 19.3, endTime: 19.6 },
    { word: "boa;", startTime: 19.6, endTime: 20.2 },
    { word: "e", startTime: 20.3, endTime: 20.5 },
    { word: "fez", startTime: 20.5, endTime: 20.9 },
    { word: "separação", startTime: 20.9, endTime: 21.6 },
    { word: "entre", startTime: 21.6, endTime: 22.0 },
    { word: "a", startTime: 22.0, endTime: 22.2 },
    { word: "luz", startTime: 22.2, endTime: 22.6 },
    { word: "e", startTime: 22.6, endTime: 22.8 },
    { word: "as", startTime: 22.8, endTime: 23.0 },
    { word: "trevas.", startTime: 23.0, endTime: 23.7 },
    { word: "Chamou", startTime: 23.9, endTime: 24.5 },
    { word: "Deus", startTime: 24.5, endTime: 24.9 },
    { word: "à", startTime: 24.9, endTime: 25.1 },
    { word: "luz", startTime: 25.1, endTime: 25.5 },
    { word: "Dia,", startTime: 25.5, endTime: 26.0 },
    { word: "e", startTime: 26.1, endTime: 26.3 },
    { word: "às", startTime: 26.3, endTime: 26.5 },
    { word: "trevas", startTime: 26.5, endTime: 27.1 },
    { word: "chamou", startTime: 27.1, endTime: 27.6 },
    { word: "Noite.", startTime: 27.6, endTime: 28.2 },
    { word: "Passaram-se", startTime: 28.4, endTime: 29.1 },
    { word: "a", startTime: 29.1, endTime: 29.3 },
    { word: "tarde", startTime: 29.3, endTime: 29.7 },
    { word: "e", startTime: 29.7, endTime: 29.9 },
    { word: "a", startTime: 29.9, endTime: 30.1 },
    { word: "manhã;", startTime: 30.1, endTime: 30.7 },
    { word: "esse", startTime: 30.8, endTime: 31.2 },
    { word: "foi", startTime: 31.2, endTime: 31.5 },
    { word: "o", startTime: 31.5, endTime: 31.7 },
    { word: "primeiro", startTime: 31.7, endTime: 32.3 },
    { word: "dia.", startTime: 32.3, endTime: 32.9 }
  ]
};

export const INITIAL_VERSES = [
  {
    id: "v-1",
    book_id: 1,
    chapter_number: 1,
    verse_number: 1,
    verse_text: "No princípio criou Deus os céus e a terra.",
    version: "NVI"
  },
  {
    id: "v-2",
    book_id: 1,
    chapter_number: 1,
    verse_number: 2,
    verse_text: "Era a terra sem forma e vazia; trevas cobriam a face do abismo, e o Espírito de Deus se movia sobre as águas.",
    version: "NVI"
  },
  {
    id: "v-3",
    book_id: 1,
    chapter_number: 1,
    verse_number: 3,
    verse_text: "Disse Deus: \"Haja luz\", e houve luz.",
    version: "NVI"
  },
  {
    id: "v-4",
    book_id: 1,
    chapter_number: 1,
    verse_number: 4,
    verse_text: "Viu Deus que a luz era boa; e fez separação entre a luz e as trevas.",
    version: "NVI"
  },
  {
    id: "v-5",
    book_id: 1,
    chapter_number: 1,
    verse_number: 5,
    verse_text: "Chamou Deus à luz Dia, e às trevas chamou Noite. Passaram-se a tarde e a manhã; esse foi o primeiro dia.",
    version: "NVI"
  }
];
