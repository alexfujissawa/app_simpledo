-- =============================================================
-- App Bíblia - SimpleDo: Schema Supabase PostgreSQL (SQL & RLS)
-- =============================================================

-- Habilitar a extensão uuid-ossp para geração de IDs únicos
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
-- 2. TABELA DE CAPÍTULOS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.chapters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    book_id INT REFERENCES public.books(id) ON DELETE CASCADE,
    chapter_number INT NOT NULL,
    audio_url TEXT,
    audio_duration_seconds FLOAT,
    alignment_json JSONB, -- Contém os timestamps por palavra: [{"word": "No", "startTime": 0.0, "endTime": 0.2}, ...]
    UNIQUE(book_id, chapter_number)
);

-- -------------------------------------------------------------
-- 3. TABELA DE VERSÍCULOS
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
-- 4. TABELA DE PROFILES DE USUÁRIOS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT UNIQUE,
    subscription_status VARCHAR(20) DEFAULT 'free', -- 'free', 'premium', 'canceled'
    plan_id VARCHAR(20), -- 'monthly', 'annual', 'lifetime'
    trial_started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    subscription_activated_at TIMESTAMP WITH TIME ZONE,
    subscription_expires_at TIMESTAMP WITH TIME ZONE,
    square_customer_id TEXT,
    square_payment_id TEXT,
    revenuecat_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_email_lower ON public.profiles (lower(email));
CREATE INDEX IF NOT EXISTS idx_profiles_square_customer_id ON public.profiles (square_customer_id);

-- -------------------------------------------------------------
-- 5. TABELA DE ESTADO DE LEITURA DO USUÁRIO (SYNC NUVEM)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_app_state (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    state_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- 6. TABELA DE PAGAMENTOS SQUARE (AUDITORIA & IDEMPOTÊNCIA)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.square_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    square_payment_id TEXT UNIQUE NOT NULL,
    square_order_id TEXT,
    square_customer_id TEXT,
    event_type TEXT NOT NULL,
    buyer_email TEXT,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    plan_id VARCHAR(20),
    amount_jpy INT,
    currency VARCHAR(10),
    status VARCHAR(30) NOT NULL DEFAULT 'processed',
    raw_payload JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_square_payments_buyer_email ON public.square_payments (lower(buyer_email));

-- -------------------------------------------------------------
-- 7. FUNÇÕES & TRIGGERS DE SEGURANÇA (SECURITY DEFINER)
-- -------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.compute_plan_expiration(
  p_plan_id VARCHAR,
  p_base_time TIMESTAMPTZ DEFAULT NOW()
)
RETURNS TIMESTAMPTZ
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN p_plan_id = 'lifetime' THEN NULL
    WHEN p_plan_id = 'annual' THEN p_base_time + INTERVAL '370 days'
    WHEN p_plan_id = 'monthly' THEN p_base_time + INTERVAL '32 days'
    ELSE p_base_time + INTERVAL '32 days'
  END;
$$;

REVOKE ALL ON FUNCTION public.compute_plan_expiration(VARCHAR, TIMESTAMPTZ) FROM PUBLIC, anon, authenticated;

-- Trigger para criar perfil automaticamente após signup no Auth Supabase e aplicar pagamento prévio
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_unmatched RECORD;
  v_expires_at TIMESTAMPTZ;
BEGIN
  INSERT INTO public.profiles (id, email, full_name, trial_started_at)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    COALESCE(new.created_at, NOW())
  )
  ON CONFLICT (id) DO NOTHING;

  IF new.email IS NOT NULL AND trim(new.email) <> '' THEN
    SELECT *
    INTO v_unmatched
    FROM public.square_payments
    WHERE status = 'unmatched'
      AND buyer_email IS NOT NULL
      AND lower(trim(buyer_email)) = lower(trim(new.email))
    ORDER BY created_at DESC
    LIMIT 1;

    IF FOUND THEN
      v_expires_at := public.compute_plan_expiration(v_unmatched.plan_id, NOW());

      UPDATE public.profiles
      SET subscription_status = 'premium',
          plan_id = v_unmatched.plan_id,
          subscription_activated_at = NOW(),
          subscription_expires_at = v_expires_at,
          square_customer_id = COALESCE(v_unmatched.square_customer_id, square_customer_id),
          square_payment_id = v_unmatched.square_payment_id,
          updated_at = NOW()
      WHERE id = new.id;

      UPDATE public.square_payments
      SET status = 'applied',
          user_id = new.id,
          updated_at = NOW()
      WHERE id = v_unmatched.id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

