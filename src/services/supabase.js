import { createClient } from '@supabase/supabase-js';
import { INITIAL_CHAPTER, INITIAL_VERSES } from '../data/mockBibleData';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://placeholder-project.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

export const isSupabaseConfigured = () => {
  return (
    process.env.EXPO_PUBLIC_SUPABASE_URL &&
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.EXPO_PUBLIC_SUPABASE_URL.includes('placeholder')
  );
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Busca os dados do capítulo e seus versículos.
 * Retorna dados reais do Supabase se configurado, ou fallback de dados pré-carregados.
 */
export async function getChapterData(bookId = 1, chapterNumber = 1) {
  if (!isSupabaseConfigured()) {
    console.log('[SimpleDo] Usando dados locais pré-carregados (Supabase não configurado no .env)');
    return {
      verses: INITIAL_VERSES,
      chapter: INITIAL_CHAPTER,
      source: 'local_fallback',
    };
  }

  try {
    const [verseResponse, chapterResponse] = await Promise.all([
      supabase
        .from('verses')
        .select('*')
        .eq('book_id', bookId)
        .eq('chapter_number', chapterNumber)
        .order('verse_number', { ascending: true }),
      supabase
        .from('chapters')
        .select('audio_url, alignment_json, audio_duration_seconds')
        .eq('book_id', bookId)
        .eq('chapter_number', chapterNumber)
        .single()
    ]);

    if (verseResponse.error || !verseResponse.data || verseResponse.data.length === 0) {
      console.warn('[SimpleDo] Versículos não encontrados no Supabase, alternando para fallback local:', verseResponse.error);
      return {
        verses: INITIAL_VERSES,
        chapter: INITIAL_CHAPTER,
        source: 'local_fallback',
      };
    }

    return {
      verses: verseResponse.data,
      chapter: chapterResponse.data || INITIAL_CHAPTER,
      source: 'supabase',
    };
  } catch (err) {
    console.error('[SimpleDo] Exceção ao consultar Supabase:', err);
    return {
      verses: INITIAL_VERSES,
      chapter: INITIAL_CHAPTER,
      source: 'local_fallback',
    };
  }
}
