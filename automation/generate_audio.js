const textToSpeech = require('@google-cloud/text-to-speech');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const util = require('util');

require('dotenv').config();

const client = new textToSpeech.TextToSpeechClient();
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

/**
 * Gera o áudio de um capítulo bíblico via Google Cloud TTS com marcas temporais
 * e persiste o arquivo de áudio e os alinhamentos por palavra no Supabase.
 */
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

  const outputDir = path.join(__dirname, 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const fileName = `audio_book_${bookId}_chap_${chapterNumber}.mp3`;
  const filePath = path.join(outputDir, fileName);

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

  // Mapear timepoints para alinhar palavras com segundos
  const timepoints = response.timepoints || [];
  const words = fullText.split(/\s+/);

  // Interpolação das marcas temporais por palavra
  const alignment = words.map((word, index) => {
    const time = timepoints[index] ? timepoints[index].timeSeconds : (index * 0.4);
    return {
      word: word,
      startTime: Number(time.toFixed(2)),
      endTime: Number((time + 0.35).toFixed(2))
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

module.exports = { generateChapterAudio };

if (require.main === module) {
  (async () => {
    try {
      console.log('Buscando versículos de Gênesis 1 no Supabase...');
      const { data: verses, error } = await supabase
        .from('verses')
        .select('*')
        .eq('book_id', 1)
        .eq('chapter_number', 1)
        .order('verse_number', { ascending: true });

      if (error || !verses || verses.length === 0) {
        console.error('Nenhum versículo encontrado ou erro:', error);
        return;
      }

      await generateChapterAudio(1, 1, verses);
    } catch (err) {
      console.error('Erro na execução:', err);
    }
  })();
}