CREATE OR REPLACE FUNCTION public.ensure_my_profile()
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_auth_user RECORD;
  v_profile public.profiles;
  v_unmatched RECORD;
  v_expires_at TIMESTAMPTZ;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT id, email, raw_user_meta_data, created_at
  INTO v_auth_user
  FROM auth.users
  WHERE id = v_uid;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Auth user not found';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, trial_started_at)
  VALUES (
    v_auth_user.id,
    v_auth_user.email,
    v_auth_user.raw_user_meta_data->>'full_name',
    COALESCE(v_auth_user.created_at, NOW())
  )
  ON CONFLICT (id) DO UPDATE
  SET email = COALESCE(public.profiles.email, EXCLUDED.email),
      full_name = COALESCE(public.profiles.full_name, EXCLUDED.full_name),
      trial_started_at = COALESCE(public.profiles.trial_started_at, EXCLUDED.trial_started_at);

  SELECT * INTO v_profile
  FROM public.profiles
  WHERE id = v_uid;

  IF v_auth_user.email IS NOT NULL
     AND trim(v_auth_user.email) <> ''
     AND NOT (v_profile.subscription_status = 'premium' AND v_profile.plan_id = 'lifetime') THEN
    SELECT *
    INTO v_unmatched
    FROM public.square_payments
    WHERE status = 'unmatched'
      AND buyer_email IS NOT NULL
      AND lower(trim(buyer_email)) = lower(trim(v_auth_user.email))
    ORDER BY created_at DESC
    LIMIT 1;

    IF FOUND THEN
      v_expires_at := public.compute_plan_expiration(v_unmatched.plan_id, NOW());

      UPDATE public.profiles
      SET subscription_status = 'premium',
          plan_id = v_unmatched.plan_id,
          subscription_activated_at = NOW(),
          subscription_expires_at = v_expires_at,
          square_customer_id = COALESCE(v_unmatched.square_customer_id, square_customer_id),
          square_payment_id = v_unmatched.square_payment_id,
          updated_at = NOW()
      WHERE id = v_uid
      RETURNING * INTO v_profile;

      UPDATE public.square_payments
      SET status = 'applied',
          user_id = v_uid,
          updated_at = NOW()
      WHERE id = v_unmatched.id;
    END IF;
  END IF;

  RETURN v_profile;
END;
$$;

REVOKE ALL ON FUNCTION public.ensure_my_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_my_profile() TO authenticated;

