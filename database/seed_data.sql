-- =============================================================
-- Dados Iniciais (Seed) - Gênesis 1 (Livro 1, Capítulo 1)
-- =============================================================

INSERT INTO public.books (id, name, testament, abbreviation, order_index)
VALUES (1, 'Gênesis', 'OT', 'Gn', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.chapters (book_id, chapter_number, audio_url, audio_duration_seconds, alignment_json)
VALUES (
    1,
    1,
    'https://actions.google.com/sounds/v1/ambiences/daytime_forest_bonfire.ogg',
    30.0,
    '[
      {"word": "No", "startTime": 0.0, "endTime": 0.4},
      {"word": "princípio", "startTime": 0.4, "endTime": 1.0},
      {"word": "criou", "startTime": 1.0, "endTime": 1.5},
      {"word": "Deus", "startTime": 1.5, "endTime": 2.0},
      {"word": "os", "startTime": 2.0, "endTime": 2.3},
      {"word": "céus", "startTime": 2.3, "endTime": 2.8},
      {"word": "e", "startTime": 2.8, "endTime": 3.0},
      {"word": "a", "startTime": 3.0, "endTime": 3.2},
      {"word": "terra.", "startTime": 3.2, "endTime": 3.9},
      {"word": "Era", "startTime": 4.0, "endTime": 4.4},
      {"word": "a", "startTime": 4.4, "endTime": 4.6},
      {"word": "terra", "startTime": 4.6, "endTime": 5.1},
      {"word": "sem", "startTime": 5.1, "endTime": 5.4},
      {"word": "forma", "startTime": 5.4, "endTime": 5.9},
      {"word": "e", "startTime": 5.9, "endTime": 6.1},
      {"word": "vazia;", "startTime": 6.1, "endTime": 6.8},
      {"word": "trevas", "startTime": 6.9, "endTime": 7.5},
      {"word": "cobriam", "startTime": 7.5, "endTime": 8.1},
      {"word": "a", "startTime": 8.1, "endTime": 8.3},
      {"word": "face", "startTime": 8.3, "endTime": 8.7},
      {"word": "do", "startTime": 8.7, "endTime": 9.0},
      {"word": "abismo,", "startTime": 9.0, "endTime": 9.7},
      {"word": "e", "startTime": 9.8, "endTime": 10.0},
      {"word": "o", "startTime": 10.0, "endTime": 10.2},
      {"word": "Espírito", "startTime": 10.2, "endTime": 10.8},
      {"word": "de", "startTime": 10.8, "endTime": 11.0},
      {"word": "Deus", "startTime": 11.0, "endTime": 11.5},
      {"word": "se", "startTime": 11.5, "endTime": 11.7},
      {"word": "movia", "startTime": 11.7, "endTime": 12.3},
      {"word": "sobre", "startTime": 12.3, "endTime": 12.7},
      {"word": "as", "startTime": 12.7, "endTime": 12.9},
      {"word": "águas.", "startTime": 12.9, "endTime": 13.6},
      {"word": "Disse", "startTime": 13.8, "endTime": 14.3},
      {"word": "Deus:", "startTime": 14.3, "endTime": 14.9},
      {"word": "\"Haja", "startTime": 15.0, "endTime": 15.5},
      {"word": "luz\",", "startTime": 15.5, "endTime": 16.1},
      {"word": "e", "startTime": 16.2, "endTime": 16.4},
      {"word": "houve", "startTime": 16.4, "endTime": 16.9},
      {"word": "luz.", "startTime": 16.9, "endTime": 17.6}
    ]'::jsonb
)
ON CONFLICT (book_id, chapter_number) DO UPDATE
SET audio_url = EXCLUDED.audio_url,
    alignment_json = EXCLUDED.alignment_json;

INSERT INTO public.verses (book_id, chapter_number, verse_number, verse_text, version)
VALUES
(1, 1, 1, 'No princípio criou Deus os céus e a terra.', 'NVI'),
(1, 1, 2, 'Era a terra sem forma e vazia; trevas cobriam a face do abismo, e o Espírito de Deus se movia sobre as águas.', 'NVI'),
(1, 1, 3, 'Disse Deus: "Haja luz", e houve luz.', 'NVI'),
(1, 1, 4, 'Viu Deus que a luz era boa; e fez separação entre a luz e as trevas.', 'NVI'),
(1, 1, 5, 'Chamou Deus à luz Dia, e às trevas chamou Noite. Passaram-se a tarde e a manhã; esse foi o primeiro dia.', 'NVI')
ON CONFLICT (book_id, chapter_number, verse_number, version) DO NOTHING;
