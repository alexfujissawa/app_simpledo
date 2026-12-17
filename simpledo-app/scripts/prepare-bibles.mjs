import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const SOURCES = {
  almeida: 'https://raw.githubusercontent.com/thiagobodruk/bible/master/json/pt_acf.json',
  blivre: 'https://raw.githubusercontent.com/barretogustavo/smart-bible-versions/main/portuguese/BLIVRE%20-%20B%C3%ADblia%20Livre.json',
};

async function fetchAndNormalize(name, url) {
  console.log(`Baixando ${name}...`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Falha ao baixar ${name}: HTTP ${res.status}`);
  }
  const raw = (await res.text()).replace(/^\uFEFF/, '');
  const data = JSON.parse(raw);

  if (!Array.isArray(data) || data.length !== 66) {
    throw new Error(`Formato inválido em ${name}: esperado 66 livros, encontrado ${data?.length}`);
  }

  let totalChapters = 0;
  const compact = data.map((book, bIdx) => {
    if (!Array.isArray(book.chapters)) {
      throw new Error(`Livro índice ${bIdx} inválido em ${name}`);
    }
    totalChapters += book.chapters.length;
    return book.chapters.map((chapter) =>
      chapter.map((verse) => String(verse).replace(/\s+/g, ' ').trim())
    );
  });

  if (totalChapters !== 1189) {
    throw new Error(`Total de capítulos inválido em ${name}: ${totalChapters} (esperado 1189)`);
  }

  console.log(`OK ${name}: 66 livros, ${totalChapters} capítulos.`);
  return compact;
}

function countWords(text) {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

async function main() {
  const almeida = await fetchAndNormalize('Almeida (ACF)', SOURCES.almeida);
  const blivre = await fetchAndNormalize('Bíblia Livre (BLIVRE)', SOURCES.blivre);

  const biblesDir = path.join(rootDir, 'public', 'bibles');
  const dataDir = path.join(rootDir, 'src', 'data');
  await fs.mkdir(biblesDir, { recursive: true });
  await fs.mkdir(dataDir, { recursive: true });

  await fs.writeFile(path.join(biblesDir, 'almeida.json'), JSON.stringify(almeida));
  await fs.writeFile(path.join(biblesDir, 'blivre.json'), JSON.stringify(blivre));

  // Calcular contagem média de palavras por capítulo (entre Almeida e Bíblia Livre)
  const wordCounts = almeida.map((book, bIdx) =>
    book.map((chap, cIdx) => {
      const wAlmeida = chap.reduce((acc, v) => acc + countWords(v), 0);
      const blChap = blivre[bIdx]?.[cIdx] || [];
      const wBlivre = blChap.reduce((acc, v) => acc + countWords(v), 0);
      const avg = blChap.length > 0 ? Math.round((wAlmeida + wBlivre) / 2) : wAlmeida;
      return Math.max(1, avg);
    })
  );

  await fs.writeFile(
    path.join(dataDir, 'chapterWordCounts.json'),
    JSON.stringify(wordCounts)
  );

  console.log('Arquivos salvos em public/bibles/{almeida,blivre}.json e src/data/chapterWordCounts.json');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