CREATE OR REPLACE FUNCTION public.apply_square_payment(
  p_square_payment_id TEXT,
  p_square_order_id TEXT DEFAULT NULL,
  p_square_customer_id TEXT DEFAULT NULL,
  p_event_type TEXT DEFAULT 'payment.updated',
  p_buyer_email TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_plan_id VARCHAR DEFAULT NULL,
  p_amount_jpy INT DEFAULT NULL,
  p_currency VARCHAR DEFAULT 'JPY',
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_raw_payload JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing RECORD;
  v_target_user_id UUID;
  v_auth_user RECORD;
  v_current_profile RECORD;
  v_effective_plan VARCHAR(20);
  v_effective_expires TIMESTAMPTZ;
BEGIN
  IF p_square_payment_id IS NULL OR trim(p_square_payment_id) = '' THEN
    RAISE EXCEPTION 'p_square_payment_id is required';
  END IF;

  SELECT status, user_id
  INTO v_existing
  FROM public.square_payments
  WHERE square_payment_id = p_square_payment_id;

  IF FOUND AND v_existing.status = 'applied' THEN
    RETURN jsonb_build_object(
      'status', 'duplicate',
      'user_id', v_existing.user_id,
      'square_payment_id', p_square_payment_id
    );
  END IF;

  IF p_user_id IS NOT NULL THEN
    SELECT id INTO v_target_user_id FROM public.profiles WHERE id = p_user_id;
    IF v_target_user_id IS NULL THEN
      SELECT id, email, raw_user_meta_data, created_at
      INTO v_auth_user
      FROM auth.users
      WHERE id = p_user_id;

      IF FOUND THEN
        INSERT INTO public.profiles (id, email, full_name, trial_started_at)
        VALUES (
          v_auth_user.id,
          v_auth_user.email,
          v_auth_user.raw_user_meta_data->>'full_name',
          COALESCE(v_auth_user.created_at, NOW())
        )
        ON CONFLICT (id) DO NOTHING;
        v_target_user_id := v_auth_user.id;
      END IF;
    END IF;
  END IF;

  IF v_target_user_id IS NULL AND p_buyer_email IS NOT NULL AND trim(p_buyer_email) <> '' THEN
    SELECT id
    INTO v_target_user_id
    FROM public.profiles
    WHERE email IS NOT NULL
      AND lower(trim(email)) = lower(trim(p_buyer_email))
    LIMIT 1;

    IF v_target_user_id IS NULL THEN
      SELECT id, email, raw_user_meta_data, created_at
      INTO v_auth_user
      FROM auth.users
      WHERE email IS NOT NULL
        AND lower(trim(email)) = lower(trim(p_buyer_email))
      LIMIT 1;

      IF FOUND THEN
        INSERT INTO public.profiles (id, email, full_name, trial_started_at)
        VALUES (
          v_auth_user.id,
          v_auth_user.email,
          v_auth_user.raw_user_meta_data->>'full_name',
          COALESCE(v_auth_user.created_at, NOW())
        )
        ON CONFLICT (id) DO NOTHING;
        v_target_user_id := v_auth_user.id;
      END IF;
    END IF;
  END IF;

  IF v_target_user_id IS NOT NULL THEN
    SELECT subscription_status, plan_id
    INTO v_current_profile
    FROM public.profiles
    WHERE id = v_target_user_id;

    IF v_current_profile.subscription_status = 'premium' AND v_current_profile.plan_id = 'lifetime' THEN
      v_effective_plan := 'lifetime';
      v_effective_expires := NULL;
    ELSE
      v_effective_plan := COALESCE(p_plan_id, 'monthly');
      IF v_effective_plan = 'lifetime' THEN
        v_effective_expires := NULL;
      ELSE
        v_effective_expires := COALESCE(p_expires_at, public.compute_plan_expiration(v_effective_plan, NOW()));
      END IF;

      UPDATE public.profiles
      SET subscription_status = 'premium',
          plan_id = v_effective_plan,
          subscription_activated_at = NOW(),
          subscription_expires_at = v_effective_expires,
          square_customer_id = COALESCE(p_square_customer_id, square_customer_id),
          square_payment_id = p_square_payment_id,
          updated_at = NOW()
      WHERE id = v_target_user_id;
    END IF;

    INSERT INTO public.square_payments (
      square_payment_id, square_order_id, square_customer_id, event_type,
      buyer_email, user_id, plan_id, amount_jpy, currency, status, raw_payload, updated_at
    )
    VALUES (
      p_square_payment_id, p_square_order_id, p_square_customer_id, p_event_type,
      p_buyer_email, v_target_user_id, COALESCE(p_plan_id, v_effective_plan),
      p_amount_jpy, p_currency, 'applied', p_raw_payload, NOW()
    )
    ON CONFLICT (square_payment_id) DO UPDATE
    SET status = 'applied',
        user_id = EXCLUDED.user_id,
        square_order_id = COALESCE(EXCLUDED.square_order_id, public.square_payments.square_order_id),
        square_customer_id = COALESCE(EXCLUDED.square_customer_id, public.square_payments.square_customer_id),
        buyer_email = COALESCE(EXCLUDED.buyer_email, public.square_payments.buyer_email),
        plan_id = COALESCE(EXCLUDED.plan_id, public.square_payments.plan_id),
        raw_payload = COALESCE(EXCLUDED.raw_payload, public.square_payments.raw_payload),
        updated_at = NOW();

    RETURN jsonb_build_object(
      'status', 'applied',
      'user_id', v_target_user_id,
      'plan_id', v_effective_plan,
      'square_payment_id', p_square_payment_id
    );
  END IF;

  INSERT INTO public.square_payments (
    square_payment_id, square_order_id, square_customer_id, event_type,
    buyer_email, user_id, plan_id, amount_jpy, currency, status, raw_payload, updated_at
  )
  VALUES (
    p_square_payment_id, p_square_order_id, p_square_customer_id, p_event_type,
    p_buyer_email, NULL, p_plan_id, p_amount_jpy, p_currency, 'unmatched', p_raw_payload, NOW()
  )
  ON CONFLICT (square_payment_id) DO UPDATE
  SET status = 'unmatched',
      square_order_id = COALESCE(EXCLUDED.square_order_id, public.square_payments.square_order_id),
      square_customer_id = COALESCE(EXCLUDED.square_customer_id, public.square_payments.square_customer_id),
      buyer_email = COALESCE(EXCLUDED.buyer_email, public.square_payments.buyer_email),
      plan_id = COALESCE(EXCLUDED.plan_id, public.square_payments.plan_id),
      raw_payload = COALESCE(EXCLUDED.raw_payload, public.square_payments.raw_payload),
      updated_at = NOW();

  RETURN jsonb_build_object(
    'status', 'unmatched',
    'buyer_email', p_buyer_email,
    'plan_id', p_plan_id,
    'square_payment_id', p_square_payment_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.apply_square_payment(TEXT, TEXT, TEXT, TEXT, TEXT, UUID, VARCHAR, INT, VARCHAR, TIMESTAMPTZ, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_square_payment(TEXT, TEXT, TEXT, TEXT, TEXT, UUID, VARCHAR, INT, VARCHAR, TIMESTAMPTZ, JSONB) TO service_role;

CREATE OR REPLACE FUNCTION public.revoke_square_payment(
  p_square_payment_id TEXT DEFAULT NULL,
  p_square_customer_id TEXT DEFAULT NULL,
  p_reason TEXT DEFAULT 'refunded'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INT := 0;
BEGIN
  IF p_square_payment_id IS NOT NULL AND trim(p_square_payment_id) <> '' THEN
    UPDATE public.square_payments
    SET status = COALESCE(NULLIF(trim(p_reason), ''), 'refunded'),
        updated_at = NOW()
    WHERE square_payment_id = p_square_payment_id;

    UPDATE public.profiles
    SET subscription_status = 'canceled',
        updated_at = NOW()
    WHERE square_payment_id = p_square_payment_id;

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN jsonb_build_object(
      'status', 'revoked_by_payment',
      'square_payment_id', p_square_payment_id,
      'updated_profiles', v_count
    );
  END IF;

  IF p_square_customer_id IS NOT NULL AND trim(p_square_customer_id) <> '' THEN
    UPDATE public.profiles
    SET subscription_status = 'canceled',
        updated_at = NOW()
    WHERE square_customer_id = p_square_customer_id
      AND plan_id IS DISTINCT FROM 'lifetime';

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN jsonb_build_object(
      'status', 'revoked_by_customer',
      'square_customer_id', p_square_customer_id,
      'updated_profiles', v_count
    );
  END IF;

  RETURN jsonb_build_object('status', 'ignored');
END;
$$;

REVOKE ALL ON FUNCTION public.revoke_square_payment(TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_square_payment(TEXT, TEXT, TEXT) TO service_role;

-- -------------------------------------------------------------
-- 8. POLÍTICAS DE SEGURANÇA (RLS - Row Level Security)
-- -------------------------------------------------------------
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_app_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.square_payments ENABLE ROW LEVEL SECURITY;

-- Leitura pública para conteúdos da Bíblia
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Leitura pública de livros' AND tablename = 'books') THEN
        CREATE POLICY "Leitura pública de livros" ON public.books FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Leitura pública de capítulos' AND tablename = 'chapters') THEN
        CREATE POLICY "Leitura pública de capítulos" ON public.chapters FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Leitura pública de versículos' AND tablename = 'verses') THEN
        CREATE POLICY "Leitura pública de versículos" ON public.verses FOR SELECT USING (true);
    END IF;
END $$;

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN
    SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.profiles', r.policyname);
  END LOOP;
END $$;
CREATE POLICY "Ler próprio perfil" ON public.profiles FOR SELECT TO authenticated USING ((select auth.uid()) = id);
REVOKE INSERT, UPDATE, DELETE ON public.profiles FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "Gerenciar proprio estado de leitura" ON public.user_app_state;
CREATE POLICY "Gerenciar proprio estado de leitura"
  ON public.user_app_state FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);
REVOKE ALL ON public.user_app_state FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_app_state TO authenticated;

REVOKE ALL ON public.square_payments FROM anon, authenticated;

-- -------------------------------------------------------------
-- 9. ÍNDICES DE DESEMPENHO
-- -------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_verses_lookup ON public.verses (book_id, chapter_number, version);
CREATE INDEX IF NOT EXISTS idx_chapters_lookup ON public.chapters (book_id, chapter_number);
