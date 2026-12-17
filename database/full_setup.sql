-- =============================================================
-- App Bﾃｭblia - SimpleDo: Schema Supabase PostgreSQL (SQL & RLS)
-- =============================================================

-- Habilitar a extensﾃ｣o uuid-ossp para geraﾃｧﾃ｣o de IDs ﾃｺnicos
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -------------------------------------------------------------
-- 1. TABELA DE LIVROS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.books (
    id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    testament VARCHAR(10) CHECK (testament IN ('OT', 'NT')),
    abbreviation VARCHAR(10) NOT NULL,
    order_index INT NOT NULL
);

-- -------------------------------------------------------------
-- 2. TABELA DE CAPﾃ控ULOS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.chapters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    book_id INT REFERENCES public.books(id) ON DELETE CASCADE,
    chapter_number INT NOT NULL,
    audio_url TEXT,
    audio_duration_seconds FLOAT,
    alignment_json JSONB, -- Contﾃｩm os timestamps por palavra: [{"word": "No", "startTime": 0.0, "endTime": 0.2}, ...]
    UNIQUE(book_id, chapter_number)
);

-- -------------------------------------------------------------
-- 3. TABELA DE VERSﾃ垢ULOS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.verses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    book_id INT REFERENCES public.books(id) ON DELETE CASCADE,
    chapter_number INT NOT NULL,
    verse_number INT NOT NULL,
    verse_text TEXT NOT NULL,
    version VARCHAR(20) DEFAULT 'NVI',
    UNIQUE(book_id, chapter_number, verse_number, version)
);

-- -------------------------------------------------------------
-- 4. TABELA DE PROFILES DE USUﾃヽIOS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT UNIQUE,
    subscription_status VARCHAR(20) DEFAULT 'free', -- 'free', 'premium', 'canceled'
    revenuecat_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger para criar perfil automaticamente apﾃｳs signup no Auth Supabase
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- -------------------------------------------------------------
-- 5. POLﾃ控ICAS DE SEGURANﾃ② (RLS - Row Level Security)
-- -------------------------------------------------------------
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Leitura pﾃｺblica para conteﾃｺdos da Bﾃｭblia
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Leitura pﾃｺblica de livros' AND tablename = 'books') THEN
        CREATE POLICY "Leitura pﾃｺblica de livros" ON public.books FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Leitura pﾃｺblica de capﾃｭtulos' AND tablename = 'chapters') THEN
        CREATE POLICY "Leitura pﾃｺblica de capﾃｭtulos" ON public.chapters FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Leitura pﾃｺblica de versﾃｭculos' AND tablename = 'verses') THEN
        CREATE POLICY "Leitura pﾃｺblica de versﾃｭculos" ON public.verses FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Acesso ao prﾃｳprio perfil' AND tablename = 'profiles') THEN
        CREATE POLICY "Acesso ao prﾃｳprio perfil" ON public.profiles FOR ALL USING (auth.uid() = id);
    END IF;
END $$;

-- -------------------------------------------------------------
-- 6. ﾃ康DICES DE DESEMPENHO
-- -------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_verses_lookup ON public.verses (book_id, chapter_number, version);
CREATE INDEX IF NOT EXISTS idx_chapters_lookup ON public.chapters (book_id, chapter_number);


-- =============================================================
-- Dados Iniciais (Seed) - Gﾃｪnesis 1 (Livro 1, Capﾃｭtulo 1)
-- =============================================================

INSERT INTO public.books (id, name, testament, abbreviation, order_index)
VALUES (1, 'Gﾃｪnesis', 'OT', 'Gn', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.chapters (book_id, chapter_number, audio_url, audio_duration_seconds, alignment_json)
VALUES (
    1,
    1,
    'https://actions.google.com/sounds/v1/ambiences/daytime_forest_bonfire.ogg',
    30.0,
    '[
      {"word": "No", "startTime": 0.0, "endTime": 0.4},
      {"word": "princﾃｭpio", "startTime": 0.4, "endTime": 1.0},
      {"word": "criou", "startTime": 1.0, "endTime": 1.5},
      {"word": "Deus", "startTime": 1.5, "endTime": 2.0},
      {"word": "os", "startTime": 2.0, "endTime": 2.3},
      {"word": "cﾃｩus", "startTime": 2.3, "endTime": 2.8},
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
      {"word": "Espﾃｭrito", "startTime": 10.2, "endTime": 10.8},
      {"word": "de", "startTime": 10.8, "endTime": 11.0},
      {"word": "Deus", "startTime": 11.0, "endTime": 11.5},
      {"word": "se", "startTime": 11.5, "endTime": 11.7},
      {"word": "movia", "startTime": 11.7, "endTime": 12.3},
      {"word": "sobre", "startTime": 12.3, "endTime": 12.7},
      {"word": "as", "startTime": 12.7, "endTime": 12.9},
      {"word": "ﾃ｡guas.", "startTime": 12.9, "endTime": 13.6},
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
(1, 1, 1, 'No princﾃｭpio criou Deus os cﾃｩus e a terra.', 'NVI'),
(1, 1, 2, 'Era a terra sem forma e vazia; trevas cobriam a face do abismo, e o Espﾃｭrito de Deus se movia sobre as ﾃ｡guas.', 'NVI'),
(1, 1, 3, 'Disse Deus: "Haja luz", e houve luz.', 'NVI'),
(1, 1, 4, 'Viu Deus que a luz era boa; e fez separaﾃｧﾃ｣o entre a luz e as trevas.', 'NVI'),
(1, 1, 5, 'Chamou Deus ﾃ luz Dia, e ﾃs trevas chamou Noite. Passaram-se a tarde e a manhﾃ｣; esse foi o primeiro dia.', 'NVI')
ON CONFLICT (book_id, chapter_number, verse_number, version) DO NOTHING;

